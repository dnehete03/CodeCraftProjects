import mongoose from 'mongoose';
import config from '../config';
import { Project } from '../models/project.model';
import { KnowledgeBase } from '../models/knowledgeBase.model';
import { cacheService } from '../services/cache.service';

async function cleanKnowledgeBase() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  // 1. Get all published projects
  const publishedProjects = await Project.find({ status: 'Published' }).lean();
  const publishedIds = publishedProjects.map((p) => p._id.toString());
  console.log('Published Project IDs in MongoDB:', publishedIds);

  // 2. Remove all KnowledgeBase documents for projects that are not published
  const deleteResult = await KnowledgeBase.deleteMany({
    source: 'Project',
    sourceId: { $nin: publishedIds },
  });
  console.log('Deleted non-published KnowledgeBase docs:', deleteResult.deletedCount);

  // 3. Clear Chatbot Redis cache
  await cacheService.clearPattern('chatbot:*');
  console.log('Cleared chatbot cached keys.');

  await mongoose.disconnect();
  console.log('Done.');
}

cleanKnowledgeBase().catch(console.error);
