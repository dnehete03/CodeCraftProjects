# Backup & Disaster Recovery Guide

Complete operational guide for database backups, Redis snapshots, configuration archival, and disaster recovery procedures for CodeCraft Projects Marketplace.

---

## 1. Automated Backup Strategy

### Schedule Matrix

| Backup Type | Method | Frequency | Retention | Storage Location |
| :--- | :--- | :--- | :--- | :--- |
| **MongoDB Full Dump** | `mongodump` | Daily (02:00 UTC) | 30 Days | S3 Bucket / Cold Storage |
| **Redis Snapshot** | `redis-cli bgsave` | Every 6 Hours | 7 Days | Local `/backups/redis` |
| **Uploads / Assets** | Tar gzip / Sync | Daily | 30 Days | Cloud Storage Backup |
| **Configuration Archive** | `scripts/backup.sh` | On Deployment | 90 Days | Secure Secrets Vault |

---

## 2. Manual Backup Execution

Run the automated backup script from the project root:

```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

---

## 3. Disaster Recovery & Restore Guide

### Restoring MongoDB
To restore MongoDB data from a dump folder:

```bash
mongorestore --uri="mongodb+srv://admin:password@cluster.mongodb.net/codecraft_projects" --drop ./backups/2026-08-15_12-00-00/mongo/codecraft_projects
```

### Restoring Redis Cache
1. Stop Redis service:
   ```bash
   docker-compose stop redis
   ```
2. Copy `dump.rdb` into Redis data volume.
3. Restart Redis service:
   ```bash
   docker-compose start redis
   ```

---

## 4. Emergency Contacts & Runbook
In case of catastrophic failure:
1. Trigger Maintenance Mode via Business Settings API.
2. Spin up duplicate container stack on secondary host.
3. Update DNS record to point to secondary IP.
4. Execute `mongorestore` and verify system health via `/api/v1/system/health`.
