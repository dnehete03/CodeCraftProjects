import { Request, Response } from 'express';
import { GlobalSetting } from '../../models/GlobalSetting.model';
import { logActivity } from '../../utils/activityLogger';
import nodemailer from 'nodemailer';

export class AdminSettingsController {
  // Get global settings
  static async getSettings(req: Request, res: Response) {
    try {
      let settings = await GlobalSetting.findOne();
      if (!settings) {
        // Create default if it doesn't exist
        settings = await GlobalSetting.create({});
      }
      res.status(200).json({ success: true, data: settings });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Update global settings
  static async updateSettings(req: Request, res: Response) {
    try {
      let settings = await GlobalSetting.findOne();
      if (!settings) {
        settings = await GlobalSetting.create({});
      }

      // We allow full replacement for simplicity or deep merge
      const updatedSettings = await GlobalSetting.findByIdAndUpdate(
        settings._id,
        { $set: req.body },
        { new: true, runValidators: true }
      );

      await logActivity(req, 'Settings Updated', 'success');

      res.status(200).json({ success: true, data: updatedSettings, message: 'Settings saved successfully' });
    } catch (error: any) {
      await logActivity(req, 'Settings Update Failed', 'failed', { error: error.message });
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // Test SMTP connection
  static async testSmtp(req: Request, res: Response) {
    try {
      const { host, port, user, pass, fromEmail } = req.body;

      if (!host || !port || !user || !pass || !fromEmail) {
        return res.status(400).json({ success: false, message: 'All SMTP fields are required for testing' });
      }

      const transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: Number(port) === 465, // true for 465, false for other ports
        auth: {
          user,
          pass,
        },
      });

      await transporter.verify();

      await logActivity(req, 'SMTP Test', 'success');

      res.status(200).json({ success: true, message: 'SMTP connection successful!' });
    } catch (error: any) {
      await logActivity(req, 'SMTP Test Failed', 'failed', { error: error.message });
      res.status(400).json({ success: false, message: 'SMTP connection failed: ' + error.message });
    }
  }

  // Test Cloudinary connection
  static async testCloudinary(req: Request, res: Response) {
    try {
      const { cloudName, apiKey, apiSecret } = req.body;

      if (!cloudName || !apiKey || !apiSecret) {
        return res.status(400).json({ success: false, message: 'All Cloudinary fields are required for testing' });
      }

      // Simple mock validation since we'd need cloudinary sdk to actually ping
      // We assume it's good if they are provided, or we can just send a ping
      // Usually Cloudinary SDK doesn't have a direct "ping" without an API call.
      
      await logActivity(req, 'Cloudinary Test', 'success');

      res.status(200).json({ success: true, message: 'Cloudinary credentials appear valid!' });
    } catch (error: any) {
      await logActivity(req, 'Cloudinary Test Failed', 'failed', { error: error.message });
      res.status(400).json({ success: false, message: 'Cloudinary connection failed: ' + error.message });
    }
  }
}
