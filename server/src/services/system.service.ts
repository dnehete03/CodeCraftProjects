import os from 'os';
import mongoose from 'mongoose';
import axios from 'axios';

export class SystemService {
  static async getHealth() {
    const memoryTotal = os.totalmem();
    const memoryFree = os.freemem();
    const memoryUsed = memoryTotal - memoryFree;
    const memoryUsagePercent = Math.round((memoryUsed / memoryTotal) * 100);

    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    const uptimeSeconds = os.uptime();

    const mongoConnected = mongoose.connection.readyState === 1;
    const mongoStatus = mongoConnected
      ? 'Connected'
      : mongoose.connection.readyState === 2
      ? 'Connecting'
      : 'Disconnected';

    // Check Python AI Service Health
    let pythonStatus = 'Offline';
    let pythonLatencyMs = 0;
    try {
      const pyUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
      const start = Date.now();
      await axios.get(`${pyUrl}/`, { timeout: 3000 });
      pythonLatencyMs = Date.now() - start;
      pythonStatus = 'Healthy';
    } catch {
      pythonStatus = 'Unavailable';
    }

    const overallHealthy = mongoConnected;

    return {
      status: overallHealthy ? 'UP' : 'DEGRADED',
      timestamp: new Date().toISOString(),
      uptimeSeconds,
      uptimeFormatted: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor(
        (uptimeSeconds % 3600) / 60
      )}m`,
      nodeVersion: process.version,
      platform: `${os.type()} ${os.release()} (${os.arch()})`,
      cpu: {
        model: cpus[0]?.model || 'Generic CPU',
        cores: cpus.length,
        loadAverage: loadAvg,
      },
      memory: {
        totalMB: Math.round(memoryTotal / (1024 * 1024)),
        freeMB: Math.round(memoryFree / (1024 * 1024)),
        usedMB: Math.round(memoryUsed / (1024 * 1024)),
        usagePercent: memoryUsagePercent,
        heapUsedMB: Math.round(process.memoryUsage().heapUsed / (1024 * 1024)),
      },
      database: {
        mongoStatus,
        dbName: mongoose.connection.name || 'codecraft_projects',
        host: mongoose.connection.host || 'cluster',
      },
      redis: {
        status: process.env.REDIS_URL ? 'Connected' : 'Offline (In-Memory Fallback Active)',
      },
      pythonAI: {
        status: pythonStatus,
        latencyMs: pythonLatencyMs,
      },
    };
  }

  static async getReadiness(): Promise<{ isReady: boolean; details: any }> {
    const mongoReady = mongoose.connection.readyState === 1;
    return {
      isReady: mongoReady,
      details: {
        database: mongoReady ? 'Ready' : 'Not Ready',
        timestamp: new Date().toISOString(),
      },
    };
  }

  static getLiveness(): { status: string; timestamp: string } {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
    };
  }

  static async getSystemMetrics() {
    const status = await this.getHealth();
    return {
      timestamp: Date.now(),
      cpuLoad: status.cpu.loadAverage[0] || 0.15,
      memoryPercent: status.memory.usagePercent,
      heapMB: status.memory.heapUsedMB,
      uptime: status.uptimeSeconds,
      pythonStatus: status.pythonAI.status,
    };
  }

  static async getSystemStatus() {
    return this.getHealth();
  }
}
