declare namespace Express {
  interface Request {
    user?: {
      _id: string; // for Mongoose
      id: string; // legacy/frontend compatibility
      role: string;
      [key: string]: any;
    };
  }
}
