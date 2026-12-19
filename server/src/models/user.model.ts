import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";


export interface IUser extends Document {

  fullName: string;

  email: string;

  phone: string;

  password?: string;

  role:
  | "Student"
  | "Admin"
  | "Super Admin"
  | "Manager"
  | "Editor"
  | "Support";

  accountStatus:
  | "active"
  | "inactive"
  | "blocked";

  lastLogin?: Date;
  blockedAt?: Date;
  blockedReason?: string;

  college?: string;

  course?: string;

  branch?: string;

  semester?: string;

  university?: string;

  year?: string;

  profileImage?: string;

  avatar?: string;

  emailVerified: boolean;

  otp?: string;

  otpExpiry?: Date;

  refreshToken?: string;

  // New profile fields
  bio?: string;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  skills?: string[];
  notificationSettings?: {
    emailNotifications?: boolean;
    projectAlerts?: boolean;
    orderUpdates?: boolean;
    offers?: boolean;
    newsletter?: boolean;
  };
  privacySettings?: {
    showProfile?: boolean;
    hideEmail?: boolean;
    hideCollege?: boolean;
    publicPortfolio?: boolean;
  };

  // Admin Profile Fields
  department?: string;
  employeeId?: string;
  address?: string;
  country?: string;
  state?: string;
  city?: string;
  timezone?: string;

  createdAt: Date;

  updatedAt: Date;

  comparePassword(
    candidatePassword: string
  ): Promise<boolean>;

}



const userSchema = new Schema<IUser>(
  {

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },


    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },


    phone: {
      type: String,
      required: true,
      trim: true,
    },


    password: {
      type: String,
      required: true,
      select: false,
    },


    role: {
      type: String,
      enum: [
        "Student",
        "Admin",
        "Super Admin",
        "Manager",
        "Editor",
        "Support"
      ],
      default: "Student",
    },


    accountStatus: {
      type: String,
      enum: [
        "active",
        "inactive",
        "blocked"
      ],
      default: "active",
    },


    lastLogin: Date,
    blockedAt: Date,
    blockedReason: String,


    college: {
      type: String,
      trim: true,
    },


    course: {
      type: String,
      trim: true,
    },


    branch: {
      type: String,
      trim: true,
    },


    semester: {
      type: String,
      trim: true,
    },
    university: {
      type: String,
      trim: true,
      default: ''
    },
    year: {
      type: String,
      trim: true,
      default: ''
    },
    profileImage: {
      type: String,
      default: ''
    },


    avatar: {
      type: String,
      default:
        "https://ui-avatars.com/api/?name=User",
    },


    emailVerified: {
      type: Boolean,
      default: false,
    },


    otp: {
      type: String,
      select: false,
    },


    otpExpiry: {
      type: Date,
      select: false,
    },


    refreshToken: {
      type: String,
      select: false,
    },

    // New profile fields
    bio: { type: String },
    github: { type: String },
    linkedin: { type: String },
    portfolio: { type: String },
    skills: [{ type: String }],
    notificationSettings: {
      emailNotifications: { type: Boolean, default: true },
      projectAlerts: { type: Boolean, default: true },
      orderUpdates: { type: Boolean, default: true },
      offers: { type: Boolean, default: true },
      newsletter: { type: Boolean, default: true },
    },
    privacySettings: {
      showProfile: { type: Boolean, default: true },
      hideEmail: { type: Boolean, default: false },
      hideCollege: { type: Boolean, default: false },
      publicPortfolio: { type: Boolean, default: true },
    },
    
    department: { type: String },
    employeeId: { type: String },
    address: { type: String },
    country: { type: String },
    state: { type: String },
    city: { type: String },
    timezone: { type: String },

  },
  {
    timestamps: true
  });




// PASSWORD HASHING

userSchema.pre(
  "save",
  async function () {
    const user = this as IUser;
    // If password not modified, skip hashing
    if (!user.isModified("password")) {
      return;
    }
    // Skip if already hashed (starts with $2)
    if (user.password && user.password.startsWith("$2")) {
      return;
    }
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password!, salt);
    // No need to call next() in async pre hook
  }
);




// PASSWORD COMPARE

userSchema.methods.comparePassword =
  async function (
    candidatePassword: string
  ): Promise<boolean> {


    if (!this.password) {
      return false;
    }



    return await bcrypt.compare(
      candidatePassword,
      this.password
    );


  };





export const User =
  mongoose.model<IUser>(
    "User",
    userSchema
  );