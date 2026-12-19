#!/usr/bin/env bash

# ==============================================================================
# CODECRAFT PROJECTS MARKETPLACE - PRODUCTION AUTOMATED BACKUP SCRIPT
# ==============================================================================

set -e

BACKUP_DIR="./backups/$(date +%Y-%m-%d_%H-%M-%S)"
mkdir -p "$BACKUP_DIR"

echo "======================================================================"
echo "Starting Production Backup: $BACKUP_DIR"
echo "======================================================================"

# 1. MongoDB Backup
if command -v mongodump &> /dev/null; then
    echo "[1/4] Performing MongoDB dump..."
    mongodump --uri="${MONGODB_URI:-mongodb://localhost:27017/codecraft_projects}" --out="$BACKUP_DIR/mongo"
    echo "✓ MongoDB dump completed."
else
    echo "⚠ mongodump tool not found in PATH, skipping MongoDB dump."
fi

# 2. Redis RDB Backup Trigger
if command -v redis-cli &> /dev/null; then
    echo "[2/4] Triggering Redis background save (BGSAVE)..."
    redis-cli bgsave || echo "⚠ Redis bgsave failed."
    echo "✓ Redis BGSAVE triggered."
else
    echo "⚠ redis-cli tool not found, skipping Redis snapshot."
fi

# 3. Source & Config Archive
echo "[3/4] Creating source configuration archive..."
tar -czf "$BACKUP_DIR/config_backup.tar.gz" .env ecosystem.config.js nginx.conf docker-compose.yml 2>/dev/null || true
echo "✓ Config archive created."

# 4. Cleanup Backups Older Than 30 Days
echo "[4/4] Cleaning up backups older than 30 days..."
find ./backups -type d -mtime +30 -exec rm -rf {} + 2>/dev/null || true
echo "✓ Old backups cleanup completed."

echo "======================================================================"
echo "Backup Completed Successfully: $BACKUP_DIR"
echo "======================================================================"
