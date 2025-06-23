import { Request, Response, NextFunction } from "express";
import { db } from "../database/client";
import { applicants, posts, companies, Dusers } from "../database/schema";
import { eq, and } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";
import { minioClient, BUCKET_NAME } from "../utils/minio";

// Student applies for a job
export const applyForJob = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        const user = (req as any).user;
        if (!user) return next(new AppError(401, "User not authenticated"));

        // File upload
        const file = (req as any).file;
        if (!file) return next(new AppError(400, "CV file is required"));

        // Ensure bucket exists
        const bucketExists = await minioClient.bucketExists(BUCKET_NAME).catch(() => false);
        if (!bucketExists) await minioClient.makeBucket(BUCKET_NAME);

        const fileName = `${user.id}_${Date.now()}_${file.originalname}`;
        await minioClient.putObject(BUCKET_NAME, fileName, file.buffer, file.size, {
            "Content-Type": file.mimetype,
        });

        const urlCV = `${BUCKET_NAME}/${fileName}`;

        // Check if the post exists
        const postResult = await db.select().from(posts).where(eq(posts.id, postId));
        if (postResult.length === 0) return next(new AppError(404, "Post not found"));

        // Check if student has already applied
        const studentId = user.id;
        const existingApplication = await db.select().from(applicants).where(
            and(eq(applicants.postId, postId), eq(applicants.studentId, studentId))
        );
        if (existingApplication.length > 0) return next(new AppError(400, "You have already applied for this position"));

        const newApplication = await db.insert(applicants).values({
            postId,
            studentId,
            urlCV,
            status: "pending"
        }).returning();

        res.status(201).json({
            status: "success",
            data: newApplication[0],
        });
    } catch (error: any) {
        // Handle Multer file upload errors
        if (error.code === "LIMIT_UNEXPECTED_FILE") {
            return next(new AppError(400, "Unexpected file field. Please upload your CV using the 'file' field."));
        }
        // Handle MinIO errors
        if (error.message && error.message.includes("MinIO")) {
            return next(new AppError(500, "File storage error. Please try again later."));
        }
        // General error
        next(error);
    }
};



// Company gets applicants for a specific post
export const getApplicantsForPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        const user = (req as any).user;

        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }
        
        // Find company for the user
        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));
        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        // Verify the post belongs to the company
        const postResult = await db.select().from(posts).where(eq(posts.id, postId));
        if (postResult.length === 0 || postResult[0].companyid !== companyId) {
            return next(new AppError(404, "Post not found or you are not authorized to view its applicants"));
        }

        // Get applicants for the post
        const postApplicants = await db.select({
            applicantId: applicants.id,
            status: applicants.status,
            urlCV: applicants.urlCV,
            student: {
                id: Dusers.id,
                name: Dusers.name,
                email: Dusers.email
            }
        }).from(applicants)
        .leftJoin(Dusers, eq(applicants.studentId, Dusers.id))
        .where(eq(applicants.postId, postId));

        res.status(200).json({
            status: "success",
            results: postApplicants.length,
            data: postApplicants,
        });

    } catch (error) {
        next(error);
    }
};

// Company updates applicant status
export const updateApplicantStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { applicantId } = req.params;
        const { status } = req.body;
        const user = (req as any).user;

        if (!status || !['pending', 'in-review', 'accepted', 'rejected'].includes(status)) {
            return next(new AppError(400, "Invalid status provided"));
        }

        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        // Find company for the user
        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));
        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        // Check if the applicant exists and the post belongs to the company
        const application = await db.select({ postId: applicants.postId })
            .from(applicants)
            .where(eq(applicants.id, parseInt(applicantId, 10)));
        
        if(application.length === 0){
             return next(new AppError(404, "Application not found"));
        }

        const postResult = await db.select().from(posts).where(eq(posts.id, application[0].postId));

        if (postResult.length === 0 || postResult[0].companyid !== companyId) {
            return next(new AppError(403, "You are not authorized to update this application"));
        }

        const updatedApplicant = await db.update(applicants).set({ status }).where(eq(applicants.id, parseInt(applicantId, 10))).returning();

        res.status(200).json({
            status: "success",
            data: updatedApplicant[0],
        });

    } catch (error) {
        next(error);
    }
};

export const downloadApplicantCV = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { applicantId } = req.params;
        const user = (req as any).user;

        // Find applicant and get urlCV
        const application = await db.select().from(applicants).where(eq(applicants.id, parseInt(applicantId, 10)));
        if (application.length === 0) return next(new AppError(404, "Application not found"));

        const urlCV = application[0].urlCV;
        if (!urlCV) return next(new AppError(404, "CV not found"));

        const [bucket, ...fileParts] = urlCV.split("/");
        const fileName = fileParts.join("/");

        // Stream file from MinIO
        try {
            const dataStream = await minioClient.getObject(bucket, fileName);
            if (!dataStream) return next(new AppError(404, "CV file not found in storage"));
            res.attachment(fileName);
            (dataStream as NodeJS.ReadableStream).pipe(res);
        } catch (err) {
            return next(new AppError(500, "Error downloading CV"));
        }
    } catch (error) {
        next(error);
    }
};