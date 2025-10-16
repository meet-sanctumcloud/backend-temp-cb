// Load dotenv first
import dotenv from "dotenv";
dotenv.config();

// Now import everything else
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import path from "path";

import publicRoutes from "./routes/publicRoutes";
import protectedRoutes from "./routes/protectedRoutes";
import { connectDB } from "./config/db";
import authMiddleware from "./middlewares/authMiddleware";
import { ErrorRequestHandler } from "express";
import paymentRoutes from "./routes/paymentRoutes";

// -------------------- rest of your app --------------------
const uploadsPath = path.resolve(__dirname, "../Uploads");
console.log("Serving static files from:", uploadsPath);

const app = express();
connectDB();

// Logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`Request: ${req.method} ${req.url}`);
  next();
});

app.use(cors());
app.use(
  "/Uploads",
  express.static(uploadsPath, {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  })
);

app.use(express.json());

app.use("/api/auth", publicRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/protected/payment", paymentRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err?.message || "Unknown error",
  });
};

app.use(errorHandler);

export default app;
