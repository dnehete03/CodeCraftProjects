import dotenv from "dotenv";
dotenv.config();

import app from "./src/app";
import connectDB from "./src/config/database";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error(error);
    }
};

startServer();