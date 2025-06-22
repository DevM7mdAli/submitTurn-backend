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
        
        // 1. Get the logged-in user (the company owner) from the request
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        // 2. Find the company associated with this user
        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        // 3. Create the new post with the company's ID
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

export const getPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Fetch all posts and join with the companies table to include company details
        const allPosts = await db.select({
            post: posts,
            company: {
                name: companies.name,
                location: companies.location,
                logo: companies.companyLogo
            }
        }).from(posts).leftJoin(companies, eq(posts.companyid, companies.id));

        res.status(200).json({
            status: "success",
            results: allPosts.length,
            data: allPosts,
        });
    } catch (error) {
        next(error);
    }
};

export const updatePost =  async (req:Request, res:Response) => {

};

export const deletePost =  async (req:Request, res:Response) => {

};