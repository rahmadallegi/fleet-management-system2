import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/fleet_management', {
      // useNewUrlParser and useUnifiedTopology are true by default in mongoose 6+
    });

    console.log("✅ MongoDB connected successfully");
  } catch (error: any) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1); // stop app if connection fails
  }
};

export default connectDB;
