import mongoose, { Document, Schema } from 'mongoose';

export interface IContact extends Document {
  companyName: string;
  email: string;
  phone: string;
  address: string;
  mapLink?: string;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>(
  {
    companyName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    mapLink: { type: String, trim: true },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export const Contact = mongoose.model<IContact>('Contact', ContactSchema);
