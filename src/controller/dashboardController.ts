import { Request, Response, NextFunction } from "express";
import { db } from "../database/client";
import { eq } from "drizzle-orm";
import { applicants, posts, companies } from "../database/schema";
import { AppError } from "../middleware/error.middleware";

export const getCompanyStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "Authentication required"));
        }

        const company = await db
            .select()
            .from(companies)
            .where(eq(companies.ownerid, user.id))
            .execute();

        if (company.length === 0) {
            return next(new AppError(404, "Company not found"));
        }
        
        // Get total applicants count
        const applicantsCount = await db
            .select({ count: posts.id })
            .from(posts)
            .innerJoin(applicants, eq(applicants.postId, posts.id))
            .where(eq(posts.companyid, company[0].id))
            .execute();

        // Get total posts count
        const postsCount = await db
            .select({ count: posts.id })
            .from(posts)
            .where(eq(posts.companyid, company[0].id))
            .execute();

        res.status(200).json({
            message: "Stats retrieved successfully",
            success: 'success',
            data: {
                totalApplicants: applicantsCount.length,
                totalPosts: postsCount.length
            }
        });

        res.json({
            totalApplicants: applicantsCount.length,
            totalPosts: postsCount.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching company statistics' });
    }
};

export const getStudentStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "Authentication required"));
        }
        
        // Get applications by status
        const applicationList = await db
            .select()
            .from(applicants)
            .where(eq(applicants.studentId, user.id))
            .execute();

        const stats = applicationList.reduce((acc: Record<string, number>, curr: { status: string }) => {
            acc[curr.status] = (acc[curr.status] || 0) + 1;
            return acc;
        }, {
            accepted: 0,
            pending: 0,
            rejected: 0,
            'in-review': 0
        });

        res.status(200).json({
            message: "Stats retrieved successfully",
            success: 'success',
            data: stats
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student statistics' });
    }
};
