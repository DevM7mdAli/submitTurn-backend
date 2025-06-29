import {Request, Response ,NextFunction} from "express";
import { db } from "../database/client";
import { posts, companies ,applicants,Dusers,postType} from "../database/schema";
import { eq, and,SQL } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";
import { duration } from "drizzle-orm/gel-core";

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {
            name,
            place,
            position,
            contactEmail,
            jobDescription,
            duration,
            deadline,
            type
        } = req.body;

        if (!postType.enumValues.includes(type)) {
            return next(new AppError(400, `Invalid post type. Allowed values are: ${postType.enumValues.join(", ")}`));
        }
        //i need to check it later if it's work
        
        const user = (req as any).user;

        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        const newPost = await db.insert(posts).values({
            companyid: companyId,
            name,
            place,
            position,
            contactEmail,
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
        // i should test and refactor
        //query parameters from the request
        const { type, place } = req.query;

        //build an array of conditions
        const conditions: SQL[] = [];

        if (type) {
            const postTypeValue = type as typeof postType.enumValues[number];
            if (!postType.enumValues.includes(postTypeValue)) {
                return next(new AppError(400, `Invalid type parameter. Allowed values are: ${postType.enumValues.join(', ')}`));
            }
            conditions.push(eq(posts.type, postTypeValue));
        }
        if (place) {
            // In your schema, `place` is on the `posts` table (for location/remote)
            conditions.push(eq(posts.place, place as string));
        }

        // 3. Build the query
        const query = db.select({
            post: posts,
            company: {
                name: companies.name,
                location: companies.location,
                logo: companies.companyLogo,
                company_email: companies.companyEmail
            }
        })
        .from(posts)
        .leftJoin(companies, eq(posts.companyid, companies.id));

        // 4. Add the where clause only if there are conditions
        if (conditions.length > 0) {
            query.where(and(...conditions));
        }
        
        // 5. Execute the final query
        const allPosts = await query;

        // Restructure the data to match the desired format
        const formattedPosts = allPosts.map(({ post, company }) => ({
            id: post.id,
            companyid: post.companyid,
            name: post.name,
            place: post.place,
            contactEmail: post.contactEmail,
            headQuarter : company?.location,
            companyLogo: company?.logo ,
            position: post.position,
            jobDescription: post.jobDescription,
            duration: post.duration,
            deadline: post.deadline,
            type: post.type,
            companyName: company?.name ?? null,
            companyLocation: company?.location ?? null,
            companyEmail: company?.company_email
        }));

        res.status(200).json({
            status: "success",
            results: formattedPosts.length,
            data: formattedPosts,
        });
    } catch (error) {
        next(error);
    }
};


export const getCompanyPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;

        const companyResult = await db.select({ id: companies.id }).from(companies).where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        const companyPosts = await db
            .select({
            post: posts,
            company: {
                name: companies.name,
                location: companies.location,
                logo: companies.companyLogo,
                company_email: companies.companyEmail
            }
            })
            .from(posts)
            .leftJoin(companies, eq(posts.companyid, companies.id))
            .where(eq(posts.companyid, companyId));

        const formattedPosts = companyPosts.map(({ post, company }) => ({
            id: post.id,
            companyid: post.companyid,
            name: post.name,
            place: post.place,
            headQuarter : company?.location,
            position: post.position,
            jobDescription: post.jobDescription,
            duration: post.duration,
            deadline: post.deadline,
            type: post.type,
            companyName: company?.name ?? null,
            companyLocation: company?.location ?? null,
            companyEmail: company?.company_email,
            contactEmail: post.contactEmail,
        }));

        res.status(200).json({
            status: "success",
            results: formattedPosts.length,
            data: formattedPosts,
        });

    } catch (error) {
        next(error);
    }
};

export const updatePost =  async (req:Request, res:Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        const {
            name,
            place,
            position,
            jobDescription,
            duration,
            deadline,
            type
        } = req.body;

        if (type && !postType.enumValues.includes(type)) {
            return next(new AppError(400, `Invalid post type. Allowed values are: ${postType.enumValues.join(", ")}`));
        }

        const user = (req as any).user;

        const companyResult = await db
            .select({ id: companies.id })
            .from(companies)
            .where(eq(companies.ownerid, user.id));

        if (companyResult.length === 0) {
            return next(new AppError(404, "Company not found for this user"));
        }
        const companyId = companyResult[0].id;

        const postResult = await db.select().from(posts).where(eq(posts.id, postId));
        if (postResult.length === 0) {
            return next(new AppError(404, "Post not found"));
        }
        if (postResult[0].companyid !== companyId) {
            return next(new AppError(403, "You are not authorized to update this post"));
        }

        const updatedPost = await db.update(posts).set({
            name,
            place,
            position,
            jobDescription,
            duration,
            deadline,
            type
        }).where(eq(posts.id, postId)).returning();

        res.status(200).json({
            status: "success",
            data: updatedPost[0],
        });
    } catch (error) {
        next(error);
    }
};

export const deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);

        // Get the logged-in user
        const user = (req as any).user;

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

        res.status(200).json({
            status: "success", //i have to display a message that the post has been deleted
            data: null,
        });
    } catch (error) {
        next(error);
    }
};

export const getPostWith = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const postId = parseInt(req.params.id, 10);
        if (isNaN(postId)) {
            return next(new AppError(400, "Invalid post ID"));
        }

        const postResult = await db.select()
            .from(posts)
            .leftJoin(companies, eq(posts.companyid, companies.id))
            .where(eq(posts.id, postId));

        if (postResult.length === 0) {
            return next(new AppError(404, "Post not found"));
        }

        const { post, company } = postResult[0];
        const user = (req as any).user;

        if (user.role === "student") {
        
            const responseData = {
                name: post.name,
                place: post.place,
                position: post.position,
                jobDescription: post.jobDescription,
                duration: post.duration,
                deadline: post.deadline,
                type: post.type,
                companyName: company?.name ?? null,
                location: company?.location ?? null,
                companyEmail: company?.companyEmail ?? null,
                contactEmail: post.contactEmail,
                companyLogo: company?.companyLogo ?? null
            };
            res.status(200).json({
                status: "success",
                data: responseData,
            });
        }

        const applicantsResult = await db.select({
            id: applicants.id,
            studentId: applicants.studentId,
            studentName: Dusers.name,
            urlCV: applicants.urlCV,
            status: applicants.status
        })
        .from(applicants)
        .leftJoin(Dusers, eq(applicants.studentId, Dusers.id))
        .where(eq(applicants.postId, postId));
        
        const responseData = {
            post,
            company: company,
            applicants: applicantsResult,
        };

        res.status(200).json({
            status: "success",
            data: responseData,
        });

    } catch (error) {
        next(error);
    }
};
