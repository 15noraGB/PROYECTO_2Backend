import { Schema, model } from 'mongoose';

export interface IMovie {
  title: string;
  year: number;
  genre: string;
  director: string;
  synopsis?: string;
}

const movieSchema = new Schema<IMovie>({
  title: { type: String, required: true },
  year: { type: Number, required: true },
  genre: { type: String, required: true },
  director: { type: String, required: true },
  synopsis: { type: String }
});

export const MovieModel = model<IMovie>('Movie', movieSchema);