// import libs
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";

// import routes
import projectRoutes from "./routes/project.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import uploadRoutes from "./routes/upload.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

// // test log
// app.use((req, res, next) => {
//   console.log(`[${new Date().toISOString()}] Request Host: ${req.headers.host}`);
//   next();
// });

// configuration
app.set("trust proxy", 1); // trust ngrok/reverse proxy for secure cookies
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cookieParser());

// connect database
mongoose.set("strictQuery", false);
const connectDB = async () => {
  try {
    if (!process.env.MONGO_CONNECTION) {
      throw new Error("MONGO_CONNECTION environment variable is not set");
    }

    await mongoose.connect(process.env.MONGO_CONNECTION);

    console.log("✅ connect database successful");
  } catch (error) {
    console.error("❌ connect database failed:", error.message);
  }
};

// routes
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/upload", uploadRoutes);

// start server
app.listen(port, () => {
  connectDB();
  console.log(`Server is running on port ${port}`);
});
