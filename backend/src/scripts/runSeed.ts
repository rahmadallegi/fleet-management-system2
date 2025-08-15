import mongoose from 'mongoose';
import seedDatabase from './seedDatabase.js';
import '../config/database.js';

const runSeed = async (): Promise<void> => {
  try {
    console.log('🔌 Connecting to database...');

    if (mongoose.connection.readyState !== 1) {
      const mongoURI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/fleet-management';
      await mongoose.connect(mongoURI);
    }

    console.log('✅ Database connected');

    await seedDatabase();

    console.log('🎉 Seeding completed successfully!');
    process.exit(0);

  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('❌ Error running seed:', error.message);
    } else {
      console.error('❌ Unknown error running seed:', error);
    }
    process.exit(1);
  }
};

runSeed();
