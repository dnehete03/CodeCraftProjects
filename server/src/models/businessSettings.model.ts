import mongoose, { Document, Schema } from 'mongoose';

export interface IExchangeRate {
  code: string;
  symbol: string;
  rate: number; // conversion relative to base currency (INR)
  updatedDate: Date;
}

export interface IBusinessSettings extends Document {
  company: {
    companyName: string;
    logo: string;
    favicon: string;
    companyEmail: string;
    supportEmail: string;
    supportPhone: string;
    websiteUrl: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    timezone: string;
    language: string;
    dateFormat: string;
    gstNumber: string;
    panNumber: string;
    cinNumber: string;
  };
  tax: {
    gstPercentage: number;
    cgst: number;
    sgst: number;
    igst: number;
    gstEnabled: boolean;
    gstNumber: string;
    gstInvoicePrefix: string;
    taxModel: 'Global' | 'CategoryWise' | 'ProjectWise' | 'CountryWise';
  };
  currency: {
    defaultCurrency: string;
    currencySymbol: string;
    exchangeRates: IExchangeRate[];
  };
  payment: {
    razorpay: boolean;
    stripe: boolean;
    paypal: boolean;
    cash: boolean;
    upi: boolean;
    bankTransfer: boolean;
  };
  email: {
    smtpHost: string;
    smtpPort: number;
    smtpUsername: string;
    smtpPassword: string;
    senderEmail: string;
    senderName: string;
    replyTo: string;
  };
  security: {
    jwtExpiry: string;
    refreshTokenExpiry: string;
    passwordPolicy: 'Low' | 'Medium' | 'High';
    otpExpiryMinutes: number;
    maxLoginAttempts: number;
    sessionTimeoutMinutes: number;
  };
  fileSettings: {
    maxImageSizeMB: number;
    maxZipSizeMB: number;
    allowedFileTypes: string[];
    storageType: 'Local' | 'Cloudinary' | 'AWS_S3';
  };
  downloads: {
    downloadLimit: number;
    licenseExpiryDays: number;
    secureUrlExpiryMinutes: number;
  };
  refunds: {
    refundWindowDays: number;
    refundPercentage: number;
    manualApprovalRequired: boolean;
    autoRefund: boolean;
  };
  coupons: {
    maxDiscountAmount: number;
    minOrderAmount: number;
    couponExpiryDays: number;
    maxUsagePerUser: number;
  };
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    smsNotifications: boolean;
    adminAlerts: boolean;
    studentAlerts: boolean;
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
    github: string;
  };
  seo: {
    websiteTitle: string;
    metaDescription: string;
    metaKeywords: string;
    openGraphImage: string;
    favicon: string;
  };
  maintenance: {
    enabled: boolean;
    customMessage: string;
    estimatedTime: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ExchangeRateSchema = new Schema<IExchangeRate>({
  code: { type: String, required: true },
  symbol: { type: String, required: true },
  rate: { type: Number, required: true, default: 1 },
  updatedDate: { type: Date, default: Date.now },
});

const BusinessSettingsSchema = new Schema<IBusinessSettings>(
  {
    company: {
      companyName: { type: String, default: 'CodeCraft Projects Marketplace' },
      logo: { type: String, default: '/assets/logo.png' },
      favicon: { type: String, default: '/favicon.ico' },
      companyEmail: { type: String, default: 'contact@codecraftprojects.com' },
      supportEmail: { type: String, default: 'support@codecraftprojects.com' },
      supportPhone: { type: String, default: '+91 98765 43210' },
      websiteUrl: { type: String, default: 'http://localhost:5173' },
      address: { type: String, default: 'Tech Park Tower B, Cyber City' },
      city: { type: String, default: 'Pune' },
      state: { type: String, default: 'Maharashtra' },
      country: { type: String, default: 'India' },
      postalCode: { type: String, default: '411001' },
      timezone: { type: String, default: 'Asia/Kolkata' },
      language: { type: String, default: 'en' },
      dateFormat: { type: String, default: 'DD/MM/YYYY' },
      gstNumber: { type: String, default: '27AAAAA0000A1Z5' },
      panNumber: { type: String, default: 'ABCDE1234F' },
      cinNumber: { type: String, default: 'U72900MH2026PTC123456' },
    },
    tax: {
      gstPercentage: { type: Number, default: 18 },
      cgst: { type: Number, default: 9 },
      sgst: { type: Number, default: 9 },
      igst: { type: Number, default: 18 },
      gstEnabled: { type: Boolean, default: true },
      gstNumber: { type: String, default: '27AAAAA0000A1Z5' },
      gstInvoicePrefix: { type: String, default: 'INV-GST-' },
      taxModel: {
        type: String,
        enum: ['Global', 'CategoryWise', 'ProjectWise', 'CountryWise'],
        default: 'Global',
      },
    },
    currency: {
      defaultCurrency: { type: String, default: 'INR' },
      currencySymbol: { type: String, default: '₹' },
      exchangeRates: {
        type: [ExchangeRateSchema],
        default: [
          { code: 'INR', symbol: '₹', rate: 1, updatedDate: new Date() },
          { code: 'USD', symbol: '$', rate: 0.012, updatedDate: new Date() },
          { code: 'EUR', symbol: '€', rate: 0.011, updatedDate: new Date() },
          { code: 'GBP', symbol: '£', rate: 0.0094, updatedDate: new Date() },
          { code: 'AED', symbol: 'AED', rate: 0.044, updatedDate: new Date() },
          { code: 'CAD', symbol: 'C$', rate: 0.016, updatedDate: new Date() },
          { code: 'AUD', symbol: 'A$', rate: 0.018, updatedDate: new Date() },
          { code: 'JPY', symbol: '¥', rate: 1.85, updatedDate: new Date() },
        ],
      },
    },
    payment: {
      razorpay: { type: Boolean, default: true },
      stripe: { type: Boolean, default: false },
      paypal: { type: Boolean, default: false },
      cash: { type: Boolean, default: false },
      upi: { type: Boolean, default: true },
      bankTransfer: { type: Boolean, default: true },
    },
    email: {
      smtpHost: { type: String, default: 'smtp.gmail.com' },
      smtpPort: { type: Number, default: 587 },
      smtpUsername: { type: String, default: 'noreply@codecraft.com' },
      smtpPassword: { type: String, default: '********' },
      senderEmail: { type: String, default: 'noreply@codecraft.com' },
      senderName: { type: String, default: 'CodeCraft Projects' },
      replyTo: { type: String, default: 'support@codecraft.com' },
    },
    security: {
      jwtExpiry: { type: String, default: '7d' },
      refreshTokenExpiry: { type: String, default: '30d' },
      passwordPolicy: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
      otpExpiryMinutes: { type: Number, default: 10 },
      maxLoginAttempts: { type: Number, default: 5 },
      sessionTimeoutMinutes: { type: Number, default: 60 },
    },
    fileSettings: {
      maxImageSizeMB: { type: Number, default: 5 },
      maxZipSizeMB: { type: Number, default: 200 },
      allowedFileTypes: { type: [String], default: ['zip', 'pdf', 'png', 'jpg', 'jpeg'] },
      storageType: {
        type: String,
        enum: ['Local', 'Cloudinary', 'AWS_S3'],
        default: 'Local',
      },
    },
    downloads: {
      downloadLimit: { type: Number, default: 10 },
      licenseExpiryDays: { type: Number, default: 365 },
      secureUrlExpiryMinutes: { type: Number, default: 5 },
    },
    refunds: {
      refundWindowDays: { type: Number, default: 7 },
      refundPercentage: { type: Number, default: 100 },
      manualApprovalRequired: { type: Boolean, default: true },
      autoRefund: { type: Boolean, default: false },
    },
    coupons: {
      maxDiscountAmount: { type: Number, default: 5000 },
      minOrderAmount: { type: Number, default: 499 },
      couponExpiryDays: { type: Number, default: 30 },
      maxUsagePerUser: { type: Number, default: 3 },
    },
    notifications: {
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
      smsNotifications: { type: Boolean, default: false },
      adminAlerts: { type: Boolean, default: true },
      studentAlerts: { type: Boolean, default: true },
    },
    social: {
      facebook: { type: String, default: 'https://facebook.com/codecraft' },
      instagram: { type: String, default: 'https://instagram.com/codecraft' },
      linkedin: { type: String, default: 'https://linkedin.com/company/codecraft' },
      twitter: { type: String, default: 'https://twitter.com/codecraft' },
      youtube: { type: String, default: 'https://youtube.com/@codecraft' },
      github: { type: String, default: 'https://github.com/codecraft' },
    },
    seo: {
      websiteTitle: { type: String, default: 'CodeCraft Projects - Academic Source Code Marketplace' },
      metaDescription: { type: String, default: 'Buy premium production-ready academic source code projects with instant downloads.' },
      metaKeywords: { type: String, default: 'academic projects, source code, MERN, React, Flutter, Python' },
      openGraphImage: { type: String, default: '/assets/og-image.png' },
      favicon: { type: String, default: '/favicon.ico' },
    },
    maintenance: {
      enabled: { type: Boolean, default: false },
      customMessage: { type: String, default: 'We are performing scheduled system maintenance. Please check back shortly.' },
      estimatedTime: { type: String, default: '2 Hours' },
    },
  },
  { timestamps: true }
);

export const BusinessSettings = mongoose.model<IBusinessSettings>(
  'BusinessSettings',
  BusinessSettingsSchema
);
