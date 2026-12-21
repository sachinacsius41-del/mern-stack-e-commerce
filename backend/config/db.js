
import mongoose from 'mongoose';
import dns from 'node:dns';

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  try {
    // Fix Node.js SRV DNS resolution on this Windows network.
    dns.setServers(['8.8.8.8', '8.8.4.4']);

    const connection = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log(`MongoDB connected: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);

    return connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

export default connectDB;
