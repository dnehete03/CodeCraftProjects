require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codecraft';

async function migrateStatuses() {
  try {
    await mongoose.connect(mongoURI);
    const db = mongoose.connection.db;
    
    console.log('Migrating published -> Published');
    const pubResult = await db.collection('projects').updateMany(
      { status: 'published' },
      { $set: { status: 'Published' } }
    );
    console.log(`Updated ${pubResult.modifiedCount} published projects.`);

    console.log('Migrating draft -> Draft');
    const draftResult = await db.collection('projects').updateMany(
      { status: 'draft' },
      { $set: { status: 'Draft' } }
    );
    console.log(`Updated ${draftResult.modifiedCount} draft projects.`);

    console.log('Migration complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrateStatuses();
