import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model';
import { Types } from 'mongoose';

// Load env variables
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'access_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
const ACCESS_EXPIRES_IN = '15m'; // 15 minutes
const REFRESH_EXPIRES_IN = '7d'; // 7 days

/**
 * Hash a plain password.
 */
export const hashPassword = async (plain: string): Promise<string> => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plain, salt);
};

/**
 * Compare a plain password with a hashed password.
 */
export const comparePassword = async (plain: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(plain, hashed);
};

/**
 * Generate access and refresh JWT tokens.
 */
export const generateTokens = (payload: { id: Types.ObjectId; email: string; role: string }) => {
  const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

/**
 * Verify access token.
 */
export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, JWT_ACCESS_SECRET) as { id: string; email: string; role: string };
};

/**
 * Verify refresh token.
 */
export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, JWT_REFRESH_SECRET) as { id: string; email: string; role: string };
};
