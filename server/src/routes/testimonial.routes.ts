import { Router, Request, Response } from 'express';
import { Testimonial } from '../models/testimonial.model';

const router = Router();

// Public: Get all active testimonials from MongoDB
router.get('/', async (_req: Request, res: Response) => {
  try {
    const testimonials = await Testimonial.find({ status: 'active' }).sort({ createdAt: -1 }).limit(10);
    return res.json({ success: true, data: testimonials });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch testimonials' });
  }
});

export default router;
