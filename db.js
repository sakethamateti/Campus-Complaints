import mongoose from 'mongoose';

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('CRITICAL ERROR: MONGO_URI is not defined in the environment variables!');
    return false;
  }

  try {
    // Disable command buffering so queries fail fast if connection drops/is lost
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Fail fast (5 seconds timeout instead of 30s)
    });
    console.log(`MongoDB Connected successfully to host: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`CRITICAL ERROR: MongoDB connection failed: ${error.message}`);
    return false;
  }
};
