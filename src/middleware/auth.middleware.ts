import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";
import { verifyToken } from "../utils/jwt";
import { db } from "../database/client"; 
import { Dusers } from "../database/schema"; 
import { eq } from "drizzle-orm"; 

/*
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}
*/

export const authUser = async (req: Request, res:Response, next:NextFunction) => {
    try {
        const header = req.headers.authorization //Bearer kdweddijwoedoij

        if(!header || !header?.startsWith("Bearer ")){
            next(new AppError(401, "user is not authorized"));
            
        }

        const token = header?.split(" ")[1];
        const payload:any = verifyToken(token) ;
        const user = await db.select({
          id:Dusers.id,
          email : Dusers.email,
          role:Dusers.role
        }).from(Dusers).where(eq(Dusers.id, payload?.userID));

        if(!user || user.length === 0){
            next(new AppError(401, "user not authorized"))
        }
        (req as any).user= user[0];
        next();
    } catch (error) {
        next(new AppError(401, "user is not authorized"));
    }

}

export const checkRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
      const user = (req as any).user;

      if (!user || !user.role) {
          return next(new AppError(401, "Authentication error, please log in again."));
      }

      if (!roles.includes(user.role)) {
          return next(new AppError(403, "Forbidden: You do not have permission for this action."));
      }

      next();
  };
};