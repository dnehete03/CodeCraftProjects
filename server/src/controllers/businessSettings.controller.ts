import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { BusinessSettingsService } from '../services/businessSettings.service';

export class BusinessSettingsController {
  static async getSettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateSettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updateSettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Settings updated successfully', data: settings });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getCurrencySettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings.currency });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateCurrencySettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updateCurrencySettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Currency settings updated', data: settings.currency });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getTaxSettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings.tax });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateTaxSettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updateTaxSettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Tax settings updated', data: settings.tax });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getPaymentSettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings.payment });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updatePaymentSettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updatePaymentSettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Payment settings updated', data: settings.payment });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getSecuritySettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings.security });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateSecuritySettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updateSecuritySettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Security settings updated', data: settings.security });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getEmailSettings(_req: Request, res: Response) {
    try {
      const settings = await BusinessSettingsService.getSettings();
      res.status(200).json({ success: true, data: settings.email });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateEmailSettings(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id as Types.ObjectId;
      const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
      const settings = await BusinessSettingsService.updateEmailSettings(
        adminId.toString(),
        req.body,
        clientIp
      );
      res.status(200).json({ success: true, message: 'Email settings updated', data: settings.email });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
