import { Schema, model, Types } from 'mongoose';

export interface IReview {
  user: Types.ObjectId;
  movie: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  rating: { type: Number, required: true, min: 1, max: 10 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const ReviewModel = model<IReview>('Review', reviewSchema);