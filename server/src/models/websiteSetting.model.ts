import mongoose, { Document, Schema } from 'mongoose';

export interface IWebsiteSetting extends Document {
  websiteName: string;
  logo?: string;
  favicon?: string;
  primaryColor?: string;
  secondaryColor?: string;
  footerText?: string;
  maintenanceMode: boolean;
  updatedAt: Date;
}

const WebsiteSettingSchema = new Schema<IWebsiteSetting>(
  {
    websiteName: { type: String, required: true, default: 'CodeCraft Projects' },
    logo: { type: String },
    favicon: { type: String },
    primaryColor: { type: String, default: '#4f46e5' },
    secondaryColor: { type: String, default: '#06b6d4' },
    footerText: { type: String, default: '© 2026 CodeCraft Projects. All rights reserved.' },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export const WebsiteSetting = mongoose.model<IWebsiteSetting>('WebsiteSetting', WebsiteSettingSchema);
