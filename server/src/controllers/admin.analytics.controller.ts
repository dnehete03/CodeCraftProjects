import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { ReportService } from '../services/report.service';
import { Project } from '../models/project.model';
import { Wishlist } from '../models/Wishlist.model';
import { Cart } from '../models/Cart.model';
import { Order } from '../models/Order.model';
import { AiInsightsService } from '../services/aiInsights.service';
import { EmailService } from '../services/email.service';

export class AdminAnalyticsController {
  // 1. Dashboard (Orchestrated view of all sections)
  static async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getDashboardData();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch dashboard data' });
    }
  }

  // 2. Revenue
  static async getRevenue(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getRevenueAnalytics();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch revenue analytics' });
    }
  }

  // 3. Orders
  static async getOrders(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getOrderAnalytics();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch order analytics' });
    }
  }

  // 4. Students
  static async getStudents(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getStudentAnalytics();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch student analytics' });
    }
  }

  // 5. Projects
  static async getProjectAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const projects = await Project.find().select('title views downloads purchaseCount rating');
      const projectData = await Promise.all(
        projects.map(async (project) => {
          const [wishlistCount, cartCount, revenueAgg] = await Promise.all([
            Wishlist.countDocuments({ projects: project._id }),
            Cart.countDocuments({ 'items.project': project._id }),
            Order.aggregate([
              { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, 'projects.projectId': project._id } },
              { $unwind: '$projects' },
              { $match: { 'projects.projectId': project._id } },
              { $group: { _id: null, total: { $sum: '$projects.price' } } }
            ])
          ]);

          const revenue = revenueAgg[0]?.total || 0;
          const conversionRate = project.views > 0 ? ((project.purchaseCount / project.views) * 100).toFixed(2) + '%' : '0%';

          return {
            _id: project._id,
            title: project.title,
            views: project.views || 0,
            wishlistCount,
            cartCount,
            purchases: project.purchaseCount || 0,
            downloads: project.downloads || 0,
            revenue,
            rating: project.rating || 0,
            conversionRate
          };
        })
      );
      res.status(200).json({ success: true, data: projectData });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch project analytics' });
    }
  }

  // 6. Categories
  static async getCategorySales(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getCategoryWiseSales();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch category sales' });
    }
  }

  // 7. Forecast
  static async getForecast(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getDashboardData();
      res.status(200).json({
        success: true,
        data: {
          forecast: data.forecast,
          prediction: data.prediction
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch sales forecast' });
    }
  }

  // 8. Insights
  static async getInsights(req: Request, res: Response): Promise<void> {
    try {
      const dashboard = await AnalyticsService.getDashboardData();
      res.status(200).json({
        success: true,
        data: {
          insights: dashboard.insights,
          recommendations: dashboard.recommendations,
          alerts: dashboard.alerts
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch AI insights' });
    }
  }

  // 9. Report
  static async getReport(req: Request, res: Response): Promise<void> {
    try {
      const { reportType, fromDate, toDate } = req.query;
      const rType = (reportType as string) || 'monthly';
      const startDate = fromDate ? new Date(fromDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = toDate ? new Date(toDate as string) : new Date();

      const [sales, students, refunds] = (await Promise.all([
        AnalyticsService.getRevenueAnalytics(),
        AnalyticsService.getStudentAnalytics(),
        AnalyticsService.getRefundAnalytics()
      ])) as [any, any, any];

      const reportSummary = await AiInsightsService.generateReportSummary({
        reportType: rType,
        startDate,
        endDate,
        metrics: {
          total_revenue: sales.totalRevenue || 0,
          total_orders: (sales.chartData || []).reduce((sum: number, d: any) => sum + (d.revenue > 0 ? 1 : 0), 0),
          conversion_rate: students.totalStudents > 0 ? (students.activeStudents / students.totalStudents) * 100 : 0.0,
          refund_rate: refunds.totalRefundsCount > 0 ? (refunds.totalRefundsCount) : 0.0
        }
      });

      res.status(200).json({ success: true, data: reportSummary });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to generate business report summary' });
    }
  }

  // 10. Export
  static async exportData(req: Request, res: Response): Promise<void> {
    try {
      const { reportType, format, fromDate, toDate } = req.body;
      const type = reportType || 'sales';
      const fmt = format || 'csv';

      let reportData: any[] = [];
      if (type === 'sales') {
        reportData = await ReportService.generateSalesReport(fromDate, toDate);
      } else if (type === 'orders') {
        reportData = await ReportService.generateOrdersReport(fromDate, toDate);
      } else {
        reportData = await ReportService.generateStudentsReport(fromDate, toDate);
      }

      if (fmt === 'csv' || fmt === 'excel') {
        const csv = ReportService.convertToCSV(reportData);
        res.setHeader('Content-Type', fmt === 'excel' ? 'application/vnd.ms-excel' : 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${Date.now()}.${fmt === 'excel' ? 'xls' : 'csv'}`);
        res.status(200).send(csv);
        return;
      }

      // PDF: text/json representation
      res.setHeader('Content-Type', 'application/pdf');
      res.status(200).send(Buffer.from(JSON.stringify(reportData, null, 2)));
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to export report data' });
    }
  }

  // 11. Email Report
  static async emailReport(req: Request, res: Response): Promise<void> {
    try {
      const { reportType, email } = req.body;
      const type = reportType || 'monthly';
      const targetEmail = email || 'admin@codecraft.com';

      const [sales, students, refunds] = (await Promise.all([
        AnalyticsService.getRevenueAnalytics(),
        AnalyticsService.getStudentAnalytics(),
        AnalyticsService.getRefundAnalytics()
      ])) as [any, any, any];

      const summaryData = await AiInsightsService.generateReportSummary({
        reportType: type,
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        metrics: {
          total_revenue: sales.totalRevenue || 0,
          total_orders: (sales.chartData || []).reduce((sum: number, d: any) => sum + (d.revenue > 0 ? 1 : 0), 0)
        }
      });

      const htmlContent = `
        <h3>CodeCraft Executive Business Report (${type.toUpperCase()})</h3>
        <p>Here is your auto-generated executive report summary from CodeCraft marketplace analytics.</p>
        <h4>Key Highlights:</h4>
        <ul>
          ${summaryData.summary.highlights.map((h: string) => `<li>${h}</li>`).join('')}
        </ul>
        <h4>Risk Assessment:</h4>
        <ul>
          ${summaryData.summary.risks.map((r: string) => `<li>${r}</li>`).join('')}
        </ul>
        <h4>Growth Opportunities:</h4>
        <ul>
          ${summaryData.summary.opportunities.map((o: string) => `<li>${o}</li>`).join('')}
        </ul>
        <h4>Suggested Actions:</h4>
        <ul>
          ${summaryData.summary.actionItems.map((a: string) => `<li>${a}</li>`).join('')}
        </ul>
      `;

      await EmailService.sendEmail({
        to: targetEmail,
        subject: `[CodeCraft Analytics] ${type.toUpperCase()} Executive Report Summary`,
        html: htmlContent
      });

      res.status(200).json({ success: true, message: `Report successfully emailed to ${targetEmail}!` });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to email business report' });
    }
  }

  // Legacy route handlers for backwards compatibility (don't break existing features)
  static async getOverview(req: Request, res: Response): Promise<void> {
    await AdminAnalyticsController.getDashboard(req, res);
  }
  static async getMonthlySales(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getMonthlySalesGraph();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
  static async getBestProjects(req: Request, res: Response): Promise<void> {
    try {
      const data = await AnalyticsService.getBestSellingProjects();
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
  static async getSalesReport(req: Request, res: Response): Promise<void> {
    try {
      const { fromDate, toDate } = req.query;
      const data = await ReportService.generateSalesReport(fromDate as string, toDate as string);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
  static async getOrdersReport(req: Request, res: Response): Promise<void> {
    try {
      const { fromDate, toDate } = req.query;
      const data = await ReportService.generateOrdersReport(fromDate as string, toDate as string);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
  static async getStudentsReport(req: Request, res: Response): Promise<void> {
    try {
      const { fromDate, toDate } = req.query;
      const data = await ReportService.generateStudentsReport(fromDate as string, toDate as string);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
