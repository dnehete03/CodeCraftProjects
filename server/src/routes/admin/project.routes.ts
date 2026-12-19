import { Router, Request, Response, NextFunction } from 'express';
import { 
  getProjects, 
  createProject, 
  updateProject, 
  deleteProject, 
  bulkAction
} from '../../controllers/admin/project.controller';

import { upload } from '../../utils/multer';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// Apply admin authentication + authorization to ALL project management routes
router.use(protectAdmin);

// Fields configuration for project uploads
const projectUpload = upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 10 },
  { name: 'zipFile', maxCount: 1 }
]);

/**
 * Inline multer error handler.
 * Multer errors (file type / size violations) must be caught here and returned
 * as { success: false, message } — NOT passed to the global errorHandler which
 * returns { success: false, error } (different field name).
 */
const handleUpload = (req: Request, res: Response, next: NextFunction) => {
  projectUpload(req, res, (err: any) => {
    if (err) {
      // MulterError (e.g. LIMIT_FILE_SIZE) or custom fileFilter Error
      const message = err.message || 'File upload failed. Please check file type and size.';
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

router.get('/', getProjects);
router.post('/', handleUpload, createProject);
router.put('/:id', handleUpload, updateProject);
router.delete('/:id', deleteProject);
router.post('/bulk', bulkAction);

export default router;
