import multer from "multer";
import { Request } from "express";

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept image files (png, jpeg, jpg, gif) and pdf files
  if (
    file.mimetype === "application/pdf" || 
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/gif"
  ) {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Only PDF and image files (PNG, JPEG, JPG, GIF) are allowed!"));
  }
};

export const upload = multer({ storage, fileFilter });