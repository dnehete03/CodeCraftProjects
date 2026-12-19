import { Request, Response } from 'express';
import { User } from '../models/user.model';
import { Order } from '../models/Order.model';
import { Download } from '../models/Download.model';
import { Notification } from '../models/Notification.model';
import { Wishlist } from '../models/Wishlist.model';
import mongoose from 'mongoose';

// Helper to pick safe user fields
const mapUser = (user: any) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  avatar: user.avatar,
  college: user.college,
  course: user.course,
  branch: user.branch,
  semester: user.semester,
  role: user.role,
});

import { StudentDashboardService } from '../services/student/dashboard.service';

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id?.toString() || (req as any).user?.id?.toString();
    const data = await StudentDashboardService.getDashboardStats(userId);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const user = await User.findById(userId).select('-password -refreshToken');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(mapUser(user));
};

export const updateProfile = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const updates = req.body;
  // Prevent role change
  delete updates.role;
  const user = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password -refreshToken');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(mapUser(user));
};

export const getOrders = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const orders = await Order.find({ studentId: userId })
    .populate('projects.projectId')
    .sort({ createdAt: -1 });
  res.json(orders);
};

export const getDownloads = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const downloads = await Download.find({ studentId: userId }).sort({ createdAt: -1 });
  res.json(downloads);
};

export const getNotifications = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const notifications = await Notification.find({ student: userId })
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(notifications);
};

export const getWishlist = async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const wishlist = await Wishlist.findOne({ student: userId }).populate('projects');
  res.json(wishlist || { student: userId, projects: [] });
};
