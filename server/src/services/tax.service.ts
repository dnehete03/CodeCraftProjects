import { BusinessSettings } from '../models/businessSettings.model';

export class TaxService {
  /**
   * Calculates tax amount (GST 18%) for a taxable subtotal
   */
  static async calculateTax(subtotal: number): Promise<{
    gstPercentage: number;
    cgst: number;
    sgst: number;
    igst: number;
    gstAmount: number;
    taxableAmount: number;
    grandTotal: number;
  }> {
    const settings = await BusinessSettings.findOne();
    const gstRate = settings?.tax?.gstPercentage ?? 18;
    const isEnabled = settings?.tax?.gstEnabled ?? true;

    if (!isEnabled || subtotal <= 0) {
      return {
        gstPercentage: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        gstAmount: 0,
        taxableAmount: subtotal,
        grandTotal: subtotal,
      };
    }

    const gstAmount = Math.round((subtotal * gstRate) / 100);
    const halfGst = Math.round(gstAmount / 2);

    return {
      gstPercentage: gstRate,
      cgst: halfGst,
      sgst: halfGst,
      igst: gstAmount,
      gstAmount,
      taxableAmount: subtotal,
      grandTotal: subtotal + gstAmount,
    };
  }
}
