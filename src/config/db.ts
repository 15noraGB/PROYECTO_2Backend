import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/app';

export async function connectDb(): Promise<void> {
  try {
    await mongoose.connect(uri);
    console.log(`MongoDB conectado correctamente a: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error);
    process.exit(1);
  }
}