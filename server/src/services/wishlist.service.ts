import { Wishlist, IWishlist } from '../models/Wishlist.model';
import { Project } from '../models/project.model';
import { Types } from 'mongoose';
import { CartService } from './cart.service';

/**
 * Wishlist Service - handles student wishlist operations
 */
export class WishlistService {
  private static POPULATE_FIELDS = '_id title price discountPrice thumbnail slug category';

  /** Get wishlist for a student, create if not exists */
  static async getWishlist(studentId: Types.ObjectId): Promise<IWishlist> {
    let wishlist = await Wishlist.findOne({ student: studentId }).populate({
      path: 'projects',
      select: this.POPULATE_FIELDS,
      populate: { path: 'category', select: 'name slug' },
    });
    if (!wishlist) {
      wishlist = await Wishlist.create({ student: studentId, projects: [] });
    }
    return wishlist;
  }

  /** Add a project to the wishlist (no duplicates) */
  static async addProject(studentId: Types.ObjectId, projectId: Types.ObjectId): Promise<IWishlist> {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    // Work with raw doc to avoid populate issues during check
    let wishlist = await Wishlist.findOne({ student: studentId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ student: studentId, projects: [] });
    }

    const alreadyExists = wishlist.projects.some(
      (p) => p.toString() === projectId.toString()
    );

    if (!alreadyExists) {
      wishlist.projects.push(projectId);
      await wishlist.save();
    }

    // Re-fetch with populate
    return (await Wishlist.findById(wishlist._id).populate({
      path: 'projects',
      select: this.POPULATE_FIELDS,
      populate: { path: 'category', select: 'name slug' },
    }))!;
  }

  /** Remove a project from wishlist */
  static async removeProject(studentId: Types.ObjectId, projectId: Types.ObjectId): Promise<IWishlist> {
    let wishlist = await Wishlist.findOne({ student: studentId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ student: studentId, projects: [] });
    }

    wishlist.projects = wishlist.projects.filter(
      (p) => p.toString() !== projectId.toString()
    ) as any;

    await wishlist.save();

    // Re-fetch with populate
    return (await Wishlist.findById(wishlist._id).populate({
      path: 'projects',
      select: this.POPULATE_FIELDS,
      populate: { path: 'category', select: 'name slug' },
    }))!;
  }

  /** Clear all wishlist items */
  static async clearWishlist(studentId: Types.ObjectId): Promise<IWishlist> {
    let wishlist = await Wishlist.findOne({ student: studentId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ student: studentId, projects: [] });
    }
    wishlist.projects = [] as any;
    await wishlist.save();

    return (await Wishlist.findById(wishlist._id).populate({
      path: 'projects',
      select: this.POPULATE_FIELDS,
      populate: { path: 'category', select: 'name slug' },
    }))!;
  }

  static async moveToCart(studentId: Types.ObjectId, projectId: Types.ObjectId): Promise<any> {
    await this.removeProject(studentId, projectId);
    await CartService.addItem(studentId, projectId);
    return {
      wishlist: await this.getWishlist(studentId),
      cart: await CartService.getCart(studentId),
    };
  }
}
