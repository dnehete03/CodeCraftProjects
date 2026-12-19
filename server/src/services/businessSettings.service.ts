import { BusinessSettings, IBusinessSettings } from '../models/businessSettings.model';
import { AuditService } from './audit.service';

export class BusinessSettingsService {
  /**
   * Get global settings, initializing default document if none exists
   */
  static async getSettings(): Promise<IBusinessSettings> {
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = await BusinessSettings.create({});
    }
    return settings;
  }

  /**
   * Partial update of specific business settings section
   */
  static async updateSettings(
    adminId: string,
    sectionData: Partial<IBusinessSettings>,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    let settings = await BusinessSettings.findOne();
    const oldData = settings ? settings.toObject() : {};

    if (!settings) {
      settings = new BusinessSettings(sectionData);
    } else {
      Object.assign(settings, sectionData);
    }

    await settings.save();

    // Audit Log
    await AuditService.logAudit({
      adminId,
      action: 'Update Business Settings',
      module: 'Settings',
      oldData,
      newData: settings.toObject(),
      ipAddress: ipAddress || '127.0.0.1',
    });

    return settings;
  }

  /**
   * Update Currency Settings
   */
  static async updateCurrencySettings(
    adminId: string,
    currencyData: any,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    return this.updateSettings(adminId, { currency: currencyData }, ipAddress);
  }

  /**
   * Update Tax Settings
   */
  static async updateTaxSettings(
    adminId: string,
    taxData: any,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    return this.updateSettings(adminId, { tax: taxData }, ipAddress);
  }

  /**
   * Update Payment Settings
   */
  static async updatePaymentSettings(
    adminId: string,
    paymentData: any,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    return this.updateSettings(adminId, { payment: paymentData }, ipAddress);
  }

  /**
   * Update Security Settings
   */
  static async updateSecuritySettings(
    adminId: string,
    securityData: any,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    return this.updateSettings(adminId, { security: securityData }, ipAddress);
  }

  /**
   * Update Email Settings
   */
  static async updateEmailSettings(
    adminId: string,
    emailData: any,
    ipAddress?: string
  ): Promise<IBusinessSettings> {
    return this.updateSettings(adminId, { email: emailData }, ipAddress);
  }
}
