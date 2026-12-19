import { Request, Response } from 'express';
import { SupportTicket } from '../../models/SupportTicket.model';
import cloudinary from 'cloudinary';
import { NotificationService } from '../../services/notification.service';

// Configure Cloudinary (expects env vars)
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
});

export class SupportController {
  /**
   * POST /api/v1/support/ticket
   * Creates a new support ticket
   */
  static async createTicket(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const { subject, category, priority, description } = req.body;

      if (!subject || !category || !description) {
        return res.status(400).json({ success: false, message: 'Subject, category, and description are required.' });
      }

      let attachmentUrl = '';
      if (req.file) {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: 'support_attachments',
        });
        attachmentUrl = result.secure_url;
      }

      const ticket = await SupportTicket.create({
        studentId,
        subject,
        category,
        priority: priority || 'Low',
        description,
        attachment: attachmentUrl,
        status: 'Open',
      });

      // Trigger notification
      try {
        await NotificationService.createNotification({
          userId: studentId,
          title: 'Support Ticket Reply',
          message: `Your ticket regarding "${subject}" has been successfully created.`,
          type: 'Info',
          priority: 'Medium',
          icon: 'help-circle',
          actionUrl: `/student/support`
        });
      } catch (err) {
        console.error('Failed to trigger support notification:', err);
      }

      return res.status(201).json({ success: true, message: 'Support ticket created successfully', data: ticket });
    } catch (error: any) {
      console.error('[SupportController] createTicket error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/support/my-tickets
   * Retrieves all tickets created by the logged-in student
   */
  static async getMyTickets(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const tickets = await SupportTicket.find({ studentId }).sort({ createdAt: -1 });
      return res.json({ success: true, data: tickets });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
