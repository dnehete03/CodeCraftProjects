import { Cart, ICart } from '../models/Cart.model';
import { Project } from '../models/project.model';
import { Types } from 'mongoose';

/**
 * Cart Service - handles student cart operations
 */
export class CartService {
  /** Get cart for a student, create if not exists */
  static async getCart(studentId: Types.ObjectId): Promise<any> {
    let cart = await Cart.findOne({ student: studentId }).populate({
      path: 'items.project',
      select: '_id title price discountPrice thumbnail slug category',
    });
    if (!cart) {
      cart = await Cart.create({ student: studentId, items: [] });
    }

    // Dynamic calculations on the backend
    let subtotal = 0;
    const items = cart.items.map((item: any) => {
      const proj = item.project;
      const unitPrice = proj?.discountPrice !== null && proj?.discountPrice !== undefined
        ? proj.discountPrice
        : (proj?.price || item.price || 0);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      return {
        project: proj,
        projectId: proj?._id,
        price: unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const gstPercentage = 18;
    const gstAmount = subtotal * 0.18;
    const grandTotal = subtotal + gstAmount;

    return {
      _id: cart._id,
      student: cart.student,
      items,
      subtotal,
      discount: 0,
      gstPercentage,
      gstAmount,
      grandTotal,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }

  /** Add a project to the cart (prevent duplicates — update quantity if already present) */
  static async addItem(
    studentId: Types.ObjectId,
    projectId: Types.ObjectId,
    quantity: number = 1,
  ): Promise<ICart> {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    const price = project.discountPrice ?? project.price;
    // Calculate percentage discount (0-100) based on flat discountPrice
    const discount = project.discountPrice
      ? Math.round(((project.price - project.discountPrice) / project.price) * 100)
      : 0;

    // Work with raw (non-populated) cart for mutation
    let cart = await Cart.findOne({ student: studentId });
    if (!cart) {
      cart = await Cart.create({ student: studentId, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.project.toString() === projectId.toString()
    );

    if (existingItem) {
      // Already in cart — don't add duplicate, just update quantity
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        project: projectId,
        quantity,
        price,
        discount,
      } as any);
    }

    await cart.save();

    // Re-fetch with populate and calculate totals
    return this.getCart(studentId);
  }

  /** Remove an item from cart by project ID */
  static async removeItem(studentId: Types.ObjectId, projectId: string): Promise<any> {
    let cart = await Cart.findOne({ student: studentId });
    if (!cart) {
      cart = await Cart.create({ student: studentId, items: [] });
    }

    cart.items = cart.items.filter(
      (item) => item.project.toString() !== projectId
    ) as any;

    await cart.save();

    return this.getCart(studentId);
  }

  /** Clear all items */
  static async clearCart(studentId: Types.ObjectId): Promise<any> {
    let cart = await Cart.findOne({ student: studentId });
    if (!cart) {
      cart = await Cart.create({ student: studentId, items: [] });
    }
    cart.items = [] as any;
    await cart.save();

    return this.getCart(studentId);
  }
}
