import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../lib/supabase';

// Extend Express Request to carry authenticated user
declare global {
  namespace Express {
    interface Request {
      user: { id: string; email?: string };
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({
      error: { message: 'Missing authorization header', code: 'UNAUTHORIZED', status: 401 },
    });
    return;
  }

  const token = authHeader.slice(7);
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    res.status(401).json({
      error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED', status: 401 },
    });
    return;
  }

  req.user = { id: data.user.id, email: data.user.email };
  next();
}
