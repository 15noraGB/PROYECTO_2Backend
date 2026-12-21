import { Schema, model, Types } from 'mongoose';

export interface IWatchlistItem {
  user: Types.ObjectId;
  movie: Types.ObjectId;
  status: 'pending' | 'watched';
  updatedAt: Date;
}

const watchlistSchema = new Schema<IWatchlistItem>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  status: { type: String, enum: ['pending', 'watched'], default: 'pending' },
  updatedAt: { type: Date, default: Date.now }
});

watchlistSchema.index({ user: 1, movie: 1 }, { unique: true });

export const WatchlistModel = model<IWatchlistItem>('Watchlist', watchlistSchema);