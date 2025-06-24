import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";
import { verifyToken } from "../utils/jwt";
import { db } from "../database/client"; 
import { Dusers } from "../database/schema"; 
import { eq } from "drizzle-orm"; 


export const authUser = async (req: Request, res:Response, next:NextFunction) => {
    try {
        const header = req.headers.authorization //Bearer kdweddijwoedoij

        if(!header || !header?.startsWith("Bearer ")){
            return next(new AppError(401, "user is not authorized"));
            
        }

        const token = header?.split(" ")[1];
        const payload:any = verifyToken(token) ;
        const user = await db.select({
          id:Dusers.id,
          email : Dusers.email,
          role:Dusers.role
        }).from(Dusers).where(eq(Dusers.id, payload?.userID));

        if(!user || user.length === 0){
            return next(new AppError(401, "user not authorized"))
        }
        (req as any).user= user[0];
        next();
    } catch (error) {
        return next(new AppError(401, "user is not authorized")); //i edit here yesterday
    }

}

export const checkRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
      const user = (req as any).user;

      if (!user || !user.role) {
          return next(new AppError(401, "Authentication error, please log in again."));
      }

      if (!role.includes(user.role)) {
          return next(new AppError(403, "Forbidden: You do not have permission for this action."));
      }

      next();
  };
};