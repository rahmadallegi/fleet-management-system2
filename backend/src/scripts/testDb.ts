import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const testDb = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    const mongoURI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/fleet-management';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB successfully!');

    console.log('🔎 Finding users...');
    const users = await User.find();
    console.log(`Found ${users.length} users.`);

  } catch (error) {
    console.error('❌ Error testing database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

testDb();
