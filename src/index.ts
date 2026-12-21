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
const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  app.set('trust proxy', 1);
}

const allowedOrigins = [
  'http://localhost:4200',
  process.env.FRONTEND_URL
].filter(Boolean) as string[];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(session({
  secret: process.env.SESSION_SECRET ?? 'cinetrack-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000 
  }
}));

app.use('/api', authRoutes);
app.use('/api', movieRoutes);
app.use('/api', reviewRoutes);
app.use('/api', watchlistRoutes);

app.use(express.static('public'));

const PORT = Number(process.env.PORT) || 3000;
await connectDb();
app.listen(PORT, () => {
  console.log(`Servidor CineTrack escuchando en puerto ${PORT}`);
});