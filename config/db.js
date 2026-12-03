import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    const uriName = isProduction ? 'MONGO_URI_PRO' : 'MONGO_URI_DEV';
    const uri = process.env[uriName]?.trim();

    console.log('NODE_ENV:', process.env.NODE_ENV);
    console.log(`${uriName} exists:`, Boolean(uri));

    if (!uri) {
      throw new Error(`${uriName} is missing. NODE_ENV: ${process.env.NODE_ENV}`);
    }

    await mongoose.connect(uri);

    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;