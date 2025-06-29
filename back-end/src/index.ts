import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { connectToDatabase } from "./utils/database.ts";

const app = express();
const PORT = 4000;

app.use(bodyParser.json());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.get("/", (_req, res) => {
  res.send("Hello, Express!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

try {
  connectToDatabase();
} catch (error) {
  console.error(error);
}
