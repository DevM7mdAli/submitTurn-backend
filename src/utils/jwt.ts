import jwt, { JsonWebTokenError } from "jsonwebtoken";

export const assignToken = (payload:any) => {
    return jwt.sign(payload, process.env.JWT_SECRET_KEY as string);
};

export const verifyToken = (token:any) => {
    return jwt.verify(token, process.env.JWT_SECRET_KEY as string)
}