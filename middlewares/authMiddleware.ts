import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
  userId: string;
  role: string;
}

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET!;

  if (!secret) {
    console.error("JWT_SECRET is not defined in environment variables");
    return res
      .status(500)
      .json({ success: false, message: "Server configuration error" });
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;

    // ✅ assign both _id and id
    req.user = {
      _id: decoded.userId,
      id: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    console.error("Token verification error:", error);
    return res
      .status(401)
      .json({ success: false, message: "Unauthorized: Invalid token" });
  }
};

export default authMiddleware;
