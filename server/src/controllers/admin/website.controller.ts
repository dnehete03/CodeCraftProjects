import { Request, Response } from 'express';
import { WebsiteService } from '../../services/admin/website.service';

export class AdminWebsiteController {
  // ================= BANNERS =================
  static async createBanner(req: Request, res: Response) {
    try {
      const banner = await WebsiteService.createBanner(req.body, req.file);
      return res.status(201).json({ success: true, data: banner });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getBanners(req: Request, res: Response) {
    try {
      const banners = await WebsiteService.getBanners();
      return res.json({ success: true, data: banners });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getBanner(req: Request, res: Response) {
    try {
      const banner = await WebsiteService.getBannerById(req.params.id as string);
      if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
      return res.json({ success: true, data: banner });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateBanner(req: Request, res: Response) {
    try {
      const banner = await WebsiteService.updateBanner(req.params.id as string, req.body, req.file);
      return res.json({ success: true, data: banner });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteBanner(req: Request, res: Response) {
    try {
      await WebsiteService.deleteBanner(req.params.id as string);
      return res.json({ success: true, message: 'Banner deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleBannerStatus(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const banner = await WebsiteService.toggleBannerStatus(req.params.id as string, status);
      return res.json({ success: true, data: banner });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= FEATURED PROJECTS =================
  static async getFeaturedProjects(req: Request, res: Response) {
    try {
      const projects = await WebsiteService.getFeaturedProjects();
      return res.json({ success: true, data: projects });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async addFeaturedProject(req: Request, res: Response) {
    try {
      const project = await WebsiteService.addFeaturedProject(req.params.projectId as string);
      return res.json({ success: true, data: project });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async removeFeaturedProject(req: Request, res: Response) {
    try {
      const project = await WebsiteService.removeFeaturedProject(req.params.projectId as string);
      return res.json({ success: true, data: project });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateFeaturedOrder(req: Request, res: Response) {
    try {
      const { orderPairs } = req.body; // Array of { projectId, order }
      const projects = await WebsiteService.updateFeaturedOrder(orderPairs);
      return res.json({ success: true, data: projects });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= TESTIMONIALS =================
  static async createTestimonial(req: Request, res: Response) {
    try {
      const testimonial = await WebsiteService.createTestimonial(req.body, req.file);
      return res.status(201).json({ success: true, data: testimonial });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getTestimonials(req: Request, res: Response) {
    try {
      const testimonials = await WebsiteService.getTestimonials();
      return res.json({ success: true, data: testimonials });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateTestimonial(req: Request, res: Response) {
    try {
      const testimonial = await WebsiteService.updateTestimonial(req.params.id as string, req.body, req.file);
      return res.json({ success: true, data: testimonial });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteTestimonial(req: Request, res: Response) {
    try {
      await WebsiteService.deleteTestimonial(req.params.id as string);
      return res.json({ success: true, message: 'Testimonial deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleTestimonialStatus(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const testimonial = await WebsiteService.toggleTestimonialStatus(req.params.id as string, status);
      return res.json({ success: true, data: testimonial });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= FAQS =================
  static async createFaq(req: Request, res: Response) {
    try {
      const faq = await WebsiteService.createFaq(req.body);
      return res.status(201).json({ success: true, data: faq });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getFaqs(req: Request, res: Response) {
    try {
      const faqs = await WebsiteService.getFaqs();
      return res.json({ success: true, data: faqs });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateFaq(req: Request, res: Response) {
    try {
      const faq = await WebsiteService.updateFaq(req.params.id as string, req.body);
      return res.json({ success: true, data: faq });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteFaq(req: Request, res: Response) {
    try {
      await WebsiteService.deleteFaq(req.params.id as string);
      return res.json({ success: true, message: 'FAQ deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleFaqStatus(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const faq = await WebsiteService.toggleFaqStatus(req.params.id as string, status);
      return res.json({ success: true, data: faq });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= CONTACT INFORMATION =================
  static async getContact(req: Request, res: Response) {
    try {
      const contact = await WebsiteService.getContact();
      return res.json({ success: true, data: contact });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateContact(req: Request, res: Response) {
    try {
      const contact = await WebsiteService.updateContact(req.body);
      return res.json({ success: true, data: contact });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= SOCIAL LINKS =================
  static async getSocialLinks(req: Request, res: Response) {
    try {
      const links = await WebsiteService.getSocialLinks();
      return res.json({ success: true, data: links });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async createSocialLink(req: Request, res: Response) {
    try {
      const link = await WebsiteService.createSocialLink(req.body);
      return res.status(201).json({ success: true, data: link });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateSocialLink(req: Request, res: Response) {
    try {
      const link = await WebsiteService.updateSocialLink(req.params.id as string, req.body);
      return res.json({ success: true, data: link });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteSocialLink(req: Request, res: Response) {
    try {
      await WebsiteService.deleteSocialLink(req.params.id as string);
      return res.json({ success: true, message: 'Social link deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // ================= WEBSITE SETTINGS =================
  static async getSettings(req: Request, res: Response) {
    try {
      const settings = await WebsiteService.getSettings();
      return res.json({ success: true, data: settings });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateSettings(req: Request, res: Response) {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const logo = files?.logo ? files.logo[0] : undefined;
      const favicon = files?.favicon ? files.favicon[0] : undefined;

      const settings = await WebsiteService.updateSettings(req.body, { logo, favicon });
      return res.json({ success: true, data: settings });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
