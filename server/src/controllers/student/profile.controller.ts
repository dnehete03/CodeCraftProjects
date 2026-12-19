// server/src/controllers/student/profile.controller.ts
import { Request, Response } from 'express';
import { ProfileService } from '../../services/student/profile.service';

export class ProfileController {
  // GET /api/v1/student/profile
  static async getProfile(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const profile = await ProfileService.getProfile(studentId);
      if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
      return res.json({ success: true, data: profile });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT /api/v1/student/profile
  static async updateProfile(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const updated = await ProfileService.updateProfile(studentId, req.body);
      return res.json({ success: true, data: updated });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  // PUT /api/v1/student/change-password
  static async changePassword(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ success: false, message: 'Both current and new password are required' });
      }
      const result = await ProfileService.changePassword(studentId, currentPassword, newPassword);
      return res.json({ success: true, message: 'Password changed successfully' });
    } catch (error: any) {
      const status = error.message === 'Current password is incorrect' ? 400 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  // POST /api/v1/student/avatar
  static async uploadAvatar(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const file = req.file;
      if (!file) return res.status(400).json({ success: false, message: 'No file uploaded' });
      const avatarUrl = await ProfileService.uploadAvatar(studentId, file);
      return res.json({ success: true, avatar: avatarUrl });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/v1/student/avatar
  static async deleteAvatar(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      await ProfileService.deleteAvatar(studentId);
      return res.json({ success: true, message: 'Avatar deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT / POST /api/v1/student/profile/photo
  static async uploadProfilePhoto(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      if (!studentId) {
        return res.status(401).json({ success: false, message: 'Unauthorized - student session not found' });
      }

      let file = req.file;
      if (!file && (req as any).files) {
        const files = (req as any).files;
        file = files['profileImage']?.[0] || files['profilePhoto']?.[0] || files['avatar']?.[0];
      }

      if (!file) {
        return res.status(400).json({ success: false, message: 'No file uploaded. Please select an image.' });
      }

      const photoUrl = await ProfileService.uploadProfilePhoto(studentId, file);
      const updatedProfile = await ProfileService.getProfile(studentId);
      return res.json({ 
        success: true, 
        profileImage: photoUrl, 
        avatar: photoUrl, 
        data: updatedProfile 
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Failed to upload profile photo' });
    }
  }

  // DELETE /api/v1/student/profile/photo
  static async deleteProfilePhoto(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      await ProfileService.deleteProfilePhoto(studentId);
      return res.json({ success: true, message: 'Profile photo removed successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT /api/v1/student/settings
  static async updateSettings(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const updated = await ProfileService.updateSettings(studentId, req.body);
      return res.json({ success: true, data: updated });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}
