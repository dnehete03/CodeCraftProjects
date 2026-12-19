// server/src/services/student/purchase.service.ts
import { Purchase } from '../../models/Purchase.model';
import { IOrder } from '../../models/Order.model';
import { Project } from '../../models/project.model';
import { Types } from 'mongoose';

export class PurchaseService {
  /** Create purchase records for each project in a completed order and increment project purchase count */
  static async recordPurchase(order: IOrder) {
    if (!order) throw new Error('Order not provided');
    const studentId = (order as any).studentId as Types.ObjectId;
    const purchases = await Promise.all(
      order.projects.map(async (proj: any) => {
        const purchase = new Purchase({
          student: studentId,
          project: proj.projectId,
          order: order._id,
          paymentId: (order as any).transactionId || '',
          purchaseDate: order.createdAt,
        });

        // Increment actual MongoDB project purchase count
        if (proj.projectId) {
          try {
            await Project.findByIdAndUpdate(proj.projectId, { $inc: { purchaseCount: 1 } });
          } catch (e) {
            console.warn('[recordPurchase] Could not increment project purchaseCount:', e);
          }
        }

        return await purchase.save();
      })
    );
    return purchases;
  }

  /** Get all purchases for a student */
  static async getPurchasesByStudent(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const rawPurchases = await Purchase.find({ student: sid, status: { $ne: 'blocked' } })
      .populate('project', 'title thumbnail category description version license zipFile')
      .populate('order', 'totalAmount paymentStatus');

    // Map to the shape StudentPurchasedProjects.tsx expects:
    // { _id, project, order, purchaseDate, downloadAccess, zipFile, downloadUrl }
    return rawPurchases.map((p: any) => ({
      _id: p._id,
      project: p.project,
      order: p.order,
      purchaseDate: p.purchaseDate,
      downloadAccess: p.status !== 'blocked',      // true unless admin blocked this purchase
      zipFile: p.project?.zipFile || '',           // direct URL from Project document
      downloadUrl: p.project?.zipFile || '',       // alias used by some frontend checks
    }));
  }

  /** Get a single purchase by its ID */
  static async getPurchaseById(purchaseId: string) {
    if (!Types.ObjectId.isValid(purchaseId)) return null;
    return await Purchase.findOne({ _id: new Types.ObjectId(purchaseId), status: { $ne: 'blocked' } })
      .populate('project', 'title description technologyStack')
      .populate('order');
  }

  /** Increment download count and enforce limit */
  static async incrementDownload(projectId: string, studentId: string, limit = 5) {
    const pid = new Types.ObjectId(projectId);
    const sid = new Types.ObjectId(studentId);
    const purchase = await Purchase.findOne({ project: pid, student: sid });
    if (!purchase) throw new Error('Purchase not found');
    if (purchase.status === 'blocked') {
      throw new Error('Refund has been completed for this purchase. Access revoked.');
    }
    if (purchase.downloadCount >= limit) {
      throw new Error('Download limit reached');
    }
    purchase.downloadCount += 1;
    purchase.lastDownload = new Date();
    await purchase.save();
    return purchase;
  }
}
