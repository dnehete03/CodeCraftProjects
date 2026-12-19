import { Types } from 'mongoose';
import { Wishlist } from '../models/Wishlist.model';
import { Cart } from '../models/Cart.model';
import { Order } from '../models/Order.model';
import { Notification } from '../models/Notification.model';
import { Project } from '../models/project.model';
import { Download } from '../models/Download.model';
import { License } from '../models/License.model';

export class StudentPortalService {
  // --- WISHLIST ---
  static async getWishlist(studentId: string) {
    let wishlist = await Wishlist.findOne({ student: new Types.ObjectId(studentId) })
      .populate({
        path: 'projects',
        populate: { path: 'category', select: 'name slug' },
      });

    if (!wishlist) {
      wishlist = await Wishlist.create({ student: new Types.ObjectId(studentId), projects: [] });
    }
    return wishlist;
  }

  static async addToWishlist(studentId: string, projectId: string) {
    let wishlist = await Wishlist.findOne({ student: new Types.ObjectId(studentId) });
    if (!wishlist) {
      wishlist = new Wishlist({ student: new Types.ObjectId(studentId), projects: [] });
    }

    const projObjId = new Types.ObjectId(projectId);
    if (!wishlist.projects.some(id => id.toString() === projectId)) {
      wishlist.projects.push(projObjId);
      await wishlist.save();
    }

    return this.getWishlist(studentId);
  }

  static async removeFromWishlist(studentId: string, projectId: string) {
    const wishlist = await Wishlist.findOne({ student: new Types.ObjectId(studentId) });
    if (wishlist) {
      wishlist.projects = wishlist.projects.filter(id => id.toString() !== projectId);
      await wishlist.save();
    }

    return this.getWishlist(studentId);
  }

  static async moveToCart(studentId: string, projectId: string) {
    await this.removeFromWishlist(studentId, projectId);
    await this.addToCart(studentId, projectId);
    return {
      wishlist: await this.getWishlist(studentId),
      cart: await this.getCart(studentId)
    };
  }

  // --- CART ---
  static async getCart(studentId: string) {
    let cart = await Cart.findOne({ student: new Types.ObjectId(studentId) })
      .populate({
        path: 'items.project',
        select: 'title price discountPrice thumbnail category slug zipFile',
        populate: { path: 'category', select: 'name' },
      });

    if (!cart) {
      cart = await Cart.create({ student: new Types.ObjectId(studentId), items: [] });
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

  static async addToCart(studentId: string, projectId: string) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    let cart = await Cart.findOne({ student: new Types.ObjectId(studentId) });
    if (!cart) {
      cart = new Cart({ student: new Types.ObjectId(studentId), items: [] });
    }

    const itemPrice = project.discountPrice !== null && project.discountPrice !== undefined ? project.discountPrice : project.price;
    const existingIndex = cart.items.findIndex(item => item.project.toString() === projectId);

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = 1;
    } else {
      cart.items.push({
        project: new Types.ObjectId(projectId),
        quantity: 1,
        price: itemPrice,
        discount: 0,
      });
    }

    await cart.save();
    return this.getCart(studentId);
  }

  static async removeFromCart(studentId: string, projectId: string) {
    const cart = await Cart.findOne({ student: new Types.ObjectId(studentId) });
    if (cart) {
      cart.items = cart.items.filter(item => item.project.toString() !== projectId);
      await cart.save();
    }
    return this.getCart(studentId);
  }

  static async clearCart(studentId: string) {
    const cart = await Cart.findOne({ student: new Types.ObjectId(studentId) });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    return this.getCart(studentId);
  }

  // --- PURCHASES ---
  static async getPurchasedProjects(studentId: string) {
    const sId = new Types.ObjectId(studentId);
    const orders = await Order.find({
      $or: [{ studentId: sId }, { student: sId }],
      paymentStatus: { $in: ['Completed', 'completed'] },
    }).sort({ createdAt: -1 });

    const projectMap = new Map();
    for (const order of orders) {
      for (const p of order.projects) {
        const pIdStr = p.projectId ? p.projectId.toString() : '';
        if (pIdStr && !projectMap.has(pIdStr)) {
          projectMap.set(pIdStr, {
            projectId: pIdStr,
            title: p.title || 'Untitled Project',
            price: p.price || 0,
            orderId: order._id.toString(),
            purchaseDate: order.createdAt,
            downloadAccess: order.downloadAccess ?? true,
            downloadUrl: p.downloadUrl || '',
          });
        }
      }
    }

    const projectIds = Array.from(projectMap.keys()).map((id) => new Types.ObjectId(id));
    const dbProjects = await Project.find({ _id: { $in: projectIds } }).populate('category', 'name');

    const result = Array.from(projectMap.values()).map((item) => {
      const projDoc = dbProjects.find((dp) => dp._id.toString() === item.projectId);
      return {
        ...item,
        thumbnail: projDoc?.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
        category: (projDoc?.category as any)?.name || 'Development',
        version: projDoc?.version || 'v1.0.0',
        license: 'Standard Commercial',
        zipFile: projDoc?.zipFile || item.downloadUrl || '',
        description: projDoc?.shortDescription || '',
        slug: projDoc?.slug || '',
      };
    });

    return result;
  }

  // --- DOWNLOADS ---
  static async getDownloads(studentId: string) {
    const sId = new Types.ObjectId(studentId);
    const downloads = await Download.find({ studentId: sId })
      .populate('projectId', 'title version')
      .populate('licenseId', 'licenseKey');

    if (downloads.length > 0) {
      return downloads.map((d: any) => ({
        id: d._id.toString(),
        projectName: d.projectId?.title || 'Source Code Archive',
        version: d.projectId?.version || '1.0.0',
        downloadedAt: d.createdAt,
        fileSize: '45.2 MB',
        downloadCount: d.downloadCount,
        latestVersion: d.projectId?.version || '1.0.0',
        downloadUrl: '#',
      }));
    }

    // Fallback if no explicit download logs exist: derive from completed orders
    const orders = await Order.find({
      studentId: sId as any,
      paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'Refunded'] as any },
    }).sort({ createdAt: -1 });

    const downloadsList: any[] = [];
    for (const order of orders) {
      for (const p of order.projects) {
        const license = await License.findOne({ studentId: sId as any, orderId: order._id as any, projectId: p.projectId as any });
        downloadsList.push({
          id: `DL-${order._id}-${p.projectId}`,
          projectName: p.title || 'Project Source Code',
          version: 'v1.0.0',
          downloadedAt: order.createdAt,
          fileSize: '38.5 MB',
          downloadCount: 1,
          latestVersion: 'v1.0.0',
          downloadUrl: '#',
          orderId: order._id,
          licenseKey: license ? license.licenseKey : 'N/A',
        });
      }
    }

    return downloadsList;
  }

  static async logDownload(studentId: string, orderId: string, url: string) {
    const sId = new Types.ObjectId(studentId);
    const license = await License.findOne({ orderId: new Types.ObjectId(orderId) });
    const download = await Download.create({
      studentId: sId,
      projectId: license ? license.projectId : new Types.ObjectId(),
      orderId: new Types.ObjectId(orderId),
      licenseId: license ? license._id : new Types.ObjectId(),
      ipAddress: '127.0.0.1',
      deviceInfo: 'Legacy sync logDownload',
      status: 'Completed',
    });
    return download;
  }

  // --- ORDERS ---
  static async getOrders(studentId: string) {
    const sId = new Types.ObjectId(studentId);
    const orders = await Order.find({
      $or: [{ studentId: sId }, { student: sId }],
    }).sort({ createdAt: -1 });

    return orders.map((o) => ({
      id: o._id.toString(),
      orderId: o.transactionId || `ORD-${o._id.toString().slice(-6).toUpperCase()}`,
      orderDate: o.createdAt,
      items: o.projects.map((p) => ({
        title: p.title,
        price: p.price,
      })),
      itemsCount: o.projects.length,
      paymentMethod: o.paymentMethod || 'UPI',
      paymentStatus: o.paymentStatus || 'Completed',
      amount: o.totalAmount || 0,
      orderStatus: o.orderStatus || 'Completed',
      downloadAccess: o.downloadAccess ?? true,
      invoiceUrl: `/api/v1/student/orders/${o._id}/invoice`,
    }));
  }

  // --- NOTIFICATIONS ---
  static async getNotifications(studentId: string) {
    const notifications = await Notification.find({ student: new Types.ObjectId(studentId) }).sort({ createdAt: -1 });
    const unreadCount = notifications.filter((n) => !n.read).length;
    return { notifications, unreadCount };
  }

  static async markAsRead(notificationId: string, studentId: string) {
    await Notification.updateOne(
      { _id: new Types.ObjectId(notificationId), student: new Types.ObjectId(studentId) },
      { $set: { read: true } }
    );
    return this.getNotifications(studentId);
  }

  static async markAllAsRead(studentId: string) {
    await Notification.updateMany({ student: new Types.ObjectId(studentId) }, { $set: { read: true } });
    return this.getNotifications(studentId);
  }

  static async deleteNotification(notificationId: string, studentId: string) {
    await Notification.deleteOne({ _id: new Types.ObjectId(notificationId), student: new Types.ObjectId(studentId) });
    return this.getNotifications(studentId);
  }

  static async deleteAllNotifications(studentId: string) {
    await Notification.deleteMany({ student: new Types.ObjectId(studentId) });
    return this.getNotifications(studentId);
  }
}
