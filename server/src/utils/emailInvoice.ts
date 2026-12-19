import { EmailService } from '../services/email.service';

/**
 * Sends a premium payment confirmation receipt email with the Invoice PDF attached.
 */
export async function sendInvoiceEmail(
  toEmail: string,
  studentName: string,
  invoiceNumber: string,
  pdfFilePath: string
): Promise<void> {
  try {
    await EmailService.sendInvoiceEmail(toEmail, studentName, invoiceNumber, pdfFilePath);
    console.log(`[EmailInvoice] Invoice email forwarded to EmailService for ${toEmail}`);
  } catch (error) {
    console.error('[EmailInvoice] Failed to forward invoice email:', error);
    throw error;
  }
}
