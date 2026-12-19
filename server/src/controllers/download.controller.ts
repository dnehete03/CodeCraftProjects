import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { DownloadService } from '../services/download.service';
import { LicenseService } from '../services/license.service';
import { License } from '../models/License.model';
import { Project } from '../models/project.model';
import { Order } from '../models/Order.model';
import { Purchase } from '../models/Purchase.model';

export class DownloadController {
  /**
   * GET /api/v1/student/downloads
   * Lists all purchased projects with versions, release notes, license keys, and zipFile presence
   */
  static async getStudentDownloads(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;

      // Find all successful orders for this student
      const orders = await Order.find({
        studentId: studentId as any,
        paymentStatus: { $in: ['Completed', 'Paid'] as any },
      });

      const downloadsList = [];

      for (const order of orders) {
        for (const item of order.projects) {
          const project = await Project.findById(item.projectId);
          if (!project) continue;

          // Find or create the license key for this project in this order
          let license: any = await License.findOne({
            studentId,
            orderId: order._id,
            projectId: project._id,
          });

          if (!license) {
            try {
              license = await LicenseService.createLicense(studentId, order._id as Types.ObjectId, project._id as Types.ObjectId);
            } catch {
              // Ignore license creation failure
            }
          }

          downloadsList.push({
            projectId: project._id,
            title: project.title,
            thumbnail: project.thumbnail,
            version: project.version,
            releaseNotes: project.releaseNotes || 'Initial release details',
            purchaseDate: order.createdAt,
            licenseKey: license ? license.licenseKey : 'N/A',
            licenseStatus: license ? license.licenseStatus : 'Active',
            licenseId: license ? license._id : null,
            hasZipFile: Boolean(project.zipFile && project.zipFile.trim() !== ''),
            zipFile: project.zipFile || '',
          });
        }
      }

      res.status(200).json({ success: true, data: downloadsList });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/download-direct/:projectId
   * Directly downloads source code ZIP after verifying authenticated student's purchase
   */
  static async directDownload(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const projectIdParam = Array.isArray(req.params.projectId) ? req.params.projectId[0] : req.params.projectId;

      if (!projectIdParam || !Types.ObjectId.isValid(projectIdParam)) {
        return res.status(400).json({ success: false, message: 'Invalid project ID format' });
      }

      const pId = new Types.ObjectId(projectIdParam);

      // 1. Verify student purchase ownership
      const purchase = await Purchase.findOne({
        student: studentId,
        project: pId,
        status: { $ne: 'blocked' },
      });

      const order = await Order.findOne({
        studentId: studentId as any,
        'projects.projectId': pId as any,
        paymentStatus: { $in: ['Completed', 'Paid'] as any },
      });

      if (!purchase && !order) {
        return res.status(403).json({
          success: false,
          message: 'You have not purchased this project or access has been restricted by administrator.',
        });
      }

      // 2. Verify project & ZIP availability
      const project = await Project.findById(pId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project record not found.' });
      }

      if (!project.zipFile || project.zipFile.trim() === '') {
        return res.status(404).json({
          success: false,
          message: 'Source code (.ZIP) file is currently unavailable for this project. Please contact support.',
        });
      }

      // 3. Find or generate license for download audit logging
      const orderId = purchase?.order || order?._id;
      let license: any = await License.findOne({ studentId, projectId: pId });
      if (!license && orderId) {
        try {
          license = await LicenseService.createLicense(studentId, orderId as Types.ObjectId, pId);
        } catch {
          // ignore creation failure
        }
      }

      // 4. Audit log the download attempt if license exists
      if (license) {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';
        try {
          await DownloadService.logDownload(studentId, pId, license._id as Types.ObjectId, clientIp, userAgent);
        } catch (logErr: any) {
          console.warn('[directDownload] Download logging skipped:', logErr.message);
        }
      }

      // 5. Pipe/stream file to response
      await DownloadService.streamFile(projectIdParam, res);
    } catch (error: any) {
      console.error('[DownloadController] Direct download error:', error);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: error.message || 'Download failed' });
      }
    }
  }

  /**
   * POST /api/v1/student/license/verify
   * Verify license validity
   */
  static async verifyLicenseKey(req: Request, res: Response) {
    try {
      const { licenseKey } = req.body;
      if (!licenseKey) {
        return res.status(400).json({ success: false, message: 'licenseKey is required' });
      }

      const license = await LicenseService.verifyLicense(licenseKey);
      res.status(200).json({ success: true, data: license });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/licenses
   * Retrieve current student's licenses
   */
  static async getStudentLicenses(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const licenses = await LicenseService.getStudentLicenses(studentId);
      res.status(200).json({ success: true, data: licenses });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/download-history
   * Retrieve current student's download history logs
   */
  static async getStudentDownloadHistory(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const history = await DownloadService.getStudentDownloadHistory(studentId);
      res.status(200).json({ success: true, data: history });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/download/:projectId
   * Generates a temporary signed download URL
   */
  static async requestDownloadLink(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const projectIdParam = Array.isArray(req.params.projectId) ? req.params.projectId[0] : req.params.projectId;
      const { licenseKey } = req.query;

      if (!licenseKey) {
        return res.status(400).json({ success: false, message: 'License key parameter is required' });
      }

      // 1. Verify license key status
      const license = await LicenseService.verifyLicense(licenseKey as string);

      // Verify that this license matches the project requested
      if (license.projectId.toString() !== projectIdParam) {
        return res.status(400).json({ success: false, message: 'License key does not match this project' });
      }

      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      // 2. Generate signed short-lived token
      const token = DownloadService.generateDownloadToken(
        studentId.toString(),
        projectIdParam,
        license._id.toString(),
        clientIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        downloadToken: token,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/download/stream/:token
   * Executes secure authenticated file streaming
   */
  static async executeSecureStream(req: Request, res: Response) {
    try {
      const tokenParam = Array.isArray(req.params.token) ? req.params.token[0] : req.params.token;

      // 1. Verify and decode signed token
      const decoded = DownloadService.verifyDownloadToken(tokenParam as string);

      const studentId = new Types.ObjectId(decoded.studentId);
      const projectId = new Types.ObjectId(decoded.projectId);
      const licenseId = new Types.ObjectId(decoded.licenseId);

      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      // 2. Log download attempt, verify IP limits & count activation
      await DownloadService.logDownload(studentId, projectId, licenseId, clientIp, userAgent);

      // 3. Pipe secure zip archive stream to response
      await DownloadService.streamFile(decoded.projectId, res);
    } catch (error: any) {
      console.error('[DownloadController] Secure stream failed:', error.message);
      if (!res.headersSent) {
        res.status(400).json({ success: false, message: error.message });
      }
    }
  }

  // ── ADMIN CONTROLLER ENDPOINTS ─────────────────────────────────────────────

  /**
   * GET /api/v1/admin/licenses
   * Retrieve all issued licenses (Admin only)
   */
  static async adminGetLicenses(req: Request, res: Response) {
    try {
      const { search, status } = req.query;
      const searchStr = typeof search === 'string' ? search : '';
      const statusStr = typeof status === 'string' ? status : '';
      const licenses = await LicenseService.getAllLicensesAdmin(searchStr, statusStr);
      res.status(200).json({ success: true, data: licenses });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/admin/downloads/history
   * Retrieve all download attempts log (Admin only)
   */
  static async adminGetDownloads(req: Request, res: Response) {
    try {
      const downloads = await DownloadService.getAllDownloadsAdmin();
      res.status(200).json({ success: true, data: downloads });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/admin/licenses/:id/status
   * Update license status (Admin only)
   */
  static async adminUpdateLicenseStatus(req: Request, res: Response) {
    try {
      const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status } = req.body;

      if (!status || !['Active', 'Blocked', 'Revoked'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value' });
      }

      const license = await LicenseService.updateLicenseStatus(idParam as string, status as any);
      res.status(200).json({ success: true, data: license });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
