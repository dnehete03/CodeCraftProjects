import { WebsiteBanner } from '../../models/websiteBanner.model';
import { Testimonial } from '../../models/testimonial.model';
import { Faq } from '../../models/faq.model';
import { Contact } from '../../models/contact.model';
import { Social } from '../../models/social.model';
import { WebsiteSetting } from '../../models/websiteSetting.model';
import { Project } from '../../models/project.model';
import { uploadBuffer } from '../../utils/cloudinary';

export class WebsiteService {
  // ================= BANNER MANAGEMENT =================
  static async createBanner(data: any, file?: any) {
    let imageUrl = '';
    if (file) {
      imageUrl = await uploadBuffer(file.buffer, file.originalname, 'banners');
    }
    const banner = new WebsiteBanner({ ...data, image: imageUrl });
    return await banner.save();
  }

  static async getBanners() {
    return await WebsiteBanner.find().sort({ displayOrder: 1, createdAt: -1 });
  }

  static async getBannerById(id: string) {
    return await WebsiteBanner.findById(id);
  }

  static async updateBanner(id: string, data: any, file?: any) {
    const update = { ...data };
    if (file) {
      update.image = await uploadBuffer(file.buffer, file.originalname, 'banners');
    }
    return await WebsiteBanner.findByIdAndUpdate(id, update, { new: true });
  }

  static async deleteBanner(id: string) {
    return await WebsiteBanner.findByIdAndDelete(id);
  }

  static async toggleBannerStatus(id: string, status: 'active' | 'inactive') {
    return await WebsiteBanner.findByIdAndUpdate(id, { status }, { new: true });
  }

  // ================= FEATURED PROJECTS =================
  static async getFeaturedProjects() {
    return await Project.find({ featured: true })
      .populate('category', 'name')
      .sort({ featuredOrder: 1, createdAt: -1 });
  }

  static async addFeaturedProject(projectId: string) {
    return await Project.findByIdAndUpdate(projectId, { featured: true }, { new: true });
  }

  static async removeFeaturedProject(projectId: string) {
    return await Project.findByIdAndUpdate(projectId, { featured: false }, { new: true });
  }

  static async updateFeaturedOrder(orderPairs: Array<{ projectId: string; order: number }>) {
    const promises = orderPairs.map((pair) =>
      Project.findByIdAndUpdate(pair.projectId, { featuredOrder: pair.order }, { new: true })
    );
    return await Promise.all(promises);
  }

  // ================= TESTIMONIAL MANAGEMENT =================
  static async createTestimonial(data: any, file?: any) {
    let avatarUrl = '';
    if (file) {
      avatarUrl = await uploadBuffer(file.buffer, file.originalname, 'testimonials');
    }
    const testimonial = new Testimonial({ ...data, avatar: avatarUrl });
    return await testimonial.save();
  }

  static async getTestimonials() {
    return await Testimonial.find().sort({ createdAt: -1 });
  }

  static async updateTestimonial(id: string, data: any, file?: any) {
    const update = { ...data };
    if (file) {
      update.avatar = await uploadBuffer(file.buffer, file.originalname, 'testimonials');
    }
    return await Testimonial.findByIdAndUpdate(id, update, { new: true });
  }

  static async deleteTestimonial(id: string) {
    return await Testimonial.findByIdAndDelete(id);
  }

  static async toggleTestimonialStatus(id: string, status: 'active' | 'inactive') {
    return await Testimonial.findByIdAndUpdate(id, { status }, { new: true });
  }

  // ================= FAQ MANAGEMENT =================
  static async createFaq(data: any) {
    const faq = new Faq(data);
    return await faq.save();
  }

  static async getFaqs() {
    return await Faq.find().sort({ displayOrder: 1, createdAt: -1 });
  }

  static async updateFaq(id: string, data: any) {
    return await Faq.findByIdAndUpdate(id, data, { new: true });
  }

  static async deleteFaq(id: string) {
    return await Faq.findByIdAndDelete(id);
  }

  static async toggleFaqStatus(id: string, status: 'active' | 'inactive') {
    return await Faq.findByIdAndUpdate(id, { status }, { new: true });
  }

  // ================= CONTACT DETAILS =================
  static async getContact() {
    let contact = await Contact.findOne();
    if (!contact) {
      contact = new Contact({
        companyName: 'CodeCraft Projects',
        email: 'info@codecraftprojects.com',
        phone: '+91 98765 43210',
        address: '123 Tech Park, Silicon Valley, India',
        mapLink: 'https://maps.google.com',
      });
      await contact.save();
    }
    return contact;
  }

  static async updateContact(data: any) {
    let contact = await Contact.findOne();
    if (!contact) {
      contact = new Contact(data);
      return await contact.save();
    }
    return await Contact.findByIdAndUpdate(contact._id, data, { new: true });
  }

  // ================= SOCIAL LINKS =================
  static async getSocialLinks() {
    return await Social.find().sort({ platform: 1 });
  }

  static async createSocialLink(data: any) {
    const social = new Social(data);
    return await social.save();
  }

  static async updateSocialLink(id: string, data: any) {
    return await Social.findByIdAndUpdate(id, data, { new: true });
  }

  static async deleteSocialLink(id: string) {
    return await Social.findByIdAndDelete(id);
  }

  // ================= WEBSITE SETTINGS =================
  static async getSettings() {
    let settings = await WebsiteSetting.findOne();
    if (!settings) {
      settings = new WebsiteSetting({
        websiteName: 'CodeCraft Projects',
        logo: '',
        favicon: '',
        primaryColor: '#4f46e5',
        secondaryColor: '#06b6d4',
        footerText: '© 2026 CodeCraft Projects. All rights reserved.',
        maintenanceMode: false,
      });
      await settings.save();
    }
    return settings;
  }

  static async updateSettings(data: any, files?: { logo?: any; favicon?: any }) {
    let settings = await WebsiteSetting.findOne();
    if (!settings) {
      settings = new WebsiteSetting({
        websiteName: 'CodeCraft Projects',
        logo: '',
        favicon: '',
        primaryColor: '#4f46e5',
        secondaryColor: '#06b6d4',
        footerText: '© 2026 CodeCraft Projects. All rights reserved.',
        maintenanceMode: false,
      });
      await settings.save();
    }

    const update = { ...data };
    if (files?.logo) {
      update.logo = await uploadBuffer(files.logo.buffer, files.logo.originalname, 'settings');
    }
    if (files?.favicon) {
      update.favicon = await uploadBuffer(files.favicon.buffer, files.favicon.originalname, 'settings');
    }

    return await WebsiteSetting.findByIdAndUpdate(settings._id, update, { new: true });
  }
}
