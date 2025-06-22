import { Request, Response, NextFunction } from "express";
import { db } from "../database/client";
import { companies } from "../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";

export const createCompany = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        if (!user) {
            return next(new AppError(401, "User not authenticated"));
        }

        // 1. Check if this user already owns a company
        const existingCompany = await db.select().from(companies).where(eq(companies.ownerid, user.id));
        if (existingCompany.length > 0) {
            return next(new AppError(409, "A company profile already exists for this user."));
        }

        // 2. Get company details from the request body
        const { name, location, companyEmail, companyLogo } = req.body;

        if (!name || !companyEmail) {
            return next(new AppError(400, "Company name and email are required."));
        }

        // 3. Insert the new company into the database, linking it with the user's ID
        const newCompany = await db.insert(companies).values({
            ownerid: user.id, // This is the crucial link
            name,
            location,
            companyEmail,
            companyLogo
        }).returning();

        res.status(201).json({
            status: "success",
            data: newCompany[0],
        });

    } catch (error) {
        next(error);
    }
};