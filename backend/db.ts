import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/fleet_management', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    } as mongoose.ConnectOptions);

    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    const err = error as Error;
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // stop app if connection fails
  }
};

export default connectDB;
