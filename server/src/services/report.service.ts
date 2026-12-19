import { Order } from '../models/Order.model';
import { User } from '../models/user.model';

export class ReportService {
  // Build date range query helper
  private static buildDateQuery(fromDate?: string, toDate?: string) {
    const query: any = {};
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) {
        query.createdAt.$gte = new Date(fromDate);
      }
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }
    return query;
  }

  // 1. Sales Report
  static async generateSalesReport(fromDate?: string, toDate?: string) {
    const dateQuery = this.buildDateQuery(fromDate, toDate);
    const query = {
      ...dateQuery,
      paymentStatus: { $in: ['Completed', 'completed'] }
    };

    const orders = await Order.find(query)
      .populate('studentId', 'fullName email phone college')
      .sort({ createdAt: -1 });

    const report = orders.map((order: any) => ({
      orderId: order._id.toString(),
      transactionId: order.transactionId || 'N/A',
      studentName: order.studentId?.fullName || 'N/A',
      studentEmail: order.studentId?.email || 'N/A',
      studentCollege: order.studentId?.college || 'N/A',
      projectsCount: order.projects?.length || 0,
      projectTitles: order.projects?.map((p: any) => p.title).join('; ') || '',
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      date: order.createdAt.toISOString()
    }));

    return report;
  }

  // 2. Orders Report
  static async generateOrdersReport(fromDate?: string, toDate?: string) {
    const dateQuery = this.buildDateQuery(fromDate, toDate);

    const orders = await Order.find(dateQuery)
      .populate('studentId', 'fullName email phone')
      .sort({ createdAt: -1 });

    const report = orders.map((order: any) => ({
      orderId: order._id.toString(),
      transactionId: order.transactionId || 'N/A',
      studentName: order.studentId?.fullName || 'N/A',
      studentEmail: order.studentId?.email || 'N/A',
      projectsCount: order.projects?.length || 0,
      totalAmount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      refundStatus: order.refundStatus || 'Not Requested',
      downloadAccess: order.downloadAccess ? 'Yes' : 'No',
      date: order.createdAt.toISOString()
    }));

    return report;
  }

  // 3. Students Report
  static async generateStudentsReport(fromDate?: string, toDate?: string) {
    const dateQuery = this.buildDateQuery(fromDate, toDate);
    const query = {
      ...dateQuery,
      role: 'Student'
    };

    const students = await User.find(query).sort({ createdAt: -1 });

    // Lookup order stats for these students
    const studentIds = students.map(s => s._id);
    const orderStats = await Order.aggregate([
      { $match: { studentId: { $in: studentIds }, paymentStatus: { $in: ['Completed', 'completed'] } } },
      {
        $group: {
          _id: '$studentId',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' }
        }
      }
    ]);

    const statsMap = new Map();
    orderStats.forEach((stat: any) => {
      statsMap.set(stat._id.toString(), stat);
    });

    const report = students.map((student: any) => {
      const stat = statsMap.get(student._id.toString()) || { totalOrders: 0, totalSpent: 0 };
      return {
        studentId: student._id.toString(),
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        college: student.college || 'N/A',
        course: student.course || 'N/A',
        branch: student.branch || 'N/A',
        accountStatus: student.accountStatus,
        totalOrders: stat.totalOrders,
        totalSpent: stat.totalSpent,
        registeredDate: student.createdAt.toISOString()
      };
    });

    return report;
  }

  // Utility to convert array of objects to CSV string
  static convertToCSV(data: any[]): string {
    if (!data || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        const escaped = ('' + (val ?? '')).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }
}
