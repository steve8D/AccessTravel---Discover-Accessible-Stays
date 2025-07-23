import mongoose from "mongoose";
import { connectToDatabase } from "../utils/database";
import fs from "fs";

let bucket: mongoose.mongo.GridFSBucket | null = null;

/**
 * Initialize the GridFS bucket
 */
export const initGridFS = async (): Promise<void> => {
  await connectToDatabase();

  if (!bucket) {
    if (!mongoose.connection.db) {
      throw new Error("Database connection not established");
    }
    bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });
    console.log("GridFS bucket initialized");
  }
};

/**
 * Upload a file to GridFS
 * @param filePath - Path to the temporary file
 * @param filename - Original filename
 * @param contentType - MIME type of the file
 * @returns The ID of the uploaded file
 */
export const uploadFileToGridFS = async (
  filePath: string,
  filename: string,
  contentType: string,
): Promise<string> => {
  await initGridFS();

  return new Promise((resolve, reject) => {
    const readStream = fs.createReadStream(filePath);
    if (!bucket) {
      return reject(new Error("GridFS bucket not initialized"));
    }
    const uploadStream = bucket.openUploadStream(filename, {
      contentType,
      metadata: {
        uploadDate: new Date(),
      },
    });

    readStream
      .pipe(uploadStream)
      .on("error", (error) => {
        console.error("Error uploading file to GridFS:", error);
        reject(error);
      })
      .on("finish", () => {
        // Clean up the temporary file
        fs.unlink(filePath, (err) => {
          if (err) console.error("Error deleting temporary file:", err);
        });

        resolve(uploadStream.id.toString());
      });
  });
};

/**
 * Get a file from GridFS by its ID
 * @param fileId - The ID of the file to retrieve
 * @returns A readable stream of the file
 */
export const getFileFromGridFS = async (fileId: string) => {
  await initGridFS();

  try {
    const _id = new mongoose.Types.ObjectId(fileId);
    if (!bucket) {
      throw new Error("GridFS bucket not initialized");
    }
    return bucket.openDownloadStream(_id);
  } catch (error) {
    console.error("Error getting file from GridFS:", error);
    throw error;
  }
};

/**
 * Get file information from GridFS by its ID
 * @param fileId - The ID of the file
 * @returns File information including contentType
 */
export const getFileInfo = async (
  fileId: string,
): Promise<{
  _id: mongoose.Types.ObjectId;
  length: number;
  chunkSize: number;
  uploadDate: Date;
  filename: string;
  contentType: string;
} | null> => {
  await initGridFS();

  try {
    const _id = new mongoose.Types.ObjectId(fileId);
    await connectToDatabase();

    if (!mongoose.connection.db) {
      throw new Error("Database connection not established");
    }

    const files = await mongoose.connection.db
      .collection("uploads.files")
      .findOne<{
        _id: mongoose.Types.ObjectId;
        length: number;
        chunkSize: number;
        uploadDate: Date;
        filename: string;
        contentType: string;
      }>({ _id });

    return files;
  } catch (error) {
    console.error("Error getting file info from GridFS:", error);
    throw error;
  }
};
