// import app from "./app";
// import config from "./config";
// import connectDB from "./config/database";

// const startServer = async (): Promise<void> => {
//   try {
//     // Connect MongoDB
//     await connectDB();

//     // Start Server
//     app.listen(config.port, () => {
//       console.log("==================================");
//       console.log("🚀 CodeCraft API Started");
//       console.log(`🌍 Environment : ${config.env}`);
//       console.log(`📡 Port        : ${config.port}`);
//       console.log(`🔗 URL         : http://localhost:${config.port}`);
//       console.log("==================================");
//     });
//   } catch (error) {
//     console.error("❌ Server Startup Failed");
//     console.error(error);
//     process.exit(1);
//   }
// };

// startServer();
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import config from "./config";
import routes from "./routes";
import connectDB from "./config/database";

import createAdmin from "./utils/createAdmin";

import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import cookieParser from "cookie-parser";
import { getHealthStatus } from "./controllers/health.controller";
import http from "http";
import path from "path";
import { SocketService } from "./services/socket.service";

const app = express();

// Serve uploaded assets
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

const normalizeOrigin = (url: string) => url.trim().replace(/\/+$/, "");

const envOrigins = [
  ...(process.env.CLIENT_URL || "").split(","),
  ...(process.env.CORS_ORIGINS || "").split(","),
]
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
    ...envOrigins,
  ])
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);

      const normalizedOrigin = normalizeOrigin(origin);

      if (
        config.env === "development" ||
        allowedOrigins.includes(normalizedOrigin) ||
        normalizedOrigin.startsWith("http://localhost:") ||
        normalizedOrigin.startsWith("http://127.0.0.1:")
      ) {
        return callback(null, true);
      }

      return callback(new Error("CORS Not Allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Requested-With",
    ],
  })
);

app.use(helmet());

app.use(compression());
app.use(cookieParser());

app.use(
  morgan(config.env === 'development' ? "dev" : "combined")
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ── Rate Limiters ─────────────────────────────────────────────────────────────
//
// Strategy:
//  • publicLimiter   — Applied to unauthenticated browse routes (projects, categories, etc.)
//                      300 requests per 15 min — generous enough for normal browsing.
//  • paymentLimiter  — Applied only to /payment/* routes.
//                      100 requests per 15 min — prevents payment replay attacks.
//  • Auth routes     — Managed in auth.routes.ts with their own tight limiters.
//  • All other authenticated routes (cart, wishlist, orders, downloads) — NO global cap.
//
// The old "100 req/15min on everything" limiter caused 429s during normal usage.

const rateLimitHandler = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,                  // 300 requests per window — covers heavy browsing
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting entirely in development
    if (config.env === 'development') return true;
    return false;
  },
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
    });
  },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many payment requests. Please try again later.',
    });
  },
});

// Health check — no rate limiting
app.get("/health", getHealthStatus);

// Payment routes — dedicated limiter (applied before the router)
app.use("/api/v1/payment", paymentLimiter);

// Public browse routes — relaxed limiter
app.use("/api/v1/projects", rateLimitHandler);
app.use("/api/v1/categories", rateLimitHandler);

// All remaining API routes — no global limiter (auth routes manage themselves)
app.use("/api/v1", routes);

app.use(notFound);

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    await createAdmin();
    const httpServer = http.createServer(app);
    SocketService.init(httpServer);

    let currentPort = Number(config.port) || 5000;

    const listenOnPort = (port: number) => {
      httpServer.listen(port, () => {
        console.log("==================================");
        console.log("🚀 CodeCraft API Started with Socket.IO");
        console.log(`🌍 Environment : ${config.env}`);
        console.log(`📡 Port        : ${port}`);
        console.log(
          `🔗 URL         : http://localhost:${port}`
        );
        console.log("==================================");
      });
    };

    httpServer.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`⚠️ Port ${currentPort} is in use. Retrying on port ${currentPort + 1}...`);
        currentPort += 1;
        setTimeout(() => {
          listenOnPort(currentPort);
        }, 1000);
      } else {
        console.error('❌ Server startup error:', err);
        process.exit(1);
      }
    });

    listenOnPort(currentPort);
  } catch (error) {
    console.error('❌ Database connection or server initialization error:', error);
    process.exit(1);
  }
};

startServer();

export default app;