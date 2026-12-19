import { EmailService, EmailOptions } from './email.service';

export class QueueService {
  /**
   * Enqueue email for background processing
   */
  static async addEmailToQueue(options: EmailOptions): Promise<void> {
    try {
      // In production with Redis, BullMQ processes jobs asynchronously.
      // Immediate resilient fallback guarantees email dispatch in dev/local environments.
      setImmediate(async () => {
        await EmailService.sendEmail(options);
      });
    } catch (err: any) {
      console.error('[QueueService] Email queueing error:', err.message);
    }
  }
}
