import { Request, Response } from "express";
import { ZodError } from "zod";

import { AuthService } from "../services/auth.service";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  sendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth.validator";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const accessCookieOptions = {
  ...cookieOptions,
  maxAge: 15 * 60 * 1000,
};

export class AuthController {
  // ================= REGISTER =================

  static async register(req: Request, res: Response) {
    try {
      console.log("Register Request:", req.body);

      const validatedData = registerSchema.parse(req.body);

      const result = await AuthService.register(validatedData);

      res.cookie("accessToken", result.accessToken, accessCookieOptions);
      res.cookie("refreshToken", result.refreshToken, cookieOptions);

      return res.status(201).json({
        success: true,
        message: result.message,
        user: result.user,
      });
    } catch (error: any) {
      console.error("Register Error:", error);

      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation Failed",
          errors: error.issues,
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message || "Registration Failed",
      });
    }
  }

  // ================= LOGIN =================

  static async login(req: Request, res: Response) {
    try {
      const validatedData = loginSchema.parse(req.body);

      const { user, accessToken, refreshToken } =
        await AuthService.login(validatedData);

      res.cookie("accessToken", accessToken, accessCookieOptions);
      res.cookie("refreshToken", refreshToken, cookieOptions);

      return res.status(200).json({
        success: true,
        message: "Login Successful",
        user,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation Failed",
          errors: error.issues,
        });
      }

      const statusCode = error.statusCode || 401;
      return res.status(statusCode).json({
        success: false,
        message: error.message || "Invalid email or password",
      });
    }
  }

  // ================= VERIFY EMAIL =================

  static async verifyEmail(req: Request, res: Response) {
    try {
      const validatedData = verifyEmailSchema.parse(req.body);

      const result = await AuthService.verifyEmail(
        validatedData.email,
        validatedData.otp
      );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= SEND OTP =================

  static async sendOtp(req: Request, res: Response) {
    try {
      const validatedData = sendOtpSchema.parse(req.body);

      const result = await AuthService.sendOtp(validatedData.email);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= FORGOT PASSWORD =================

  static async forgotPassword(req: Request, res: Response) {
    try {
      const validatedData = forgotPasswordSchema.parse(req.body);

      const result = await AuthService.sendForgotPasswordOtp(validatedData.email);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= RESET PASSWORD =================

  static async resetPassword(req: Request, res: Response) {
    try {
      const validatedData = resetPasswordSchema.parse(req.body);

      const result = await AuthService.resetPassword(validatedData);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation Failed",
          errors: error.issues,
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= LOGOUT =================

  static async logout(req: Request, res: Response) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  }

  // ================= CURRENT USER =================

  static async getMe(req: Request, res: Response) {
    return res.status(200).json({
      success: true,
      user: (req as any).user,
    });
  }
}