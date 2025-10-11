import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRouter.js";
import orderRouter from "./routes/orderRoute.js";
import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";

// Handle ES module paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// App config
const app = express();
const port = process.env.PORT || 4000; // ✅ use env port for Render

// Middleware
app.use(express.json());
app.use(cors());

// Database connection
connectDB(); // ✅ will now use your MONGO_URI from .env

// API routes
app.use("/api/food", foodRouter);
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

// Serve uploaded images
app.use("/images", express.static(path.join(__dirname, "uploads")));

// Base route
app.get("/", (req, res) => {
  res.send("✅ API working successfully");
});

// Server start
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
