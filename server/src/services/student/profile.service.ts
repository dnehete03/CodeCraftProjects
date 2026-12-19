// server/src/services/student/profile.service.ts
import { User, IUser } from '../../models/user.model';
import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import cloudinary from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { uploadBuffer } from '../../utils/cloudinary';

// Configure Cloudinary (expects env vars)
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
});

export class ProfileService {
  /** Get student profile without password */
  static async getProfile(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const user = await User.findById(sid).select('-password -refreshToken -otp -otpExpiry');
    return user;
  }

  /** Update profile fields */
  static async updateProfile(studentId: string, payload: Record<string, any>) {
    const sid = new Types.ObjectId(studentId);
    const allowedFields = [
      'fullName',
      'phone',
      'college',
      'course',
      'branch',
      'semester',
      'bio',
      'github',
      'linkedin',
      'portfolio',
      'skills',
      'university',
      'year',
      'profileImage',
      'address',
    ];
    const updates: Record<string, any> = {};
    for (const key of allowedFields) {
      if (payload[key] !== undefined) updates[key] = payload[key];
    }
    updates.updatedAt = new Date();
    const updated = await User.findByIdAndUpdate(sid, updates, { new: true }).select('-password');
    return updated;
  }

  /** Change password after verifying current password */
  static async changePassword(studentId: string, currentPwd: string, newPwd: string) {
    const sid = new Types.ObjectId(studentId);
    const user = await User.findById(sid).select('+password');
    if (!user) throw new Error('User not found');
    const isMatch = await user.comparePassword(currentPwd);
    if (!isMatch) throw new Error('Current password is incorrect');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPwd, salt);
    await user.save();
    return { success: true };
  }

  /** Upload avatar to Cloudinary */
  static async uploadAvatar(studentId: string, file: Express.Multer.File) {
    if (!file) throw new Error('No file provided');
    const result = await cloudinary.v2.uploader.upload(file.path, {
      folder: 'student_avatars',
      public_id: studentId,
      overwrite: true,
    });
    const url = result.secure_url;
    await User.findByIdAndUpdate(studentId, { avatar: url }, { new: true });
    return url;
  }

  /** Delete avatar (reset to default) */
  static async deleteAvatar(studentId: string) {
    const defaultAvatar = 'https://ui-avatars.com/api/?name=User';
    await User.findByIdAndUpdate(studentId, { avatar: defaultAvatar, profileImage: '' }, { new: true });
    return true;
  }

  /** Upload profile photo (with Cloudinary & local storage fallback) */
  static async uploadProfilePhoto(studentId: string, file: Express.Multer.File) {
    if (!file) throw new Error('No file provided');

    // Verify format
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
      if (file.path && fs.existsSync(file.path)) {
        try { fs.unlinkSync(file.path); } catch { /* ignore */ }
      }
      throw new Error('Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.');
    }

    // Verify size (5 MB = 5242880 bytes)
    if (file.size > 5 * 1024 * 1024) {
      if (file.path && fs.existsSync(file.path)) {
        try { fs.unlinkSync(file.path); } catch { /* ignore */ }
      }
      throw new Error('File size exceeds the 5 MB limit.');
    }

    try {
      const buffer = file.buffer || (file.path ? await fs.promises.readFile(file.path) : null);
      if (!buffer) throw new Error('Could not read uploaded file content.');

      const sid = new Types.ObjectId(studentId);
      const existingUser = await User.findById(sid);
      const oldAvatar = existingUser?.avatar || existingUser?.profileImage;

      const url = await uploadBuffer(buffer, file.originalname || `profile_${studentId}.jpg`, 'student_profiles');

      // Set both avatar and profileImage for compatibility
      await User.findByIdAndUpdate(sid, { profileImage: url, avatar: url, updatedAt: new Date() }, { new: true });

      // Clean up old local image if appropriate
      if (oldAvatar && typeof oldAvatar === 'string' && oldAvatar.startsWith('/uploads/') && oldAvatar !== url) {
        try {
          const oldRelative = oldAvatar.replace(/^\//, '');
          const oldFilePath = path.resolve(process.cwd(), oldRelative);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        } catch (cleanupErr) {
          console.warn('Could not remove previous profile photo:', cleanupErr);
        }
      }

      return url;
    } finally {
      if (file.path && fs.existsSync(file.path)) {
        try { fs.unlinkSync(file.path); } catch { /* ignore */ }
      }
    }
  }

  /** Delete profile photo */
  static async deleteProfilePhoto(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const existingUser = await User.findById(sid);
    const oldAvatar = existingUser?.avatar || existingUser?.profileImage;

    const defaultAvatar = 'https://ui-avatars.com/api/?name=User';
    await User.findByIdAndUpdate(sid, { profileImage: '', avatar: defaultAvatar, updatedAt: new Date() }, { new: true });

    if (oldAvatar && typeof oldAvatar === 'string' && oldAvatar.startsWith('/uploads/')) {
      try {
        const oldRelative = oldAvatar.replace(/^\//, '');
        const oldFilePath = path.resolve(process.cwd(), oldRelative);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      } catch (err) {
        console.warn('Could not remove deleted profile photo file:', err);
      }
    }
    return true;
  }

  /** Update notification and privacy settings */
  static async updateSettings(studentId: string, settings: any) {
    const sid = new Types.ObjectId(studentId);
    const updates: any = {};
    if (settings.notificationSettings) updates.notificationSettings = settings.notificationSettings;
    if (settings.privacySettings) updates.privacySettings = settings.privacySettings;
    const updated = await User.findByIdAndUpdate(sid, updates, { new: true }).select('-password');
    return updated;
  }
}
