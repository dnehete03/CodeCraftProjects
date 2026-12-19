import { Types } from 'mongoose';
import { Download, IDownload } from '../models/Download.model';
import { License } from '../models/License.model';
import { Project } from '../models/project.model';
import { Order } from '../models/Order.model';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { Response } from 'express';
import http from 'http';
import https from 'https';

export class DownloadService {
  /**
   * Generates a temporary signed token valid for 5 minutes
   */
  static generateDownloadToken(
    studentId: string,
    projectId: string,
    licenseId: string,
    ipAddress: string,
    deviceInfo: string
  ): string {
    const secret = process.env.JWT_SECRET || 'secret';
    return jwt.sign(
      { studentId, projectId, licenseId, ipAddress, deviceInfo },
      secret,
      { expiresIn: '5m' }
    );
  }

  /**
   * Verifies the signed download token
   */
  static verifyDownloadToken(token: string): any {
    try {
      const secret = process.env.JWT_SECRET || 'secret';
      return jwt.verify(token, secret);
    } catch (err) {
      throw new Error('Invalid or expired download link token');
    }
  }

  /**
   * Log download details to database and check limits
   */
  static async logDownload(
    studentId: Types.ObjectId,
    projectId: Types.ObjectId,
    licenseId: Types.ObjectId,
    ipAddress: string,
    deviceInfo: string
  ): Promise<IDownload> {
    const license = await License.findById(licenseId);
    if (!license) throw new Error('License key not found');

    if (license.licenseStatus === 'Blocked') {
      throw new Error('This license is currently blocked');
    }

    // Check maximum downloads (limit of 50 attempts for flexibility)
    const totalDownloads = await Download.countDocuments({ licenseId });
    if (totalDownloads >= 50) {
      throw new Error('Maximum download limit reached for this license');
    }

    // Record download entry
    const download = await Download.create({
      studentId,
      projectId,
      orderId: license.orderId,
      licenseId,
      downloadCount: 1,
      ipAddress,
      deviceInfo,
      status: 'Completed',
    });

    // Update activation count
    license.activationCount += 1;
    await license.save();

    return download;
  }

  /** Helper to stream a remote URL directly to response with download headers */
  private static streamRemoteUrl(urlStr: string, fileName: string, res: Response): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const isHttps = urlStr.startsWith('https://');
      const client = isHttps ? https : http;

      client.get(urlStr, (remoteRes) => {
        if (remoteRes.statusCode === 301 || remoteRes.statusCode === 302) {
          const redirectUrl = remoteRes.headers.location;
          if (redirectUrl) {
            return this.streamRemoteUrl(redirectUrl, fileName, res).then(resolve).catch(reject);
          }
        }
        if ((remoteRes.statusCode || 400) >= 400) {
          return res.redirect(urlStr);
        }
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Length': remoteRes.headers['content-length'] || '',
          'Content-Disposition': `attachment; filename="${fileName}"`,
        });
        remoteRes.pipe(res);
        remoteRes.on('end', () => resolve());
        remoteRes.on('error', (err) => reject(err));
      }).on('error', () => {
        // Fallback: direct redirect
        res.redirect(urlStr);
        resolve();
      });
    });
  }

  /**
   * Secure File Streaming to client
   */
  static async streamFile(projectId: string, res: Response): Promise<void> {
    const project = await Project.findById(projectId);
    if (!project || !project.zipFile || project.zipFile.trim() === '') {
      throw new Error('Source code file (.ZIP) is currently unavailable for this project');
    }

    const zipFile = project.zipFile.trim();
    const fileName = `${project.slug || 'project'}-source-code.zip`;

    // If zipFile is a remote URL (e.g., Cloudinary, S3, CDN)
    if (zipFile.startsWith('http://') || zipFile.startsWith('https://')) {
      return this.streamRemoteUrl(zipFile, fileName, res);
    }

    // Resolve local filesystem path
    const candidatePaths = [
      path.resolve(process.cwd(), zipFile),
      path.resolve(process.cwd(), zipFile.replace(/^\//, '')),
      path.resolve(process.cwd(), 'server', zipFile.replace(/^\//, '')),
      path.resolve(process.cwd(), 'uploads', zipFile.replace(/^\/?uploads\/?/, '')),
      path.resolve(process.cwd(), 'uploads', 'projects', 'zips', path.basename(zipFile)),
      path.resolve(process.cwd(), 'uploads', 'projects', path.basename(zipFile)),
      path.join(__dirname, '../../../', zipFile.replace(/^\//, '')),
      path.join(__dirname, '../../uploads/projects/zips', path.basename(zipFile)),
    ];

    let foundPath: string | null = null;
    for (const p of candidatePaths) {
      if (fs.existsSync(p) && fs.statSync(p).isFile()) {
        foundPath = p;
        break;
      }
    }

    if (!foundPath) {
      throw new Error(`Project ZIP file "${path.basename(zipFile)}" does not exist on server filesystem`);
    }

    const stat = fs.statSync(foundPath);

    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Length': stat.size,
      'Content-Disposition': `attachment; filename="${fileName}"`,
    });

    const readStream = fs.createReadStream(foundPath);
    readStream.pipe(res);
  }

  /**
   * Get student download history
   */
  static async getStudentDownloadHistory(studentId: Types.ObjectId): Promise<any[]> {
    return await Download.find({ studentId })
      .populate('projectId', 'title thumbnail version')
      .populate('licenseId', 'licenseKey')
      .sort({ createdAt: -1 });
  }

  /**
   * Get all download records (Admin only)
   */
  static async getAllDownloadsAdmin(): Promise<any[]> {
    return await Download.find()
      .populate('studentId', 'fullName email')
      .populate('projectId', 'title version')
      .populate('licenseId', 'licenseKey')
      .sort({ createdAt: -1 });
  }
}
