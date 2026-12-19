import { Request, Response } from 'express';
import { NewsletterSubscriber } from '../models/Newsletter.model';
import { EmailService } from '../services/email.service';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export class NewsletterController {
  /**
   * POST /api/v1/newsletter/subscribe
   * Subscribe an email address to CodeCraft Insights newsletter
   */
  static async subscribe(req: Request, res: Response): Promise<void> {
    try {
      const rawEmail = req.body?.email;

      if (!rawEmail || typeof rawEmail !== 'string') {
        res.status(400).json({
          success: false,
          message: 'Please provide a valid email address.',
        });
        return;
      }

      const email = rawEmail.trim().toLowerCase();

      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({
          success: false,
          message: 'Please enter a valid email format (e.g. name@example.com).',
        });
        return;
      }

      // Check if subscriber already exists
      const existingSubscriber = await NewsletterSubscriber.findOne({ email });

      if (existingSubscriber) {
        if (existingSubscriber.status === 'active') {
          res.status(409).json({
            success: false,
            alreadySubscribed: true,
            message: 'This email is already subscribed.',
          });
          return;
        }

        // Reactivate previously unsubscribed email
        existingSubscriber.status = 'active';
        existingSubscriber.subscribedAt = new Date();
        existingSubscriber.unsubscribedAt = undefined;
        existingSubscriber.source = req.body.source || 'footer';
        existingSubscriber.ipAddress = req.ip || req.socket.remoteAddress;
        existingSubscriber.userAgent = req.get('user-agent');
        await existingSubscriber.save();

        // Dispatch welcome confirmation email
        const emailSent = await EmailService.sendNewsletterWelcomeEmail(email);

        res.status(200).json({
          success: true,
          message: "You're subscribed! Check your inbox for a confirmation email.",
          emailSent,
        });
        return;
      }

      // Create new subscriber record in MongoDB
      const subscriber = await NewsletterSubscriber.create({
        email,
        status: 'active',
        source: req.body.source || 'footer',
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.get('user-agent'),
        subscribedAt: new Date(),
      });

      // Dispatch welcome confirmation email
      const emailSent = await EmailService.sendNewsletterWelcomeEmail(email);

      res.status(201).json({
        success: true,
        message: "You're subscribed! Check your inbox for a confirmation email.",
        data: {
          email: subscriber.email,
          subscribedAt: subscriber.subscribedAt,
        },
        emailSent,
      });
    } catch (error: any) {
      console.error('[NewsletterController] Subscription error:', error);
      
      // Handle MongoDB duplicate key error (E11000) race conditions gracefully
      if (error.code === 11000) {
        res.status(409).json({
          success: false,
          alreadySubscribed: true,
          message: 'This email is already subscribed.',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: error.message || 'Failed to process subscription. Please try again.',
      });
    }
  }

  /**
   * GET /api/v1/newsletter/subscribers (Admin protected)
   */
  static async getSubscribers(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;
      const search = (req.query.search as string) || '';
      const status = (req.query.status as string) || '';

      const query: any = {};
      if (search) {
        query.email = { $regex: search, $options: 'i' };
      }
      if (status) {
        query.status = status;
      }

      const total = await NewsletterSubscriber.countDocuments(query);
      const subscribers = await NewsletterSubscriber.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      res.status(200).json({
        success: true,
        total,
        page,
        limit,
        subscribers,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve subscribers.',
      });
    }
  }
}
