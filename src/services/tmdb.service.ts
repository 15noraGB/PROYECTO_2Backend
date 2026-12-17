const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

// Mapa de IDs de género de TMDB a español
const GENRE_MAP: Record<number, string> = {
  28: 'Acción',
  12: 'Aventura',
  16: 'Animación',
  35: 'Comedia',
  80: 'Crimen',
  99: 'Documental',
  18: 'Drama',
  10751: 'Familia',
  14: 'Fantasía',
  36: 'Historia',
  27: 'Terror',
  10402: 'Música',
  9648: 'Misterio',
  10749: 'Romance',
  878: 'Ciencia Ficción',
  53: 'Thriller',
  10752: 'Bélica',
  37: 'Western'
};

export interface TmdbMoviePreview {
  tmdbId: number;
  title: string;
  year: number;
  genre: string;
  synopsis: string;
  posterUrl: string;
}

function getApiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error('Falta TMDB_API_KEY en atlas-credentials.env');
  }
  return key;
}

export async function searchTmdbMovies(query: string): Promise<TmdbMoviePreview[]> {
  const apiKey = getApiKey();
  const url = `${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=es-ES&include_adult=false`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error al consultar TMDB (${response.status})`);
  }

  const data = (await response.json()) as { results?: any[] };
  const results = data.results || [];

  return results.slice(0, 12).map((m: any) => ({
    tmdbId: m.id,
    title: m.title,
    year: m.release_date ? Number(m.release_date.slice(0, 4)) : new Date().getFullYear(),
    genre: m.genre_ids?.length ? (GENRE_MAP[m.genre_ids[0]] || 'Drama') : 'Drama',
    synopsis: m.overview || '',
    posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : ''
  }));
}

export async function getTmdbMovieDetails(tmdbId: number) {
  const apiKey = getApiKey();
  const url = `${TMDB_BASE_URL}/movie/${tmdbId}?api_key=${apiKey}&language=es-ES&append_to_response=credits`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se encontró la película en TMDB (${response.status})`);
  }

  const m = (await response.json()) as any;
  const directorObj = m.credits?.crew?.find((c: any) => c.job === 'Director');

  return {
    title: m.title,
    year: m.release_date ? Number(m.release_date.slice(0, 4)) : new Date().getFullYear(),
    genre: m.genres?.length ? m.genres[0].name : 'Drama',
    director: directorObj?.name || 'Desconocido',
    synopsis: m.overview || '',
    posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : ''
  };
}