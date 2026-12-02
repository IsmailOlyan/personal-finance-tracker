import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const uri =
      process.env.NODE_ENV === 'production'
        ? process.env.MONGO_URI_PRO
        : process.env.MONGO_URI_DEV;

    if (!uri) {
      throw new Error(
        `MongoDB URI is missing. NODE_ENV: ${process.env.NODE_ENV}`
      );
    }
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('MONGO_URI_PRO exists:', !!process.env.MONGO_URI_PRO);
console.log('MONGO_URI_DEV exists:', !!process.env.MONGO_URI_DEV);
    await mongoose.connect(uri);

    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;