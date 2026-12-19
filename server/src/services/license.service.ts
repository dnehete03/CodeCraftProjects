import crypto from 'crypto';
import { Types } from 'mongoose';
import { License, ILicense } from '../models/License.model';
import { Order } from '../models/Order.model';
import { Project } from '../models/project.model';
import { Notification } from '../models/Notification.model';

export class LicenseService {
  /**
   * Generates a unique license key: CC-PRJ-YYYY-[8 random characters]
   */
  private static generateUniqueKey(): string {
    const currentYear = new Date().getFullYear();
    const randomHex = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 10);
    return `CC-PRJ-${currentYear}-${randomHex}`;
  }

  /**
   * Create a new license key for a project purchase
   */
  static async createLicense(
    studentId: Types.ObjectId,
    orderId: Types.ObjectId,
    projectId: Types.ObjectId
  ): Promise<ILicense> {
    const key = this.generateUniqueKey();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // 1-year validation period

    const license = await License.create({
      licenseKey: key,
      studentId,
      orderId,
      projectId,
      issueDate: new Date(),
      expiryDate,
      licenseStatus: 'Active',
      activationCount: 0,
      maxActivations: 5,
    });

    // Create a student notification
    const project = await Project.findById(projectId);
    await Notification.create({
      student: studentId,
      title: 'License Key Issued',
      message: `License key for "${project?.title || 'Project'}" has been generated. Key: ${key}`,
    });

    return license;
  }

  /**
   * Verify license validity
   */
  static async verifyLicense(licenseKey: string): Promise<ILicense> {
    const license = await License.findOne({ licenseKey: licenseKey.toUpperCase() });
    if (!license) {
      throw new Error('License key does not exist');
    }

    if (license.licenseStatus === 'Blocked') {
      throw new Error('This license key has been blocked due to suspicious activity');
    }
    if (license.licenseStatus === 'Revoked') {
      throw new Error('This license key has been revoked');
    }
    if (license.licenseStatus === 'Expired' || new Date() > license.expiryDate) {
      if (license.licenseStatus !== 'Expired') {
        license.licenseStatus = 'Expired';
        await license.save();
      }
      throw new Error('This license key has expired');
    }

    return license;
  }

  /**
   * Get all licenses for a student
   */
  static async getStudentLicenses(studentId: Types.ObjectId): Promise<ILicense[]> {
    return await License.find({ studentId }).populate('projectId', 'title thumbnail version');
  }

  /**
   * Get all licenses (Admin only)
   */
  static async getAllLicensesAdmin(search = '', status = ''): Promise<ILicense[]> {
    const query: any = {};
    if (status) {
      query.licenseStatus = status;
    }
    if (search) {
      query.licenseKey = new RegExp(search, 'i');
    }
    return await License.find(query)
      .populate('studentId', 'fullName email')
      .populate('projectId', 'title price')
      .sort({ createdAt: -1 });
  }

  /**
   * Update license status (Admin action)
   */
  static async updateLicenseStatus(
    licenseId: string,
    status: 'Active' | 'Blocked' | 'Revoked'
  ): Promise<ILicense> {
    const license = await License.findById(licenseId);
    if (!license) throw new Error('License not found');

    license.licenseStatus = status;
    await license.save();

    // Notify student
    await Notification.create({
      student: license.studentId,
      title: `License Status Updated`,
      message: `Your license key status has been updated to "${status}".`,
    });

    return license;
  }
}
