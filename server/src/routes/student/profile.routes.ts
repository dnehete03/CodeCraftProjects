// server/src/routes/student/profile.routes.ts
import { Router } from 'express';
import { ProfileController } from '../../controllers/student/profile.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';
import multer from 'multer';

import fs from 'fs';
import path from 'path';

// Multer storage in tmp/ directory with 5MB limit
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const tmpDir = path.resolve(process.cwd(), 'tmp');
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    cb(null, tmpDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `avatar_${Date.now()}_${Math.random().toString(36).substring(7)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.'));
    }
  },
});

// Middleware to handle both single and fields uploads safely
const uploadProfilePhotoMiddleware = (req: any, res: any, next: any) => {
  const handler = upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'avatar', maxCount: 1 },
  ]);

  handler(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size exceeds the 5 MB limit.' });
      }
      return res.status(400).json({ success: false, message: err.message });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

const router = Router();

// Protect all routes — Student only
router.use(protect);
router.use(authorize('Student'));

// Profile
router.get('/profile', ProfileController.getProfile);
router.put('/profile', ProfileController.updateProfile);

// Password
router.put('/change-password', ProfileController.changePassword);

// Avatar
router.post('/avatar', upload.single('avatar'), ProfileController.uploadAvatar);
router.delete('/avatar', ProfileController.deleteAvatar);

// Profile Photo (support both PUT and POST)
router.put('/profile/photo', uploadProfilePhotoMiddleware, ProfileController.uploadProfilePhoto);
router.post('/profile/photo', uploadProfilePhotoMiddleware, ProfileController.uploadProfilePhoto);
router.delete('/profile/photo', ProfileController.deleteProfilePhoto);

// Settings
router.put('/settings', ProfileController.updateSettings);

export default router;
