import mongoose from 'mongoose';
import { config } from './index.js';

export async function connectDB() {
  try {
    await mongoose.connect(config.mongoUri, {
      connectTimeoutMS: 10000
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message || err);
    throw err;
  }
}
