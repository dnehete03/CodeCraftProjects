import { Request, Response } from 'express';
import { StudentService } from '../../services/admin/student.service';

export class AdminStudentController {
  static async getAllStudents(req: Request, res: Response) {
    try {
      const { page = '1', limit = '20', search = '', status } = req.query as any;
      const result = await StudentService.getStudents({
        page: Number(page),
        limit: Number(limit),
        search: String(search),
        status: status ? String(status) : undefined,
      });
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getStudentProfile(req: Request, res: Response) {
    try {
      const studentId = req.params.id as string;
      const student = await StudentService.getStudentById(studentId);
      if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
      return res.json({ success: true, data: student });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async blockStudent(req: Request, res: Response) {
    try {
      const studentId = req.params.id as string;
      const student = await StudentService.updateStatus(studentId, 'blocked');
      return res.json({ success: true, data: student });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async unblockStudent(req: Request, res: Response) {
    try {
      const studentId = req.params.id as string;
      const student = await StudentService.updateStatus(studentId, 'active');
      return res.json({ success: true, data: student });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteStudent(req: Request, res: Response) {
    try {
      const studentId = req.params.id as string;
      await StudentService.deleteStudent(studentId);
      return res.json({ success: true, message: 'Student deleted' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
