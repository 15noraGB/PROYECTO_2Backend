import { Router, type Request, type Response } from 'express';
import { MovieModel } from '../models/movie.model.ts';
import { requireAuth } from '../middlewares/auth.middleware.ts';
import { searchTmdbMovies, getTmdbMovieDetails } from '../services/tmdb.service.ts';

const router = Router();

// 1. Listar películas (con filtro opcional por género o búsqueda por título)
// Ejemplo: GET /api/movies?genre=Ciencia%20Ficción&search=Inception

// Buscar películas en TMDB
router.get('/movies/tmdb/search', async (req, res) => {
  try {
    const query = String(req.query.q ?? '').trim();
    if (!query) {
      return res.json([]);
    }
    const results = await searchTmdbMovies(query);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error al buscar en TMDB' });
  }
});

// Importar una película de TMDB a MongoDB Atlas
router.post('/movies/tmdb/import', async (req, res) => {
  try {
    const { tmdbId } = req.body;
    if (!tmdbId) {
      return res.status(400).json({ error: 'Falta el tmdbId de la película' });
    }

    const details = await getTmdbMovieDetails(Number(tmdbId));

    // Evitar duplicados si ya se importó antes
    const existing = await MovieModel.findOne({ title: details.title, year: details.year });
    if (existing) {
      return res.json(existing);
    }

    const created = await MovieModel.create(details);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error al importar la película desde TMDB' });
  }
});

router.get('/movies', async (req: Request, res: Response) => {
  try {
    const filter: Record<string, any> = {};

    if (req.query.genre) {
      filter.genre = String(req.query.genre);
    }
    if (req.query.search) {
      filter.title = { $regex: String(req.query.search), $options: 'i' };
    }

    const movies = await MovieModel.find(filter);
    res.json(movies);
  } catch {
    res.status(500).json({ error: 'Error al obtener las películas' });
  }
});

// 2. Obtener el detalle de una película concreta por su ID
router.get('/movies/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const movie = await MovieModel.findById(id);

    if (!movie) {
      return res.status(404).json({ error: 'Película no encontrada' });
    }

    res.json(movie);
  } catch {
    res.status(400).json({ error: 'ID de película no válido' });
  }
});

// 3. Crear una nueva película (ruta protegida)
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

// 4. Editar una película existente (ruta protegida)
router.put('/movies/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const updated = await MovieModel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: 'Película no encontrada' });
    }

    res.json(updated);
  } catch {
    res.status(400).json({ error: 'Error al actualizar la película' });
  }
});

// 5. Eliminar una película (ruta protegida)
router.delete('/movies/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const deleted = await MovieModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Película no encontrada' });
    }

    res.json({ deleted: true });
  } catch {
    res.status(400).json({ error: 'Error al eliminar la película' });
  }
});

export default router;