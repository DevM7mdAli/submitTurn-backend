import {Request, Response ,NextFunction} from "express";
import { db } from "../database/client";
import { posts, companies } from "../database/schema";
import { eq, and } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {
            name,
            place,
            postImage,
            position,
            jobDescription,
            duration,
            deadline,
            type
        } = req.body;
        
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        const newPost = await db.insert(posts).values({
            companyid: companyId,
            name,
            place,
            postImage,
            position,
            jobDescription,
            duration,
            deadline,
            type
        }).returning();

        res.status(201).json({
            status: "success",
            data: newPost[0],
        });
    } catch (error) {
        next(error);
    }
};


export const getCompanyPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        const companyPosts = await db.select().from(posts).where(eq(posts.companyid, companyId));

        res.status(200).json({
            status: "success",
            results: companyPosts.length,
            data: companyPosts,
        });

    } catch (error) {
        next(error);
    }
};

export const updatePost =  async (req:Request, res:Response) => {

};

export const deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);

        // Get the logged-in user
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        // Find the company associated with this user
        const companyResult = await db
            .select({ id: companies.id })
            .from(companies)
            .where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        // Find the post and check ownership
        const postResult = await db.select().from(posts).where(eq(posts.id, postId));
        if (postResult.length === 0) {
            return next(new AppError(404, "Post not found"));
        }
        if (postResult[0].companyid !== companyId) {
            return next(new AppError(403, "You are not authorized to delete this post"));
        }

        // Delete the post
        await db.delete(posts).where(eq(posts.id, postId));

        res.status(204).json({
            status: "success", //i have to display a message that the post has been deleted
            data: null,
        });
    } catch (error) {
        next(error);
    }
};