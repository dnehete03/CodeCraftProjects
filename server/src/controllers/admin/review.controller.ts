import { Request, Response } from 'express';
import { ReviewService } from '../../services/admin/review.service';

export class AdminReviewController {
  static async getReviews(req: Request, res: Response) {
    try {
      const { page = '1', limit = '10', search = '', status, rating } = req.query as any;
      const result = await ReviewService.getReviews({
        page: Number(page),
        limit: Number(limit),
        search: String(search),
        status: status ? String(status) : undefined,
        rating: rating ? Number(rating) : undefined,
      });
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getReviewById(req: Request, res: Response) {
    try {
      const reviewId = req.params.id as string;
      const review = await ReviewService.getReviewById(reviewId);
      if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
      return res.json({ success: true, data: review });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async approveReview(req: Request, res: Response) {
    try {
      const reviewId = req.params.id as string;
      const review = await ReviewService.approveReview(reviewId);
      return res.json({ success: true, data: review });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async rejectReview(req: Request, res: Response) {
    try {
      const reviewId = req.params.id as string;
      const review = await ReviewService.rejectReview(reviewId);
      return res.json({ success: true, data: review });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async addAdminResponse(req: Request, res: Response) {
    try {
      const reviewId = req.params.id as string;
      const { response } = req.body;
      if (!response) return res.status(400).json({ success: false, message: 'Response text is required' });
      const review = await ReviewService.addAdminResponse(reviewId, response);
      return res.json({ success: true, data: review });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteReview(req: Request, res: Response) {
    try {
      const reviewId = req.params.id as string;
      await ReviewService.deleteReview(reviewId);
      return res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
