import type { Request, Response } from "express";
import { getFileFromGridFS, getFileInfo } from "../services/fileUploadService";

/**
 * Get an image by ID
 * @param req - Express request object
 * @param res - Express response object
 * @returns Promise with response
 */
export const getImageById = async (
  req: Request<{ fileId: string }>,
  res: Response,
): Promise<Response | void> => {
  try {
    const { fileId } = req.params;

    const fileInfo = await getFileInfo(fileId);
    if (!fileInfo) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    res.set("Content-Type", fileInfo.contentType);
    res.set("Cache-Control", "public, max-age=31536000"); // Cache for 1 year

    const downloadStream = await getFileFromGridFS(fileId);
    downloadStream.pipe(res);

    // Note: We don't return a response here because we're piping the stream directly to the response
    // The response will be ended by the stream
  } catch (error) {
    console.error("Error retrieving image:", error);
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Retrieval failed",
    });
  }
};
