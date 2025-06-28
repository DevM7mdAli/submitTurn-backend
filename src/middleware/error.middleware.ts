import { Response, Request, NextFunction, ErrorRequestHandler } from "express";

export class AppError extends Error {
    code: number;

    constructor(code: number, message: string) {
        super();
        this.code = code;
        this.message = message;
        this.stack = (process.env.NODE_ENV === "production") ? "" : this.stack;
    }
}

const errorHandler: ErrorRequestHandler = (error: any | AppError, req: Request, res: Response, next: NextFunction): void => {
    // Handle Multer file upload errors
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
         res.status(400).send({
            message: "Unexpected file field. Please upload your CV using the 'file' field.",
            success: false,
            data: null
        });
         return;
    }

    if (error.message && error.message.includes("MinIO")) {
         res.status(500).send({
            message: "File storage error. Please try again later.",
            success: false,
            data: null
        });
        return;
    }

    // Handle custom AppError
    if (error instanceof AppError) {
        res.status(error.code || 500).send({
            message: error.message,
            success: false,
            data: null
        });
        return;
    }

    // Default error handler for other errors
    res.status(500).send({
        message: process.env.NODE_ENV === "production" 
            ? "The problem is on our end. We are working fixing it." 
            : error.message || "Internal server error",
        success: false,
        data: process.env.NODE_ENV === "production" ? null : { error: error.toString(), stack: error.stack }
    });
    return;
}

export default errorHandler;