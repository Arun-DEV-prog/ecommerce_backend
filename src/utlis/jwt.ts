import type { CustomerWithoutPassword } from "../types"
import jwt, { type JwtPayload } from "jsonwebtoken"


const JWT_ACCESS_SECRET :string = process.env.JWT_ACCESS_SECRET!;
const JWT_REFRESH_SECRET: string = process.env.JWT_REFRESH_SECRET!;

export const verifyToken =(token: string, type: "access" | "refresh")=>{
     const secret=type==='access' ? JWT_ACCESS_SECRET : JWT_REFRESH_SECRET;
      const decoded= jwt.verify(token, secret) as JwtPayload;
       return decoded;
}


export const signToken = (payload: CustomerWithoutPassword) => {
     const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, {
          expiresIn: "1d"
     });

     const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
         expiresIn: "7d"
     });

     return { accessToken, refreshToken };
};