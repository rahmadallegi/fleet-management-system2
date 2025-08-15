import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User, IUser } from '../models/index.js'; // Assuming IUser is the User interface

dotenv.config();

const createTestUser = async (): Promise<void> => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const existingUser: IUser | null = await User.findOne({ email: 'test@example.com' }).exec();

    if (existingUser) {
      console.log('Test user already exists');
      process.exit(0);
    }

    const user = new User({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: 'password',
      role: 'admin',
      isActive: true,
    });

    await user.save();
    console.log('Test user created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error creating test user:', error);
    process.exit(1);
  }
};

createTestUser();
