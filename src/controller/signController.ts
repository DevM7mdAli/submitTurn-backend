import { Request, Response , NextFunction} from "express";
import bcrypt from "bcrypt";
import { db } from "../database/client";
import { companies, Dusers } from "../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";
import { assignToken } from "../utils/jwt"
import { minioClient, BUCKET_NAME, prefix_minio } from "../utils/minio";




export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
      const { name, email: rawEmail, password: rawPassword, role, ...companyDetails } = req.body;
      const files = (req as any).files;

    // Sanitize email
    const email = rawEmail.toLowerCase().trim();
    const password = rawPassword.trim();

    // Input validation
    if (!email || !password) {
      throw new AppError(400, "Email and password are required");
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError(400, "Invalid email format");
    }

    // Validate password
    if (password.length < 6) {
      throw new AppError(400, "Password must be at least 6 characters long");
    }

      if (!name || !email || !password || !role) {
          return next(new AppError(400, "Name, email, password, and role are required."));
      }
      
      const existingUser = await db.select().from(Dusers).where(eq(Dusers.email, email));
      if (existingUser.length > 0) {
          return next(new AppError(401, "this email already exists."));
      }

      let pictureUrl: string | null = null;
      let companyLogoUrl: string | null = null;
      
      // Process uploaded files if they exist
      if (files) {
        // Handle profile picture
        if (files.picture && files.picture.length > 0) {
          const pictureFile = files.picture[0];
          const pictureFilename = `profile_${Date.now()}_${pictureFile.originalname}`;
          
          // Upload to MinIO
          await minioClient.putObject(
            BUCKET_NAME,
            pictureFilename,
            pictureFile.buffer,
            pictureFile.size,
            { 'Content-Type': pictureFile.mimetype }
          );
          
          pictureUrl = `${prefix_minio}/${BUCKET_NAME}/${pictureFilename}`;
        }
        
        // Handle company logo if role is company
        if (role === 'company' && files.companyLogo && files.companyLogo.length > 0) {
          const logoFile = files.companyLogo[0];
          const logoFilename = `company_${Date.now()}_${logoFile.originalname}`;
          
          // Upload to MinIO
          await minioClient.putObject(
            BUCKET_NAME,
            logoFilename,
            logoFile.buffer,
            logoFile.size,
            { 'Content-Type': logoFile.mimetype }
          );
          
          companyLogoUrl = `${prefix_minio}/${BUCKET_NAME}/${logoFilename}`;
        }
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const result = await db.transaction(async (transaction) => {
          const newUser = await transaction.insert(Dusers).values({
              name,
              email,
              password: hashedPassword,
              role,
              picture: pictureUrl
          }).returning({ id: Dusers.id });

          const newUserId = newUser[0].id;

          if (role === 'company') {
              const { companyName, location, companyEmail } = companyDetails;
              if (!companyName || !companyEmail) {
                  throw new AppError(400, "For a company role, you should provide company information.");
              }

              await transaction.insert(companies).values({
                  ownerid: newUserId,
                  name: companyName,
                  location,
                  companyEmail,
                  companyLogo: companyLogoUrl
              });
          }

          return { userId: newUserId };
      });

      const tokenPayload = {
        id: result.userId,
        email,
        name,
        role,
        picture: pictureUrl
      };
      const token = assignToken(tokenPayload);
      res.status(201).json({
          message: "User registered successfully",
          data: { token },
      });

  } catch (error) {
      next(error);
  }
};


export const loginUser = async (req: Request, res: Response, next:NextFunction) => {

    try {

    const { email: rawEmail, password: rawPassword } = req.body;

    // Sanitize email
    const email = rawEmail.toLowerCase().trim();
    const password = rawPassword.trim();

    // Input validation
    if (!email || !password) {
      throw new AppError(400, "Email and password are required");
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError(400, "Invalid email format");
    }

    // Validate password
    if (password.length < 6) {
      throw new AppError(400, "Password must be at least 6 characters long");
    }
    
    const existUser = await db.select().from(Dusers).where(eq(Dusers.email, email));
    if(existUser.length === 0){
      throw new AppError(400,"user doesn't exist");
    }

    const isMatchP = await bcrypt.compare(password, existUser[0].password)
    
    if (!isMatchP) {
      throw new AppError(400, "invalid email or password");
    }
    
    const createdUser = existUser[0];
    const tokenPayload = {
      id: createdUser.id,
      email: createdUser.email,
      name: createdUser.name,
      role: createdUser.role,
      picture: createdUser.picture
    };
    const token = assignToken(tokenPayload);
    res.status(200).json({message:"logged in", data: {token} });
    } catch (error) {
      next(error);
    }
 
};
