import { Request, Response , NextFunction} from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../database/client";
import { Dusers } from "../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../middleware/error.middleware";
import { assignToken } from "../utils/jwt";




export const registerUser = async (req: Request, res: Response , next:NextFunction) => {
  try {

    const email = req.body?.email;
    const password = req.body?.password;
    const name = req.body?.name;
    const role = req.body?.role;
        
    if (!email || !password || !name || !role){
      throw new AppError(400, "need information about user")
    }
    const existUser = await db.select().from(Dusers).where(eq(Dusers.email, email));
    if(existUser.length > 0){
      throw new AppError(401,"User already exists");
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db.insert(Dusers).values({email, password:hashedPassword, name, role}).returning();
    if(!newUser || newUser.length === 0){
      throw new AppError(400,"Failed to register user Try again");
    }

    const createdUser = newUser[0];
    const tokenPayload = {
      id:createdUser.id,
      email:createdUser.email,
      name:createdUser.name,
      role:createdUser.role
    };
    const token = assignToken({userID: tokenPayload.id});
    res.status(201).json({message:"User registered successfully",  data: {token}});
    
  } catch (error) {
    next(error);
  }
};


export const loginUser = async (req: Request, res: Response, next:NextFunction) => {

    try {
    const email = req.body?.email;
    const password = req.body?.password;
        
    if (!email || !password){
      throw new AppError(400, "Email or Passowrd incorrecr")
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
      id:createdUser.id,
      email:createdUser.email,
      name:createdUser.name,
      role:createdUser.role
    };
    const token = assignToken({userID: tokenPayload.id});
    res.status(200).json({message:"logged in", data: {token} });
    } catch (error) {
      next(error);
    }
 
};
