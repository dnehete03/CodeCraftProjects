import mongoose from "mongoose";
import config from "./index";

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(config.mongoUri);

    console.log("==================================");
    console.log("✅ MongoDB Connected Successfully");
    console.log(`🌍 Host     : ${conn.connection.host}`);
    console.log(`📂 Database : ${conn.connection.name}`);
    console.log("==================================");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error(error);
    process.exit(1);
  }
};

export default connectDB;