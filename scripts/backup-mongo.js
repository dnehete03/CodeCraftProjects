/**
 * Automated MongoDB Backup Exporter
 * Exports JSON snapshots of all critical collections to backups/
 */
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft_projects';
const BACKUP_DIR = path.join(__dirname, '../backups', new Date().toISOString().split('T')[0]);

async function runBackup() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  console.log(`[Backup] Starting MongoDB backup to ${BACKUP_DIR}...`);
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db();
    const collections = await db.listCollections().toArray();

    for (const col of collections) {
      const name = col.name;
      const data = await db.collection(name).find({}).toArray();
      const filePath = path.join(BACKUP_DIR, `${name}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      console.log(`[Backup] Exported ${data.length} records from ${name}`);
    }

    console.log('[Backup] Backup completed successfully!');
  } catch (err) {
    console.error('[Backup] Backup failed:', err.message);
  } finally {
    await client.close();
  }
}

runBackup();
