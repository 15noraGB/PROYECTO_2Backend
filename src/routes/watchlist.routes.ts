import { Router, type Request, type Response } from 'express';
import { WatchlistModel } from '../models/watchlist.model.ts';
import { requireAuth } from '../middlewares/auth.middleware.ts';

const router = Router();

// 1. Obtener la lista personal del usuario conectado (con los datos de cada película)
router.get('/watchlist', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = String((req.session as any).userId);
    const list = await WatchlistModel.find({ user: userId })
      .populate('movie')
      .sort({ updatedAt: -1 });
    res.json(list);
  } catch {
    res.status(500).json({ error: 'Error al obtener tu lista de seguimiento' });
  }
});

// 2. Añadir una película a la lista o actualizar su estado ('pending' | 'watched')
router.post('/watchlist', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = String((req.session as any).userId);
    const { movieId, status } = req.body;

    if (!movieId) {
      return res.status(400).json({ error: 'Falta el ID de la película' });
    }

    const item = await WatchlistModel.findOneAndUpdate(
      { user: userId, movie: String(movieId) },
      { status: status === 'watched' ? 'watched' : 'pending', updatedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    ).populate('movie');

    res.status(201).json(item);
  } catch {
    res.status(400).json({ error: 'Error al actualizar la lista' });
  }
});

// 3. Quitar una película de la lista personal
router.delete('/watchlist/:movieId', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = String((req.session as any).userId);
    const movieId = String(req.params.movieId);

    const deleted = await WatchlistModel.findOneAndDelete({ user: userId, movie: movieId });
    if (!deleted) {
      return res.status(404).json({ error: 'La película no estaba en tu lista' });
    }

    res.json({ deleted: true });
  } catch {
    res.status(400).json({ error: 'Error al eliminar de la lista' });
  }
});

export default router;