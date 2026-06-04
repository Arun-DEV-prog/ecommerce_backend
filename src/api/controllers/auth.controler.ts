import type { Request, Response } from "express";
import authService from "../services/auth.service";
import { sendResponse } from "../../utlis/sendResponse";
import { signToken } from "../../utlis/jwt";


export const signup= async(req:Request, res: Response)=>{
//  id: number;
//  name: string;
//  email: string;
//  password: string;
//  phone: string;
//  address: string;
//  created_at: Date;
//  updated_at: Date;
    
    const {name,email,password,phone,address}=req.body;

    const user= await authService.createUser({name,email,password,phone,address});

       if(!user){
         return sendResponse(res,{message: "Failed to create user", error: true},401)
       }

        sendResponse(res, { message: "User registered successfully", data: user }, 200);

}


export const customerlogin=async(req: Request, res: Response)=>{
  const {email,password}=req.body;

   if (!email || !password) {
      return sendResponse(res, { message: "Email and password are required", error: true }, 400);
    }

    const user=await authService.loginCustomer(email,password);

    if(!user){
         return sendResponse(res,{message: "Invalid email or password",error: true}, 401)
    }

    const tokenPayload={
         id: user.id,
         email: user.email,
         name: user.name
    }

    const {accessToken, refreshToken}=signToken(tokenPayload as any)

    // Set refresh token in secure httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
 
    sendResponse(
      res,
      {
        message: "Login successful",
        data: {
          accessToken: accessToken,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            created_at: user.created_at,
            updated_at: user.updated_at,
          },
        },
      },
      200
    );
}

export const refreshAccessToken=async(req: Request, res: Response)=>{
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return sendResponse(res, { message: "Refresh token not found", error: true }, 401);
    }

    // Verify and decode refresh token
    const decoded = require('jsonwebtoken').verify(refreshToken, process.env.JWT_REFRESH_SECRET) as any;

    const tokenPayload = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name
    };

    // Generate new access token
    const { accessToken: newAccessToken } = signToken(tokenPayload as any);

    sendResponse(
      res,
      {
        message: "Access token refreshed successfully",
        data: {
          accessToken: newAccessToken,
        },
      },
      200
    );
  } catch (error) {
    return sendResponse(res, { message: "Invalid refresh token", error: true }, 401);
  }
}

export const logout=async(req: Request, res: Response)=>{
  // Clear refresh token cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  sendResponse(
    res,
    { message: "Logged out successfully" },
    200
  );
}