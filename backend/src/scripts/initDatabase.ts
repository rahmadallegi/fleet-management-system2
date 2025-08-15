import mongoose from 'mongoose';
import seedDatabase from './seedDatabase.js'; // Import the seedDatabase function
import dotenv from 'dotenv';

dotenv.config();

const initDatabase = async (): Promise<void> => {
  try {
    console.log('🔌 Connecting to MongoDB...');

    const mongoURI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/fleet-management';

    await mongoose.connect(mongoURI);

    console.log('✅ Connected to MongoDB successfully!');
    console.log(`📍 Database: ${mongoURI}`);

    console.log('\n🌱 Seeding database with initial data...');
    await seedDatabase(); // Call the seedDatabase function

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Your database is now ready');
    console.log('2. Restart your backend server');
    console.log('3. Your frontend will now connect to real data');

  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('❌ Database initialization failed:', error.message);

      if (error.message.includes('ECONNREFUSED')) {
        console.log('\n🔧 MongoDB Connection Issue:');
        console.log('1. Make sure MongoDB is installed');
        console.log('2. Start MongoDB service: net start MongoDB');
        console.log('3. Or install MongoDB from: https://www.mongodb.com/try/download/community');
      }
    } else {
      console.error('❌ Unexpected error:', error);
    }
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

initDatabase();