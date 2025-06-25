import { Response,Request ,NextFunction} from "express";
import { db } from "../database/client";
import { Dusers, companies } from "../database/schema";
import { eq } from "drizzle-orm";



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
                    Owner_picture: userProfile[0].picture,
                    company_name: companyProfile[0].name,
                    company_location: companyProfile[0].companyEmail,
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

export const editProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        
    } catch (error) {
        next(error);
    }
};