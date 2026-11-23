import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { UserModel } from '../models/user.model.ts';

const router = Router();

// 1. Ruta para registrar un nuevo usuario
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Ciframos la contraseña con bcrypt antes de guardarla en MongoDB[cite: 27, 28]
    const hash = await bcrypt.hash(password, 10);

    const user = await UserModel.create({
      username,
      email,
      password: hash
    });

    res.status(201).json({ id: user.id, username: user.username });
  } catch (error) {
    res.status(400).json({ error: 'El usuario o el correo ya existen' });
  }
});

// 2. Ruta para iniciar sesión
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // Buscamos al usuario en MongoDB[cite: 28]
    const user = await UserModel.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // Comparamos la contraseña introducida con el hash guardado[cite: 27, 28]
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // Guardamos el nombre de usuario en la sesión del servidor[cite: 28, 44]
    (req.session as any).username = user.username;
    (req.session as any).userId = user.id;

    res.json({ loggedIn: true, username: user.username });
  } catch (error) {
    res.status(500).json({ error: 'Error interno al iniciar sesión' });
  }
});

// 3. Ruta para cerrar sesión
router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ loggedOut: true });
  });
});

export default router;