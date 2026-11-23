import { type Request, type Response, type NextFunction } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!(req.session as any).username) {
    return res.status(401).json({ error: 'Debes iniciar sesión para acceder' });
  }
  next();
}