import mongoose, { Schema, model } from 'mongoose';
import { connectDb } from './config/db.ts';

// 1. Definimos la forma de una película (esquema de Mongoose)[cite: 31]
const movieSchema = new Schema({
  title: { type: String, required: true },
  year: { type: Number, required: true },
  genre: { type: String, required: true },
  director: { type: String, required: true }
});

// 2. Creamos el modelo (conectará con la colección 'movies' en MongoDB)[cite: 31]
const MovieModel = model('Movie', movieSchema);

async function runTest() {
  // Conectamos a Atlas[cite: 30]
  await connectDb();

  // Guardamos una película de prueba[cite: 32]
  const savedMovie = await MovieModel.create({
    title: 'Inception',
    year: 2010,
    genre: 'Ciencia Ficción',
    director: 'Christopher Nolan'
  });

  console.log('🎬 Película guardada en MongoDB:', savedMovie);

  // Cerramos la conexión para que termine el script
  await mongoose.disconnect();
}

runTest();