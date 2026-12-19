/**
 * Database Index Application Script
 * Connects to MongoDB and ensures all performance-critical indexes are created.
 */
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

// Load env variables manually from monorepo root .env
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
        value = value.substring(1, value.length - 1);
      }
      if (value.length > 0 && value.charAt(0) === "'" && value.charAt(value.length - 1) === "'") {
        value = value.substring(1, value.length - 1);
      }
      process.env[key] = value.trim();
    }
  });
}

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codecraft_projects';

// Index definitions grouped by collection name
const INDEX_SPECS = {
  orders: [
    { key: { studentId: 1 }, name: 'idx_orders_studentId' },
    { key: { orderStatus: 1 }, name: 'idx_orders_orderStatus' },
    { key: { paymentStatus: 1 }, name: 'idx_orders_paymentStatus' },
    { key: { createdAt: -1 }, name: 'idx_orders_createdAt' }
  ],
  payments: [
    { key: { orderId: 1 }, name: 'idx_payments_orderId' },
    { key: { studentId: 1 }, name: 'idx_payments_studentId' },
    { key: { transactionId: 1 }, name: 'idx_payments_transactionId' }
  ],
  downloads: [
    { key: { studentId: 1 }, name: 'idx_downloads_studentId' },
    { key: { projectId: 1 }, name: 'idx_downloads_projectId' },
    { key: { studentId: 1, projectId: 1 }, name: 'idx_downloads_student_project' }
  ],
  licenses: [
    { key: { licenseKey: 1 }, name: 'idx_licenses_licenseKey', unique: true },
    { key: { studentId: 1 }, name: 'idx_licenses_studentId' },
    { key: { projectId: 1 }, name: 'idx_licenses_projectId' }
  ],
  wishlists: [
    { key: { studentId: 1 }, name: 'idx_wishlists_studentId' },
    { key: { projectId: 1 }, name: 'idx_wishlists_projectId' }
  ],
  carts: [
    { key: { studentId: 1 }, name: 'idx_carts_studentId' }
  ],
  notifications: [
    { key: { recipient: 1 }, name: 'idx_notifications_recipient' },
    { key: { isRead: 1 }, name: 'idx_notifications_isRead' },
    { key: { createdAt: -1 }, name: 'idx_notifications_createdAt' }
  ]
};

async function ensureIndexes() {
  console.log('[Indexing] Connecting to MongoDB...');
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db();
    console.log(`[Indexing] Connected to DB: ${db.databaseName}`);

    for (const [colName, indexes] of Object.entries(INDEX_SPECS)) {
      const collection = db.collection(colName);
      console.log(`\n[Indexing] Optimizing collection: ${colName}...`);

      for (const indexSpec of indexes) {
        const { key, name, unique } = indexSpec;
        const options = { name };
        if (unique) options.unique = true;

        try {
          const result = await collection.createIndex(key, options);
          console.log(`  ✓ Index ensured: ${result}`);
        } catch (err) {
          console.error(`  ✗ Failed to create index on ${colName} (${JSON.stringify(key)}):`, err.message);
        }
      }
    }

    console.log('\n[Indexing] Database optimization complete!');
  } catch (err) {
    console.error('[Indexing] Database indexing process failed:', err.message);
  } finally {
    await client.close();
    console.log('[Indexing] Connection closed.');
  }
}

ensureIndexes();
