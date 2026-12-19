import { Router } from 'express';
import { AdminStudentController } from '../../controllers/admin/student.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminStudentController.getAllStudents);
router.get('/:id', AdminStudentController.getStudentProfile);
router.patch('/:id/block', AdminStudentController.blockStudent);
router.patch('/:id/unblock', AdminStudentController.unblockStudent);
router.delete('/:id', AdminStudentController.deleteStudent);

export default router;
