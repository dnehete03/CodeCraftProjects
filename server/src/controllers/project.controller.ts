import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service';
import { projectQuerySchema } from '../validators/project.validator';
import { ZodError } from 'zod';

export class ProjectController {
  /**
   * Get all projects (supports searching, filtering, sorting, and pagination)
   */
  static async getProjects(req: Request, res: Response) {
    try {
      // Validate query inputs using Zod
      const queryData = projectQuerySchema.parse(req.query);
      const result = await ProjectService.getProjects(queryData);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Invalid query parameters',
          errors: error.issues,
        });
      }
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch projects',
      });
    }
  }

  /**
   * Get featured projects
   */
  static async getFeatured(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 4;
      const projects = await ProjectService.getFeaturedProjects(limit);
      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch featured projects',
      });
    }
  }

  /**
   * Get trending projects
   */
  static async getTrending(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 4;
      const projects = await ProjectService.getTrendingProjects(limit);
      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch trending projects',
      });
    }
  }

  /**
   * Get latest projects
   */
  static async getLatest(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 4;
      const projects = await ProjectService.getLatestProjects(limit);
      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch latest projects',
      });
    }
  }

  /**
   * Get project by slug
   */
  static async getBySlug(req: Request, res: Response) {
    try {
      const { slug } = req.params;
      const project = await ProjectService.getProjectBySlug(slug as string);
      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message || 'Project not found',
      });
    }
  }

  /**
   * Get related projects
   */
  static async getRelated(req: Request, res: Response) {
    try {
      const { slug } = req.params;
      const projects = await ProjectService.getRelatedProjects(slug as string);
      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch related projects',
      });
    }
  }

  /**
   * Get dynamic category counts aggregated from MongoDB
   */
  static async getCategoryCounts(_req: Request, res: Response) {
    try {
      const counts = await ProjectService.getCategoryCounts();
      res.status(200).json({
        success: true,
        data: counts,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch category counts',
      });
    }
  }

  /**
   * Get real homepage database stats
   */
  static async getHomepageStats(_req: Request, res: Response) {
    try {
      const stats = await ProjectService.getHomepageStats();
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch homepage statistics',
      });
    }
  }

  /**
   * Get single real featured project for Hero section
   */
  static async getHeroFeatured(_req: Request, res: Response) {
    try {
      const project = await ProjectService.getHeroFeaturedProject();
      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch hero featured project',
      });
    }
  }
}
