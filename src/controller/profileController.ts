import { Response,Request ,NextFunction} from "express";
import { db } from "../database/client";
import { Dusers, companies } from "../database/schema";
import { eq } from "drizzle-orm";

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     UserProfile:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [student, company]
 *         picture:
 *           type: string
 *           nullable: true
 *     CompanyProfile:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [student, company]
 *         Owner_picture:
 *           type: string
 *           nullable: true
 *         company_name:
 *           type: string
 *         company_location:
 *           type: string
 *         company_logo:
 *           type: string
 *           nullable: true
 * 
 * @swagger
 * tags:
 *   name: Profile
 *   description: User profile management API
 */

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Get user profile information
 *     description: Returns profile information based on user role (student or company)
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   oneOf:
 *                     - $ref: '#/components/schemas/UserProfile'
 *                     - $ref: '#/components/schemas/CompanyProfile'
 *       401:
 *         description: Unauthorized - User not authenticated
 *       500:
 *         description: Server error
 */
export const getProfile = async (req:Request, res:Response, next:NextFunction) =>{
    try {
        const user = (req as any).user;
        const userProfile = await db.select().from(Dusers).where(eq(Dusers.id, user.id));

        if (user.role === "company") {
            const companyProfile = await db.select().from(companies).where(eq(companies.ownerid, user.id));
            res.status(200).json({
                status: "success",
                data: {
                    name: userProfile[0].name,
                    email: userProfile[0].email,
                    role: userProfile[0].role,
                    picture: userProfile[0].picture,
                    company_name: companyProfile[0].name,
                    company_email: companyProfile[0].companyEmail,
                    company_location: companyProfile[0].location,
                    company_logo:userProfile[0].picture
                }
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                name: userProfile[0].name,
                email: userProfile[0].email,
                role: userProfile[0].role,
                picture: userProfile[0].picture,
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @swagger
 * /api/profile/edit:
 *   patch:
 *     summary: Update user profile
 *     description: Update profile information for authenticated user
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               picture:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Profile updated successfully
 *       400:
 *         description: Bad request - Invalid input data
 *       401:
 *         description: Unauthorized - User not authenticated
 *       500:
 *         description: Server error
 */
export const editProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        
    } catch (error) {
        next(error);
    }
};