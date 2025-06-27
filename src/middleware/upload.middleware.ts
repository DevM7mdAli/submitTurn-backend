import multer from "multer";
import { Request } from "express";

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept png files and pdf files
  if (file.mimetype === "application/pdf" || file.mimetype === "image/png") {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Only PDF and PNG files are allowed!"));
  }
};

export const upload = multer({ storage, fileFilter });