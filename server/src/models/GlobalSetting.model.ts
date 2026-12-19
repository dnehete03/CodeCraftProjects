import mongoose, { Document, Schema } from 'mongoose';

export interface IGlobalSetting extends Document {
  // General Settings
  websiteName: string;
  websiteEmail: string;
  supportEmail: string;
  maintenanceMode: boolean;
  logo?: string;
  favicon?: string;

  // Cloudinary Settings
  cloudinary: {
    cloudName?: string;
    apiKey?: string;
    apiSecret?: string;
  };

  // SMTP Settings
  smtp: {
    host?: string;
    port?: number;
    user?: string;
    pass?: string;
    fromEmail?: string;
  };

  // JWT Settings
  jwt: {
    expiresIn?: string;
  };

  // Theme Settings
  theme: {
    primaryColor?: string;
    secondaryColor?: string;
  };

  // Notification Settings
  notificationSettings: {
    adminEmails?: boolean;
    orderAlerts?: boolean;
  };
  
  updatedAt: Date;
}

const GlobalSettingSchema = new Schema<IGlobalSetting>(
  {
    websiteName: { type: String, required: true, default: 'CodeCraft Projects' },
    websiteEmail: { type: String, default: 'info@codecraft.com' },
    supportEmail: { type: String, default: 'support@codecraft.com' },
    maintenanceMode: { type: Boolean, default: false },
    logo: { type: String },
    favicon: { type: String },

    cloudinary: {
      cloudName: { type: String },
      apiKey: { type: String },
      apiSecret: { type: String },
    },

    smtp: {
      host: { type: String },
      port: { type: Number },
      user: { type: String },
      pass: { type: String },
      fromEmail: { type: String },
    },

    jwt: {
      expiresIn: { type: String, default: '7d' },
    },

    theme: {
      primaryColor: { type: String, default: '#4f46e5' },
      secondaryColor: { type: String, default: '#06b6d4' },
    },

    notificationSettings: {
      adminEmails: { type: Boolean, default: true },
      orderAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export const GlobalSetting = mongoose.model<IGlobalSetting>('GlobalSetting', GlobalSettingSchema);
