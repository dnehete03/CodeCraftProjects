import { Request, Response } from 'express';
import { User } from '../../models/user.model';
import mongoose from 'mongoose';
import { logActivity } from '../../utils/activityLogger';

export class AdminProfileController {
  // Get admin profile
  static async getProfile(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as mongoose.Types.ObjectId;
      const admin = await User.findById(adminId).select('-password -otp -otpExpiry -refreshToken');
      
      if (!admin) {
        return res.status(404).json({ success: false, message: 'Admin not found' });
      }

      res.status(200).json({ success: true, data: admin });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Update admin profile
  static async updateProfile(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as mongoose.Types.ObjectId;
      
      // Fields allowed to be updated
      const allowedUpdates = [
        'fullName', 'phone', 'department', 'employeeId', 'bio', 
        'address', 'country', 'state', 'city', 'timezone'
      ];
      
      const updateData: any = {};
      
      Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          updateData[key] = req.body[key];
        }
      });

      const updatedAdmin = await User.findByIdAndUpdate(
        adminId,
        { $set: updateData },
        { new: true, runValidators: true }
      ).select('-password -otp -otpExpiry -refreshToken');

      await logActivity(req, 'Profile Updated', 'success', { updatedFields: Object.keys(updateData) });

      res.status(200).json({ success: true, data: updatedAdmin, message: 'Profile updated successfully' });
    } catch (error: any) {
      await logActivity(req, 'Profile Update Failed', 'failed', { error: error.message });
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // Upload Avatar
  static async uploadAvatar(req: Request, res: Response) {
    try {
      // Assuming a service handles Cloudinary upload in middleware or here
      // For now, if client sends a URL (e.g., already uploaded), update it
      const adminId = (req as any).user._id as mongoose.Types.ObjectId;
      const { avatar } = req.body;

      if (!avatar) {
        return res.status(400).json({ success: false, message: 'Avatar URL is required' });
      }

      const updatedAdmin = await User.findByIdAndUpdate(
        adminId,
        { avatar },
        { new: true }
      ).select('-password');

      await logActivity(req, 'Avatar Updated', 'success');

      res.status(200).json({ success: true, data: updatedAdmin, message: 'Avatar updated successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Change Password
  static async changePassword(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as mongoose.Types.ObjectId;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
      }

      const admin = await User.findById(adminId).select('+password');
      if (!admin) {
        return res.status(404).json({ success: false, message: 'Admin not found' });
      }

      const isMatch = await admin.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Incorrect current password' });
      }

      admin.password = newPassword;
      await admin.save();

      await logActivity(req, 'Password Changed', 'success');

      res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error: any) {
      await logActivity(req, 'Password Change Failed', 'failed', { error: error.message });
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
