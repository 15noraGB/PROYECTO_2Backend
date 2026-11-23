import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { UserModel } from '../models/user.model.ts';
import { requireAuth } from '../middlewares/auth.middleware.ts';

const router = Router();

// 1. Registro
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ username, email, password: hash });
    res.status(201).json({ id: user.id, username: user.username });
  } catch {
    res.status(400).json({ error: 'El usuario o el correo ya existen' });
  }
});

// 2. Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    const user = await UserModel.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    (req.session as any).username = user.username;
    (req.session as any).userId = user.id;

    // Forzamos guardar la sesión antes de responder para evitar carreras al redirigir
    req.session.save(() => {
      res.json({ loggedIn: true, username: user.username });
    });
  } catch {
    res.status(500).json({ error: 'Error interno al iniciar sesión' });
  }
});

// 3. Perfil protegido
router.get('/me', requireAuth, (req: Request, res: Response) => {
  res.json({
    username: (req.session as any).username,
    userId: (req.session as any).userId
  });
});

// 4. Logout
router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ loggedOut: true });
  });
});

export default router;