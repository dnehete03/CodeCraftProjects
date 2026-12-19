import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { IInvoice } from '../models/Invoice.model';

export interface PDFCompanyDetails {
  name: string;
  address: string;
  gstNumber: string;
  email: string;
  phone: string;
  website: string;
}

export const COMPANY_DETAILS: PDFCompanyDetails = {
  name: 'CodeCraft Projects Marketplace',
  address: '101 Innovation Hub, Tech Park, Pune, Maharashtra, 411001',
  gstNumber: '27AAAAA1111A1Z1',
  email: 'support@codecraftprojects.com',
  phone: '+91 98765 43210',
  website: 'www.codecraftprojects.com',
};

/**
 * Generates a premium PDF Invoice and saves it to the disk.
 * Returns the local filepath of the generated PDF.
 */
export async function generateInvoicePDF(
  invoice: IInvoice,
  studentDetails: { name: string; email: string; phone?: string; college?: string },
  qrCodeDataUrl: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      // 1. Ensure target directory exists
      const dirPath = path.join(__dirname, '../../uploads/invoices');
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }

      const fileName = `${invoice.invoiceNumber}.pdf`;
      const filePath = path.join(dirPath, fileName);
      const writeStream = fs.createWriteStream(filePath);

      // 2. Initialize PDFKit document
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      doc.pipe(writeStream);

      // 3. Design System Colors
      const primaryColor = '#1e3a8a'; // Deep Blue
      const secondaryColor = '#0f766e'; // Teal
      const textColor = '#334155'; // Slate 700
      const lightBg = '#f8fafc'; // Slate 50
      const borderLineColor = '#cbd5e1'; // Slate 300

      // 4. Header Section
      doc.fillColor(primaryColor)
         .fontSize(22)
         .font('Helvetica-Bold')
         .text('INVOICE / RECEIPT', 40, 40);

      // Company Info (Right-aligned)
      doc.fillColor(textColor)
         .fontSize(9)
         .font('Helvetica')
         .text(COMPANY_DETAILS.name, 400, 40, { align: 'right' })
         .text(COMPANY_DETAILS.address, 400, 52, { align: 'right', width: 150 })
         .text(`GSTIN: ${COMPANY_DETAILS.gstNumber}`, 400, 80, { align: 'right' })
         .text(`Email: ${COMPANY_DETAILS.email}`, 400, 92, { align: 'right' })
         .text(`Website: ${COMPANY_DETAILS.website}`, 400, 104, { align: 'right' });

      doc.moveDown(2);
      const topSectionY = doc.y;

      // Divider Line
      doc.strokeColor(borderLineColor)
         .lineWidth(1)
         .moveTo(40, topSectionY)
         .lineTo(550, topSectionY)
         .stroke();

      doc.moveDown(1.5);

      // 5. Billing Details & Invoice Metadata
      const colWidth = 250;
      const detailsY = doc.y;

      // Invoice Details (Left Column)
      doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(10).text('INVOICE DETAILS', 40, detailsY);
      doc.fillColor(textColor).font('Helvetica').fontSize(9)
         .text(`Invoice No: ${invoice.invoiceNumber}`, 40, detailsY + 18)
         .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}`, 40, detailsY + 30)
         .text(`Order ID: ${invoice.orderId.toString()}`, 40, detailsY + 42)
         .text(`Payment ID: ${invoice.paymentId}`, 40, detailsY + 54);

      // Billed To (Right Column)
      doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(10).text('BILLED TO', 300, detailsY);
      doc.fillColor(textColor).font('Helvetica').fontSize(9)
         .text(`Student Name: ${studentDetails.name}`, 300, detailsY + 18)
         .text(`Email: ${studentDetails.email}`, 300, detailsY + 30)
         .text(`Phone: ${studentDetails.phone || 'N/A'}`, 300, detailsY + 42)
         .text(`College: ${studentDetails.college || 'N/A'}`, 300, detailsY + 54);

      if (invoice.studentGstNumber) {
        doc.text(`Student GSTIN: ${invoice.studentGstNumber}`, 300, detailsY + 66);
      }

      if (invoice.billingAddress?.line1) {
        const addr = invoice.billingAddress;
        doc.text(`Billing Address: ${addr.line1}, ${addr.city || ''}, ${addr.state || ''} - ${addr.postalCode || ''}`, 300, invoice.studentGstNumber ? detailsY + 78 : detailsY + 66, { width: 250 });
      }

      doc.moveDown(4.5);
      const tableStartY = doc.y + 40;

      // 6. Items Table
      doc.fillColor(lightBg)
         .rect(40, tableStartY, 510, 20)
         .fill();

      // Headers
      doc.fillColor(primaryColor)
         .font('Helvetica-Bold')
         .fontSize(9)
         .text('Project Title', 45, tableStartY + 5)
         .text('Price', 280, tableStartY + 5, { width: 60, align: 'right' })
         .text('Discount', 350, tableStartY + 5, { width: 60, align: 'right' })
         .text('Qty', 420, tableStartY + 5, { width: 40, align: 'right' })
         .text('Subtotal', 470, tableStartY + 5, { width: 75, align: 'right' });

      let currentY = tableStartY + 20;
      doc.font('Helvetica').fontSize(9).fillColor(textColor);

      invoice.projects.forEach((item) => {
        // Draw bottom border for item row
        doc.strokeColor('#e2e8f0')
           .lineWidth(0.5)
           .moveTo(40, currentY + 20)
           .lineTo(550, currentY + 20)
           .stroke();

        doc.text(item.projectName, 45, currentY + 6, { width: 220, ellipsis: true })
           .text(`₹${item.price.toFixed(2)}`, 280, currentY + 6, { width: 60, align: 'right' })
           .text(`₹${item.discount.toFixed(2)}`, 350, currentY + 6, { width: 60, align: 'right' })
           .text(item.quantity.toString(), 420, currentY + 6, { width: 40, align: 'right' })
           .text(`₹${item.subtotal.toFixed(2)}`, 470, currentY + 6, { width: 75, align: 'right' });

        currentY += 20;
      });

      // 7. Calculation Breakdown (GST, Subtotal, CGST, SGST, IGST)
      const calculationY = currentY + 20;

      // Draw QR Code
      const qrBase64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, '');
      const qrBuffer = Buffer.from(qrBase64Data, 'base64');
      doc.image(qrBuffer, 40, calculationY, { width: 100, height: 100 });
      doc.fillColor(textColor).fontSize(7).text('Scan to Verify Invoice Authenticity', 40, calculationY + 105);

      // Math Table (Right-aligned)
      doc.fontSize(9);
      const rightColLabelX = 350;
      const rightColValX = 470;
      const rowGap = 15;

      doc.font('Helvetica')
         .text('Subtotal:', rightColLabelX, calculationY, { width: 110, align: 'right' })
         .text(`₹${invoice.subtotal.toFixed(2)}`, rightColValX, calculationY, { width: 75, align: 'right' });

      doc.text('Discount:', rightColLabelX, calculationY + rowGap, { width: 110, align: 'right' })
         .text(`- ₹${invoice.discount.toFixed(2)}`, rightColValX, calculationY + rowGap, { width: 75, align: 'right' });

      doc.text(`GST (${invoice.gstPercentage}%):`, rightColLabelX, calculationY + (rowGap * 2), { width: 110, align: 'right' })
         .text(`₹${invoice.gstAmount.toFixed(2)}`, rightColValX, calculationY + (rowGap * 2), { width: 75, align: 'right' });

      if (invoice.cgst > 0 || invoice.sgst > 0) {
        doc.text('CGST (9%):', rightColLabelX, calculationY + (rowGap * 3), { width: 110, align: 'right' })
           .text(`₹${invoice.cgst.toFixed(2)}`, rightColValX, calculationY + (rowGap * 3), { width: 75, align: 'right' });
        doc.text('SGST (9%):', rightColLabelX, calculationY + (rowGap * 4), { width: 110, align: 'right' })
           .text(`₹${invoice.sgst.toFixed(2)}`, rightColValX, calculationY + (rowGap * 4), { width: 75, align: 'right' });
      } else if (invoice.igst > 0) {
        doc.text('IGST (18%):', rightColLabelX, calculationY + (rowGap * 3), { width: 110, align: 'right' })
           .text(`₹${invoice.igst.toFixed(2)}`, rightColValX, calculationY + (rowGap * 3), { width: 75, align: 'right' });
      }

      // Grand Total Box
      const totalBoxY = calculationY + (rowGap * 5.5);
      doc.fillColor(lightBg)
         .rect(340, totalBoxY - 5, 210, 24)
         .fill();

      doc.fillColor(primaryColor)
         .font('Helvetica-Bold')
         .text('Grand Total:', rightColLabelX, totalBoxY, { width: 110, align: 'right' })
         .text(`₹${invoice.totalAmount.toFixed(2)}`, rightColValX, totalBoxY, { width: 75, align: 'right' });

      // 8. Footer Section
      doc.strokeColor(borderLineColor)
         .lineWidth(0.5)
         .moveTo(40, 750)
         .lineTo(550, 750)
         .stroke();

      doc.fillColor(textColor)
         .font('Helvetica')
         .fontSize(8)
         .text('Thank you for choosing CodeCraft Projects Marketplace!', 40, 760, { align: 'center' })
         .text('This is a computer-generated invoice and requires no signature.', 40, 772, { align: 'center' });

      // 9. End and resolve
      doc.end();

      writeStream.on('finish', () => {
        resolve(filePath);
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
}
