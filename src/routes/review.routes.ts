import { Router, type Request, type Response } from 'express';
import { ReviewModel } from '../models/review.model.ts';
import { requireAuth } from '../middlewares/auth.middleware.ts';

const router = Router();

// Obtener todas las reseñas de una película concreta
router.get('/movies/:movieId/reviews', async (req: Request, res: Response) => {
  try {
    const movieId = String(req.params.movieId);
    const reviews = await ReviewModel.find({ movie: movieId })
      .populate('user', 'username')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch {
    res.status(500).json({ error: 'Error al obtener las reseñas' });
  }
});

// Publicar una reseña (ruta protegida: coge el userId directo de la sesión)
router.post('/movies/:movieId/reviews', requireAuth, async (req: Request, res: Response) => {
  try {
    const movieId = String(req.params.movieId);
    const { rating, comment } = req.body;
    const userId = (req.session as any).userId;

    if (!rating || !comment) {
      return res.status(400).json({ error: 'La puntuación y el comentario son obligatorios' });
    }

    const review = await ReviewModel.create({
      user: userId,
      movie: movieId,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch {
    res.status(500).json({ error: 'Error al guardar la reseña' });
  }
});

// Borrar una reseña propia (ruta protegida)
router.delete('/reviews/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const reviewId = String(req.params.id);
    const userId = (req.session as any).userId;
    const deleted = await ReviewModel.findOneAndDelete({ _id: reviewId, user: userId });

    if (!deleted) {
      return res.status(404).json({ error: 'Reseña no encontrada o no tienes permiso para borrarla' });
    }

    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Error al eliminar la reseña' });
  }
});

export default router;