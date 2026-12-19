import multer from 'multer';

// Use memory storage for direct buffer handling (for Cloudinary or local fallback)
// IMPORTANT: file.size is NOT available in fileFilter when using memoryStorage —
//            it is only populated after the buffer is fully read.
//            Size enforcement is done by the `limits.fileSize` multer option below.
const storage = multer.memoryStorage();

// Size limits (bytes) — enforced by multer's limits option (not inside fileFilter)
const ZIP_MAX_SIZE = 200 * 1024 * 1024; // 200 MB per file maximum

// Accepted image MIME types
const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];

// Accepted ZIP/archive MIME types.
// Different browsers and OS report different MIME types for the same zip:
//   - Chrome/Linux: application/zip
//   - Windows: application/x-zip-compressed or application/octet-stream
//   - Firefox: application/zip or application/octet-stream
const ZIP_MIMES = [
  'application/zip',
  'application/x-zip',
  'application/x-zip-compressed',
  'application/octet-stream',
  'application/x-rar-compressed',
  'application/vnd.rar',
  'multipart/x-zip',
];

const fileFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.fieldname === 'thumbnail' || file.fieldname === 'images') {
    // Only check MIME type here — actual size limit is enforced by limits.fileSize
    if (IMAGE_MIMES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid image format. Accepted: JPEG, PNG, WebP, GIF. Received: ${file.mimetype}`));
    }
  } else if (file.fieldname === 'zipFile') {
    // Accept any ZIP-like MIME or octet-stream
    if (ZIP_MIMES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid archive format. Accepted: ZIP, RAR. Received: ${file.mimetype}`));
    }
  } else {
    cb(new Error(`Unexpected file field: "${file.fieldname}". Allowed: thumbnail, images, zipFile.`));
  }
};

export const upload = multer({ storage, fileFilter, limits: { fileSize: ZIP_MAX_SIZE } });
