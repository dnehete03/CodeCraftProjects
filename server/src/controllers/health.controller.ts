import { Request, Response } from "express";
import mongoose from "mongoose";

export const getHealthStatus = (req: Request, res: Response) => {
  const dbStateMap: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  const dbState = dbStateMap[mongoose.connection.readyState] || "unknown";
  const isHealthy = mongoose.connection.readyState === 1;

  const healthInfo = {
    success: true,
    status: isHealthy ? "UP" : "DEGRADED",
    message: "CodeCraft Projects API Health Check",
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(2)}s`,
    environment: process.env.NODE_ENV || "development",
    database: {
      status: dbState,
      name: mongoose.connection.name || "N/A",
      host: mongoose.connection.host || "N/A",
    },
  };

  return res.status(isHealthy ? 200 : 503).json(healthInfo);
};
