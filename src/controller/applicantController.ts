import { Request, Response, NextFunction } from "express";
import { db } from "../database/client";
import { applicants, posts, companies, Dusers } from "../database/schema";
import { eq, and } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";
import { minioClient, BUCKET_NAME,prefix_minio} from "../utils/minio";

//student applies for a job
export const applyForJob = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        const user = (req as any).user;

        //upload
        const file = (req as any).file;
        if (!file) return next(new AppError(400, "CV file is required"));

        const bucketExists = await minioClient.bucketExists(BUCKET_NAME).catch(() => false);
        if (!bucketExists) await minioClient.makeBucket(BUCKET_NAME);

        const fileName = `${user.id}_${Date.now()}_${file.originalname}`;
        await minioClient.putObject(BUCKET_NAME, fileName, file.buffer, file.size, {
            "Content-Type": file.mimetype,
        });

        const urlCV = `${prefix_minio}/${BUCKET_NAME}/${fileName}`;

        const postResult = await db.select().from(posts).where(eq(posts.id, postId));
        if (postResult.length === 0) return next(new AppError(404, "Post not found"));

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
    } catch (error) {
        next(error)
    }
};

// Company gets applicants for a specific post
export const getApplicantsForPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        const user = (req as any).user;
        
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

// Student gets all their applications
export const getStudentApplications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;

        // Get all applications for the student with post and company details
        const applications = await db.select({
            status: applicants.status,
            urlCV: applicants.urlCV,
            postId: posts.id,
            position: posts.position,
            companyLogo: companies.companyLogo,
            companyName: companies.name,
            type: posts.type,
            place: posts.place
        })
        .from(applicants)
        .leftJoin(posts, eq(applicants.postId, posts.id))
        .leftJoin(companies, eq(posts.companyid, companies.id))
        .where(eq(applicants.studentId, user.id));

        res.status(200).json({
            status: "success",
            results: applications.length,
            data: applications,
        });

    } catch (error) {
        next(error);
    }
};