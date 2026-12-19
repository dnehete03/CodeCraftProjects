import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Configure Cloudinary if env vars are present
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/** MIME types / extensions that need resource_type: 'raw' on Cloudinary */
const RAW_EXTENSIONS = new Set(['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.pdf', '.doc', '.docx', '.xls', '.xlsx']);

function getResourceType(originalName: string): 'image' | 'video' | 'raw' {
  const ext = path.extname(originalName).toLowerCase();
  if (RAW_EXTENSIONS.has(ext)) return 'raw';
  return 'image'; // default — Cloudinary auto-detects videos within image type too
}

/**
 * Upload a buffer to Cloudinary under the given folder.
 * Automatically uses resource_type:'raw' for ZIP/archive files.
 * If Cloudinary configuration is missing, store the file locally under ./uploads/<folder>/
 */
export const uploadBuffer = async (buffer: Buffer, originalName: string, folder: string): Promise<string> => {
  const fileExt = path.extname(originalName) || '';
  const fileName = `${uuidv4()}${fileExt}`;
  const cloudFolder = folder.replace(/^\//, ''); // ensure no leading slash
  const resourceType = getResourceType(originalName);

  // If Cloudinary is configured, upload there
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: cloudFolder,
          public_id: fileName,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result?.secure_url ?? '');
        }
      );
      uploadStream.end(buffer);
    });
  }

  // Local fallback: ensure upload directory exists
  const uploadDir = path.resolve(process.cwd(), 'uploads', cloudFolder);
  await fs.promises.mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, fileName);
  await fs.promises.writeFile(filePath, buffer);
  // Return a relative path that can be served statically
  return `/uploads/${cloudFolder}/${fileName}`;
};
