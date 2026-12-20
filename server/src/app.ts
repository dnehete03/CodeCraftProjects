import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import path from "path";
import fs from "fs";
import { Project } from "./models/project.model";
import { Category } from "./models/category.model";

import apiRoutes from "./routes";

const app = express();

const swaggerDocument = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "./docs/swagger.json"), "utf8")
);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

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
        ...envOrigins,
    ])
);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(normalizeOrigin(origin))) {
                return callback(null, true);
            }

            return callback(new Error("CORS Not Allowed"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],
    })
);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(cookieParser());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "🚀 CodeCraft Projects API Running",
    });
});

// Dynamic Robots.txt
app.get("/robots.txt", (_req, res) => {
    res.type("text/plain");
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nSitemap: ${_req.protocol}://${_req.get('host')}/sitemap.xml`);
});

// Dynamic Sitemap.xml
app.get("/sitemap.xml", async (_req, res) => {
    try {
        const baseUrl = process.env.CLIENT_URL || "http://localhost:5173";
        const projects = await Project.find({ status: "Published" }).select("slug updatedAt").lean();
        const categories = await Category.find({}).select("slug updatedAt").lean();

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
        xml += `  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>\n`;
        xml += `  <url><loc>${baseUrl}/projects</loc><priority>0.9</priority></url>\n`;

        categories.forEach((cat) => {
            xml += `  <url><loc>${baseUrl}/projects?category=${cat.slug}</loc><priority>0.8</priority></url>\n`;
        });

        projects.forEach((proj) => {
            const lastMod = proj.updatedAt ? new Date(proj.updatedAt).toISOString() : new Date().toISOString();
            xml += `  <url><loc>${baseUrl}/projects/${proj.slug}</loc><lastmod>${lastMod}</lastmod><priority>0.7</priority></url>\n`;
        });

        xml += `</urlset>`;

        res.header("Content-Type", "application/xml");
        res.status(200).send(xml);
    } catch (err) {
        res.status(500).send("Error generating sitemap");
    }
});

app.use("/api/v1", apiRoutes);

export default app;