import { Request, Response } from 'express';
import { CartService } from '../services/cart.service';
import mongoose from 'mongoose';

export class CartController {
  /** Get the current student's cart */
  static async getCart(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const cart = await CartService.getCart(studentId);
      res.status(200).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /** Add a project to cart (or increase quantity) */
  static async addItem(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const { projectId, quantity } = req.body;
      const cart = await CartService.addItem(studentId, new mongoose.Types.ObjectId(projectId), quantity);
      res.status(200).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /** Remove an item from cart */
  static async removeItem(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const { itemId } = req.params;
      const cart = await CartService.removeItem(studentId, itemId as string);
      res.status(200).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /** Clear cart */
  static async clearCart(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const cart = await CartService.clearCart(studentId);
      res.status(200).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
