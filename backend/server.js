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
const port = process.env.PORT || 4000; // Use Render's port or fallback

// Middleware
app.use(express.json());

// ✅ Proper CORS setup
app.use(
  cors({
    origin: [
      "https://frontendeatagain.onrender.com", // your frontend
      "http://localhost:3000", // optional: for local testing
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true, // allow cookies/auth headers if needed
  })
);

// Database connection
connectDB(); // Uses MONGO_URI from .env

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

// Handle 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server error", error: err.message });
});

// Server start
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});

