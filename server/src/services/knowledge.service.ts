import { KnowledgeBase } from '../models/knowledgeBase.model';
import { Project } from '../models/project.model';
import { Faq } from '../models/faq.model';
import { VectorService } from './vector.service';

export class KnowledgeService {
  /**
   * Reindex all database content into KnowledgeBase collection & Vector DB
   */
  public static async reindexAll(): Promise<{ indexed: number; projects: number; faqs: number; policies: number }> {
    let indexedCount = 0;

    // 1. Projects Ingestion (Published Projects Only)
    const projects = await Project.find({ status: 'Published' }).lean();
    let projectCount = 0;
    for (const proj of projects) {
      const techList = (proj as any).technologies || [];
      const content = `Title: ${proj.title}\nCategory: ${(proj as any).category || 'General'}\nPrice: $${proj.price}\nTechnologies: ${Array.isArray(techList) ? techList.join(', ') : techList}\nDescription: ${proj.description}\nFeatures: ${Array.isArray(proj.features) ? proj.features.join('; ') : ''}`;
      
      const doc = await KnowledgeBase.findOneAndUpdate(
        { source: 'Project', sourceId: proj._id.toString() },
        {
          title: proj.title,
          content,
          source: 'Project',
          sourceId: proj._id.toString(),
          category: 'Projects',
          tags: Array.isArray(techList) ? techList : [],
          isIndexed: true,
        },
        { upsert: true, new: true }
      );

      await VectorService.indexDocument(doc._id.toString(), content, {
        title: proj.title,
        source: 'Project',
        category: 'Projects',
      });
      projectCount++;
      indexedCount++;
    }

    // 2. FAQs Ingestion
    const faqs = await Faq.find({}).lean();
    let faqCount = 0;
    for (const faq of faqs) {
      const content = `Question: ${faq.question}\nAnswer: ${faq.answer}\nCategory: ${faq.category || 'FAQ'}`;
      
      const doc = await KnowledgeBase.findOneAndUpdate(
        { source: 'FAQ', sourceId: faq._id.toString() },
        {
          title: faq.question,
          content,
          source: 'FAQ',
          sourceId: faq._id.toString(),
          category: faq.category || 'FAQ',
          isIndexed: true,
        },
        { upsert: true, new: true }
      );

      await VectorService.indexDocument(doc._id.toString(), content, {
        title: faq.question,
        source: 'FAQ',
        category: faq.category || 'FAQ',
      });
      faqCount++;
      indexedCount++;
    }

    // 3. Static Core Policies & Support Articles Ingestion
    const staticPolicies = [
      {
        title: 'CodeCraft Refund Policy',
        category: 'Policies',
        source: 'RefundPolicy',
        content: `CodeCraft Refund Policy:\n- 100% Refund guarantee within 14 days of purchase if technical defects occur or source code does not compile.\n- Refund requests can be submitted under Student Portal -> Refunds.\n- Approved refunds are credited to original payment method within 3-5 business days.`
      },
      {
        title: 'Download & License Guide',
        category: 'Support',
        source: 'Documentation',
        content: `CodeCraft Downloads & Licenses:\n- Download links available instantly after payment in Student Dashboard -> Downloads.\n- Each project purchase includes a standard developer license for commercial or personal use.\n- Re-distribution or reselling of source code zip packages is strictly prohibited.`
      },
      {
        title: 'CodeCraft Terms & Privacy Policy',
        category: 'Policies',
        source: 'Terms',
        content: `CodeCraft Terms & Privacy Policy:\n- User data is secured with JWT authentication and SSL encryption.\n- Payment details are processed securely via Stripe/PayPal integration.\n- We respect user privacy and do not sell personal data to third parties.`
      }
    ];

    let policyCount = 0;
    for (const pol of staticPolicies) {
      const doc = await KnowledgeBase.findOneAndUpdate(
        { source: pol.source, title: pol.title },
        {
          title: pol.title,
          content: pol.content,
          source: pol.source,
          category: pol.category,
          isIndexed: true,
        },
        { upsert: true, new: true }
      );

      await VectorService.indexDocument(doc._id.toString(), pol.content, {
        title: pol.title,
        source: pol.source,
        category: pol.category,
      });
      policyCount++;
      indexedCount++;
    }

    return { indexed: indexedCount, projects: projectCount, faqs: faqCount, policies: policyCount };
  }

  /**
   * Upload custom document (Admin manual upload)
   */
  public static async uploadDocument(title: string, content: string, category: string = 'Documentation'): Promise<any> {
    const doc = await KnowledgeBase.create({
      title,
      content,
      source: 'CustomDocument',
      category,
      isIndexed: true,
    });

    await VectorService.indexDocument(doc._id.toString(), content, {
      title,
      source: 'CustomDocument',
      category,
    });

    return doc;
  }
}
