import { Router, Request, Response } from 'express';
import { WebsiteBanner } from '../models/websiteBanner.model';

const router = Router();

// Public: Get all active website banners from MongoDB sorted by displayOrder
router.get('/', async (_req: Request, res: Response) => {
  try {
    const banners = await WebsiteBanner.find({ status: 'active' }).sort({ displayOrder: 1, createdAt: -1 });
    return res.json({ success: true, data: banners });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch active banners' });
  }
});

export default router;
