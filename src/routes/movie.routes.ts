import { Router, type Request, type Response } from 'express';
import { MovieModel } from '../models/movie.model.ts';
import { requireAuth } from '../middlewares/auth.middleware.ts';

const router = Router();

// Listar todas las películas de MongoDB
router.get('/movies', async (_req: Request, res: Response) => {
  try {
    const movies = await MovieModel.find();
    res.json(movies);
  } catch {
    res.status(500).json({ error: 'Error al obtener las películas' });
  }
});

// Guardar una nueva película en MongoDB (ruta protegida)
router.post('/movies', requireAuth, async (req: Request, res: Response) => {
  try {
    const { title, year, genre, director, synopsis } = req.body;

    if (!title || !year || !genre || !director) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const saved = await MovieModel.create({
      title,
      year,
      genre,
      director,
      synopsis
    });

    res.status(201).json(saved);
  } catch {
    res.status(500).json({ error: 'Error al guardar la película' });
  }
});

export default router;