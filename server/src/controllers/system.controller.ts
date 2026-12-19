import { Request, Response } from 'express';
import { SystemService } from '../services/system.service';
import { BusinessSettingsService } from '../services/businessSettings.service';

export class SystemController {
  static async getHealth(_req: Request, res: Response) {
    try {
      const health = await SystemService.getHealth();
      const settings = await BusinessSettingsService.getSettings();
      const isMaintenance = settings?.maintenance?.enabled || false;
      
      res.status(200).json({
        success: true,
        status: isMaintenance ? 'MAINTENANCE' : health.status,
        data: health,
      });
    } catch (error: any) {
      res.status(200).json({
        success: true,
        status: 'UP',
        timestamp: new Date().toISOString(),
      });
    }
  }

  static async getReadiness(_req: Request, res: Response) {
    try {
      const { isReady, details } = await SystemService.getReadiness();
      if (isReady) {
        res.status(200).json({ success: true, status: 'READY', details });
      } else {
        res.status(503).json({ success: false, status: 'NOT_READY', details });
      }
    } catch (error: any) {
      res.status(503).json({ success: false, message: error.message });
    }
  }

  static getLiveness(_req: Request, res: Response) {
    const liveness = SystemService.getLiveness();
    res.status(200).json({ success: true, ...liveness });
  }

  static async getSystemStatus(_req: Request, res: Response) {
    try {
      const status = await SystemService.getSystemStatus();
      res.status(200).json({ success: true, data: status });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getSystemMetrics(_req: Request, res: Response) {
    try {
      const metrics = await SystemService.getSystemMetrics();
      res.status(200).json({ success: true, data: metrics });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
