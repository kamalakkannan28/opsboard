import mongoose from 'mongoose';

export default async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is not set (see .env.example)');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}
