import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Review } from '../../models/Review.model';
import { Purchase } from '../../models/Purchase.model';

export class StudentReviewController {
  static async addReview(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const { projectId, rating, comment } = req.body;

      if (!projectId || !rating || !comment) {
        return res.status(400).json({ success: false, message: 'projectId, rating, and comment are required' });
      }

      // Check if student purchased the project
      const purchase = await Purchase.findOne({ student: studentId, project: projectId });
      if (!purchase) {
        return res.status(403).json({ success: false, message: 'You can only review projects you have purchased' });
      }

      const existingReview = await Review.findOne({ studentId, projectId });
      if (existingReview) {
        return res.status(400).json({ success: false, message: 'You have already reviewed this project. Please edit your existing review.' });
      }

      const review = await Review.create({
        studentId,
        projectId,
        rating,
        comment,
        status: 'Approved' // auto-publish for now
      });

      res.status(201).json({ success: true, message: 'Review submitted successfully', data: review });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateReview(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const { id } = req.params;
      const { rating, comment } = req.body;

      const review = await Review.findOne({ _id: id, studentId });
      if (!review) {
        return res.status(404).json({ success: false, message: 'Review not found or unauthorized' });
      }

      if (rating) review.rating = rating;
      if (comment) review.comment = comment;
      
      await review.save();
      res.status(200).json({ success: true, message: 'Review updated successfully', data: review });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteReview(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const { id } = req.params;

      const review = await Review.findOneAndDelete({ _id: id, studentId });
      if (!review) {
        return res.status(404).json({ success: false, message: 'Review not found or unauthorized' });
      }

      res.status(200).json({ success: true, message: 'Review deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
