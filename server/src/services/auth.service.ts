import jwt, { SignOptions } from "jsonwebtoken";
import { Response } from "express";
import { Types } from "mongoose";

import { User } from "../models/user.model";
import {
  RegisterInput,
  LoginInput,
  ResetPasswordInput,
} from "../validators/auth.validator";

import { EmailService } from "./email.service";
import { NotificationService } from "./notification.service";


export class AuthService {


  // ================= OTP GENERATOR =================

  static generateOTP(): string {

    return Math.floor(
      100000 + Math.random() * 900000
    ).toString();

  }



  // ================= JWT TOKEN =================


  static generateTokens(userId: string) {
    const accessToken = jwt.sign(
      { id: userId },
      process.env.JWT_SECRET || "secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" } as any
    );

    const refreshToken = jwt.sign(
      { id: userId },
      process.env.REFRESH_TOKEN_SECRET || "refresh",
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d" } as any
    );

    return { accessToken, refreshToken };
  }

  // Store refresh token in user document
  static async storeRefreshToken(userId: string, token: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");
    user.refreshToken = token;
    await user.save();
  }

  // Remove refresh token from user document
  static async removeRefreshToken(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");
    user.refreshToken = undefined;
    await user.save();
  }

  // Set authentication cookies
  static setCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProd = process.env.NODE_ENV === "production";
    const cookieOpts = {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict" as const,
    };
    res.cookie("accessToken", accessToken, {
      ...cookieOpts,
      maxAge: 1000 * 60 * 60, // 1h default
    });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOpts,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7d default
    });
  }

  // Clear authentication cookies
  static clearCookies(res: Response) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
  }

  // Send forgot password OTP
  static async sendForgotPasswordOtp(email: string) {
    const user = await User.findOne({ email });
    if (!user) throw new Error("User not found");
    const otp = this.generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    await EmailService.sendForgotPasswordEmail(email, user.fullName, otp);
    return { message: "OTP sent" };
  }





  // ================= REGISTER =================


  static async register(data: RegisterInput) {


    const existUser =
      await User.findOne({
        email: data.email
      });


    if (existUser) {

      throw new Error(
        "Email already registered"
      );

    }



    const otp =
      this.generateOTP();



    const user = await User.create({

      fullName: data.fullName,

      email: data.email,

      phone: data.phone,

      password: data.password,

      college: data.college,

      role: "Student",

      emailVerified: false,

      otp,

      otpExpiry:
        new Date(
          Date.now() + 10 * 60 * 1000
        )

    });



    await EmailService.sendVerificationOTP(
      user.email,
      otp
    );



    const tokens =
      this.generateTokens(
        user._id.toString()
      );



    user.refreshToken =
      tokens.refreshToken;


    await user.save();



    return {

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      },


      ...tokens,


      message:
        "Registration successful. Verify email."

    };


  }






  // ================= LOGIN =================


  static async login(data: LoginInput) {


    const user =
      await User.findOne({
        email: data.email
      })
        .select("+password");



    if (!user) {

      throw new Error(
        "Invalid email or password"
      );

    }


    // Validate user role - Only Student accounts permitted for standard login
    if (user.role !== "Student") {
      const error: any = new Error(
        "This account is not a Student account. Please use the Admin Login page."
      );
      error.statusCode = 403;
      throw error;
    }


    const match =
      await user.comparePassword(
        data.password
      );



    if (!match) {

      throw new Error(
        "Invalid email or password"
      );

    }




    if (!user.emailVerified) {

      throw new Error(
        "Please verify email first"
      );

    }





    const tokens =
      this.generateTokens(
        user._id.toString()
      );



    user.refreshToken =
      tokens.refreshToken;


    await user.save();





    return {


      user: {

        id: user._id,

        fullName: user.fullName,

        email: user.email,

        role: user.role,

        avatar: user.avatar

      },


      ...tokens


    };


  }







  // ================= VERIFY EMAIL =================



  static async verifyEmail(
    email: string,
    otp: string
  ) {


    const user =
      await User.findOne({
        email
      })
        .select("+otp +otpExpiry");



    if (!user) {

      throw new Error(
        "User not found"
      );

    }



    if (user.otp !== otp) {

      throw new Error(
        "Invalid OTP"
      );

    }



    if (
      user.otpExpiry &&
      user.otpExpiry < new Date()
    ) {

      throw new Error(
        "OTP expired"
      );

    }




    user.emailVerified = true;

    user.otp = undefined;

    user.otpExpiry = undefined;



    await user.save();



    await EmailService.sendWelcomeEmail(
      user.email,
      user.fullName
    );

    try {
      await NotificationService.createNotification({
        userId: user._id as Types.ObjectId,
        title: 'New Student Registered',
        message: `${user.fullName} (${user.email}) has registered.`,
        type: 'Info',
        priority: 'Low',
        icon: 'user-plus'
      });
    } catch (err) {
      console.error('Failed to create registration notification:', err);
    }

    return {
      message:
        "Email verified successfully"
    };


  }







  // ================= SEND OTP =================


  static async sendOtp(email: string) {


    const user =
      await User.findOne({
        email
      });


    if (!user) {

      throw new Error(
        "User not found"
      );

    }


    const otp =
      this.generateOTP();


    user.otp = otp;

    user.otpExpiry =
      new Date(
        Date.now() + 10 * 60 * 1000
      );


    await user.save();



    await EmailService.sendVerificationOTP(
      email,
      otp
    );



    return {

      message:
        "OTP sent successfully"

    };


  }







  // ================= RESET PASSWORD =================



  static async resetPassword(
    data: ResetPasswordInput
  ) {


    const user =
      await User.findOne({
        email: data.email
      })
        .select("+otp +otpExpiry");



    if (!user) {

      throw new Error(
        "User not found"
      );

    }



    if (user.otp !== data.otp) {

      throw new Error(
        "Invalid OTP"
      );

    }



    user.password =
      data.newPassword;



    user.otp = undefined;

    user.otpExpiry = undefined;


    await user.save();



    return {

      message:
        "Password reset successful"

    };


  }







}