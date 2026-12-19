import dotenv from "dotenv";
import path from "path";

// Always load from the monorepo root .env
// Use override:true so any stale process.env values are always replaced by .env
dotenv.config({
  path: path.resolve(process.cwd(), "../.env"),
  override: true,
});

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("FATAL: MONGODB_URI is not defined in .env");
}

const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  jwtSecret: process.env.JWT_SECRET || "",
  corsOrigin: process.env.CLIENT_URL || "http://localhost:5173",
};

// Diagnostic log — shows which .env was loaded and what URI was resolved
// console.log("=================================");
// console.log(`✅ Loaded ENV File   : ${path.resolve(process.cwd(), "../.env")}`);
// console.log(`✅ Loaded Mongo URI  : ${config.mongoUri}`);
// const dbName = config.mongoUri.split("/").pop()?.split("?")[0];
// console.log(`✅ Loaded DB Name    : ${dbName}`);
// console.log("=================================");

export default config;