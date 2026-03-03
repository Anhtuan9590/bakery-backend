import { Request, Response, NextFunction } from "express"

interface AuthRequest extends Request {
  role?: string
}

export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.role !== "ADMIN") {
    return res.status(403).json({ error: "Forbidden - Admin only" })
  }

  next()
}