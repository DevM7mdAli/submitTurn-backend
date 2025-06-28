import {Router} from "express";
import {getProfile, editProfile} from "../controller/profileController";
import { authUser } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";
import type { Request, Response, NextFunction } from "express";

/**
 * @swagger
 * /api/profile/upload-picture:
 *   post:
 *     summary: Upload profile picture
 *     description: Upload a profile picture for the authenticated user
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               picture:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile picture uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *       400:
 *         description: Bad request - Invalid file format
 *       401:
 *         description: Unauthorized - User not authenticated
 *       500:
 *         description: Server error
 */
const uploadProfilePicture = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        const file = req.file;

        if (!file) {
            res.status(400).json({
                status: "error",
                message: "No file uploaded"
            });
            return;
        }

        // Get the MinIO client and other utilities
        const { minioClient, prefix_minio, BUCKET_NAME } = require("../utils/minio");
        const { Dusers } = require("../database/schema");
        const { eq } = require("drizzle-orm");
        const { db } = require("../database/client");

        // Create a unique filename
        const timestamp = Date.now();
        const filename = `profile-pictures/${user.id}-${timestamp}.png`;

        // Upload to MinIO
        await minioClient.putObject(
            BUCKET_NAME,
            filename,
            file.buffer,
            file.size,
            { 'Content-Type': file.mimetype }
        );

        // Generate public URL
        const fileUrl = `${prefix_minio}/${BUCKET_NAME}/${filename}`;

        // Update user record with new picture URL
        await db
            .update(Dusers)
            .set({ picture: fileUrl })
            .where(eq(Dusers.id, user.id));

        res.status(200).json({
            status: "success",
            data: {
                url: fileUrl
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /api/profile/upload-company-logo:
 *   post:
 *     summary: Upload company logo
 *     description: Upload a company logo for a company profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               companyLogo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Company logo uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *       400:
 *         description: Bad request - Invalid file format or user is not a company
 *       401:
 *         description: Unauthorized - User not authenticated
 *       500:
 *         description: Server error
 */
const uploadCompanyLogo = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        const file = req.file;

        if (!file) {
            res.status(400).json({
                status: "error",
                message: "No file uploaded"
            });
            return;
        }

        if (user.role !== "company") {
            res.status(400).json({
                status: "error",
                message: "Only company profiles can upload a company logo"
            });
            return;
        }

        // Get the MinIO client and other utilities
        const { minioClient, prefix_minio, BUCKET_NAME } = require("../utils/minio");
        const { companies } = require("../database/schema");
        const { eq } = require("drizzle-orm");
        const { db } = require("../database/client");

        // Find company record
        const companyResult = await db.select().from(companies).where(eq(companies.ownerid, user.id));
        if (companyResult.length === 0) {
            res.status(404).json({
                status: "error",
                message: "Company profile not found"
            });
            return;
        }

        // Create a unique filename
        const timestamp = Date.now();
        const filename = `company-logos/${companyResult[0].id}-${timestamp}.png`;

        // Upload to MinIO
        await minioClient.putObject(
            BUCKET_NAME,
            filename,
            file.buffer,
            file.size,
            { 'Content-Type': file.mimetype }
        );

        // Generate public URL
        const fileUrl = `${prefix_minio}/${BUCKET_NAME}/${filename}`;

        // Update company record with new logo URL
        await db
            .update(companies)
            .set({ companyLogo: fileUrl })
            .where(eq(companies.id, companyResult[0].id));

        res.status(200).json({
            status: "success",
            data: {
                url: fileUrl
            }
        });
    } catch (error) {
        next(error);
    }
};

const router: Router = Router();

router.get("/",authUser,getProfile);
router.patch("/edit",authUser,editProfile);
router.post("/upload-picture", authUser, upload.single("picture"), uploadProfilePicture);
router.post("/upload-company-logo", authUser, upload.single("companyLogo"), uploadCompanyLogo);


export default router;