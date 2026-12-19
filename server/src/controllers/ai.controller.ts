import { Request, Response } from 'express';
import { AIService } from '../services/ai/ai.service';

export class AIController {
  /**
   * Generate Project Description
   * POST /api/v1/ai/project/description
   */
  static async generateDescription(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, rawDetails, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateDescription(adminId, {
        title: title.trim(),
        technologies,
        rawDetails,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate project description',
      });
    }
  }

  /**
   * Generate Project Summary
   * POST /api/v1/ai/project/summary
   */
  static async generateSummary(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, description, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateSummary(adminId, {
        title: title.trim(),
        description,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate project summary',
      });
    }
  }

  /**
   * Generate README.md
   * POST /api/v1/ai/project/readme
   */
  static async generateReadme(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, description, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateReadme(adminId, {
        title: title.trim(),
        technologies,
        description,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate README',
      });
    }
  }

  /**
   * Generate SEO Metadata
   * POST /api/v1/ai/project/seo
   */
  static async generateSeo(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, shortDescription, category, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateSeo(adminId, {
        title: title.trim(),
        shortDescription,
        category,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate SEO metadata',
      });
    }
  }

  /**
   * Generate Smart Tags
   * POST /api/v1/ai/project/tags
   */
  static async generateTags(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, category, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateTags(adminId, {
        title: title.trim(),
        technologies,
        category,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate tags',
      });
    }
  }

  /**
   * Detect Category & Difficulty
   * POST /api/v1/ai/project/category
   */
  static async generateCategory(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, description, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateCategory(adminId, {
        title: title.trim(),
        technologies,
        description,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to detect category',
      });
    }
  }

  /**
   * Detect Tech Stack
   * POST /api/v1/ai/project/techstack
   */
  static async generateTechStack(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, rawInput, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateTechStack(adminId, {
        title: title.trim(),
        rawInput,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to detect tech stack',
      });
    }
  }

  /**
   * Generate Features & Requirements
   * POST /api/v1/ai/project/features
   */
  static async generateFeatures(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, rawDetails, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateFeatures(adminId, {
        title: title.trim(),
        technologies,
        rawDetails,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate features',
      });
    }
  }

  /**
   * Generate Documentation & Architecture
   * POST /api/v1/ai/project/documentation
   */
  static async generateDocumentation(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateDocumentation(adminId, {
        title: title.trim(),
        technologies,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate documentation',
      });
    }
  }

  /**
   * All-in-One Complete Project Intelligence Generator
   * POST /api/v1/ai/project/complete
   */
  static async generateComplete(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const { title, technologies, category, details, projectId } = req.body;

      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Project title is required' });
      }

      const result = await AIService.generateCompletePackage(adminId, {
        title: title.trim(),
        technologies,
        category,
        details,
        projectId,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        provider: result.provider,
        cached: result.cached,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate complete project intelligence',
      });
    }
  }

  /**
   * Get Admin AI Prompt History Logs
   * GET /api/v1/ai/history
   */
  static async getHistory(req: Request, res: Response) {
    try {
      const adminId = req.user?._id?.toString() || '';
      const limit = req.query.limit ? Number(req.query.limit) : 20;

      const history = await AIService.getHistory(adminId, limit);

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch AI prompt history',
      });
    }
  }
}
