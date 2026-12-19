import { Request, Response } from 'express';
import { Project } from '../../models/project.model';
import { NotificationService } from '../../services/notification.service';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    let query: any = {};
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }
    if (req.query.status) {
      query.status = req.query.status;
    }

    const projects = await Project.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Project.countDocuments(query);

    return res.json({
      success: true,
      projects,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

import { uploadBuffer } from '../../utils/cloudinary';

export const createProject = async (req: Request, res: Response) => {
  try {
    const adminUser = (req as any).user;
    if (!adminUser) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in as admin.' });
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    // Handle single thumbnail upload
    if (files && files['thumbnail'] && files['thumbnail'][0]) {
      req.body.thumbnail = await uploadBuffer(files['thumbnail'][0].buffer, files['thumbnail'][0].originalname, 'projects/thumbnails');
    }

    // Handle multiple images (gallery)
    if (files && files['images'] && files['images'].length > 0) {
      const uploadPromises = files['images'].map((file) =>
        uploadBuffer(file.buffer, file.originalname, 'projects/gallery')
      );
      req.body.images = await Promise.all(uploadPromises);
    }

    // Handle zip file upload
    if (files && files['zipFile'] && files['zipFile'][0]) {
      req.body.zipFile = await uploadBuffer(files['zipFile'][0].buffer, files['zipFile'][0].originalname, 'projects/zips');
    }

    // Parse array fields that come as JSON strings from FormData
    if (typeof req.body.technologies === 'string') {
      try { req.body.technologies = JSON.parse(req.body.technologies); } catch { req.body.technologies = []; }
    }
    if (typeof req.body.features === 'string') {
      try { req.body.features = JSON.parse(req.body.features); } catch { req.body.features = []; }
    }
    if (typeof req.body.requirements === 'string') {
      try { req.body.requirements = JSON.parse(req.body.requirements); } catch { req.body.requirements = []; }
    }

    // Convert numeric string fields from FormData to actual numbers
    if (req.body.price !== undefined) req.body.price = Number(req.body.price);
    if (req.body.discountPrice !== undefined && req.body.discountPrice !== '') {
      req.body.discountPrice = Number(req.body.discountPrice);
    } else {
      delete req.body.discountPrice; // Let schema default to null
    }

    // Convert boolean string fields from FormData to actual booleans
    if (typeof req.body.featured === 'string') {
      req.body.featured = req.body.featured === 'true';
    }

    // Generate URL-safe slug from title if not provided
    if (!req.body.slug && req.body.title) {
      req.body.slug = req.body.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }

    // Always use the authenticated admin's real MongoDB _id
    req.body.createdBy = adminUser._id;

    const project = await Project.create(req.body);

    if (project.status === 'Published') {
      try {
        await NotificationService.createNotification({
          userId: adminUser._id,
          title: 'Project Published',
          message: `Project '${project.title}' has been successfully published.`,
          type: 'Success',
          priority: 'Medium',
          icon: 'folder-open',
          actionUrl: `/admin/projects`,
        });
      } catch (e) {
        console.error('Failed to trigger publish notification:', e);
      }
    }

    return res.status(201).json({ success: true, project, message: 'Project created successfully' });
  } catch (error: any) {
    // Return Mongoose validation error details for better frontend feedback
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e: any) => e.message).join('. ');
      return res.status(400).json({ success: false, message: `Validation failed: ${messages}` });
    }
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(409).json({ success: false, message: `A project with this ${field} already exists. Please use a unique title.` });
    }
    console.error('[createProject] Error:', error);
    return res.status(400).json({ success: false, message: error.message || 'Failed to create project.' });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const adminUser = (req as any).user;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    // Handle single thumbnail upload
    if (files && files['thumbnail'] && files['thumbnail'][0]) {
      req.body.thumbnail = await uploadBuffer(files['thumbnail'][0].buffer, files['thumbnail'][0].originalname, 'projects/thumbnails');
    }

    // Handle multiple images (gallery)
    if (files && files['images'] && files['images'].length > 0) {
      const uploadPromises = files['images'].map((file) =>
        uploadBuffer(file.buffer, file.originalname, 'projects/gallery')
      );
      req.body.images = await Promise.all(uploadPromises);
    }

    // Handle zip file upload
    if (files && files['zipFile'] && files['zipFile'][0]) {
      req.body.zipFile = await uploadBuffer(files['zipFile'][0].buffer, files['zipFile'][0].originalname, 'projects/zips');
    }

    // Parse array fields from FormData JSON strings
    if (typeof req.body.technologies === 'string') {
      try { req.body.technologies = JSON.parse(req.body.technologies); } catch { req.body.technologies = []; }
    }
    if (typeof req.body.features === 'string') {
      try { req.body.features = JSON.parse(req.body.features); } catch { req.body.features = []; }
    }
    if (typeof req.body.requirements === 'string') {
      try { req.body.requirements = JSON.parse(req.body.requirements); } catch { req.body.requirements = []; }
    }

    // Convert numeric string fields from FormData
    if (req.body.price !== undefined) req.body.price = Number(req.body.price);
    if (req.body.discountPrice !== undefined && req.body.discountPrice !== '') {
      req.body.discountPrice = Number(req.body.discountPrice);
    } else if (req.body.discountPrice === '') {
      req.body.discountPrice = null;
    }

    // Convert boolean string fields from FormData
    if (typeof req.body.featured === 'string') {
      req.body.featured = req.body.featured === 'true';
    }

    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.status === 'Published') {
      try {
        await NotificationService.createNotification({
          userId: adminUser?._id,
          title: 'Project Updated',
          message: `Project '${project.title}' has been updated.`,
          type: 'Success',
          priority: 'Medium',
          icon: 'folder-open',
          actionUrl: `/admin/projects`,
        });
      } catch (e) {
        console.error('Failed to trigger update notification:', e);
      }
    }

    return res.json({ success: true, project, message: 'Project updated successfully' });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e: any) => e.message).join('. ');
      return res.status(400).json({ success: false, message: `Validation failed: ${messages}` });
    }
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(409).json({ success: false, message: `A project with this ${field} already exists.` });
    }
    console.error('[updateProject] Error:', error);
    return res.status(400).json({ success: false, message: error.message || 'Failed to update project.' });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    return res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const bulkAction = async (req: Request, res: Response) => {
  try {
    const { action, ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No project IDs provided' });
    }

    if (action === 'delete') {
      await Project.deleteMany({ _id: { $in: ids } });
    } else if (action === 'publish') {
      const projectsToPublish = await Project.find({ _id: { $in: ids } });
      await Project.updateMany({ _id: { $in: ids } }, { status: 'Published' });
      for (const proj of projectsToPublish) {
        try {
          await NotificationService.createNotification({
            userId: (req as any).user?._id || '65afbe85334fc4be9ecb1be7',
            title: 'Project Published',
            message: `Project '${proj.title}' has been successfully published.`,
            type: 'Success',
            priority: 'Medium',
            icon: 'folder-open',
            actionUrl: `/admin/projects`,
          });
        } catch (e) {
          console.error('Failed to trigger publish notification:', e);
        }
      }
    } else if (action === 'draft') {
      await Project.updateMany({ _id: { $in: ids } }, { status: 'Draft' });
    } else if (action === 'archive') {
      await Project.updateMany({ _id: { $in: ids } }, { status: 'Draft' });
    } else if (action === 'feature') {
      await Project.updateMany({ _id: { $in: ids } }, { featured: true });
    } else if (action === 'duplicate') {
      const projectsToDuplicate = await Project.find({ _id: { $in: ids } });
      const duplicates = projectsToDuplicate.map(p => {
        const pObj: any = p.toObject();
        delete pObj._id;
        delete pObj.createdAt;
        delete pObj.updatedAt;
        pObj.title = `${pObj.title} (Copy)`;
        pObj.slug = `${pObj.slug}-copy-${Date.now()}`;
        pObj.status = 'Draft';
        return pObj;
      });
      await Project.insertMany(duplicates);
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    return res.json({ success: true, message: `Bulk ${action} successful` });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
