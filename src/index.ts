import express, { type Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { connectDb } from './config/db.ts';
import authRoutes from './routes/auth.routes.ts';
import movieRoutes from './routes/movie.routes.ts';
import reviewRoutes from './routes/review.routes.ts';
import watchlistRoutes from './routes/watchlist.routes.ts';

const app: Express = express();

// 0. CORS para permitir peticiones con cookies desde Angular
app.use(
  cors({
    origin: 'http://localhost:4200',
    credentials: true
  })
);

// 1. Middlewares para leer formularios y JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Middleware para cookies
app.use(cookieParser());

// 3. Middleware para sesiones (con atributos httpOnly y sameSite explícitos)
app.use(session({
  secret: process.env.SESSION_SECRET ?? 'cinetrack-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// 4. Rutas de la API
app.use('/api', authRoutes);
app.use('/api', movieRoutes);
app.use('/api', reviewRoutes);
app.use('/api', watchlistRoutes);

// 5. Servir archivos estáticos desde la carpeta public (HTML, CSS, JS)
app.use(express.static('public'));

// 6. Conectar a MongoDB y arrancar el servidor
await connectDb();
app.listen(3000, () => {
  console.log('Servidor CineTrack escuchando en http://localhost:3000');
});