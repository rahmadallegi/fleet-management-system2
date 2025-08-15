// scripts/createAdminUser.ts
import mongoose, { Document, Model, Schema } from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI: string = process.env.MONGO_URI || 'mongodb://localhost:27017/fleetdb';

interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  role: string;
  department: string;
  employeeId: string;
  isActive: boolean;
}

const userData: Omit<IUser, '_id'> = {
  firstName: 'Rahma',
  lastName: 'Dallegi',
  email: 'rahmadallegi26@gmail.com',
  password: 'admin123', // Change this after first login
  phone: '',
  role: 'admin',
  department: '',
  employeeId: '',
  isActive: true,
};

const userSchema: Schema<IUser> = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: false },
    role: { type: String, required: true },
    department: { type: String, required: false },
    employeeId: { type: String, required: false },
    isActive: { type: Boolean, required: true },
  },
  { collection: 'users' }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

async function main(): Promise<void> {
  try {
    await mongoose.connect(MONGO_URI);
    let user = await User.findOne({ email: userData.email }).exec();

    if (user) {
      user.role = 'admin';
      user.isActive = true;
      await user.save();
      console.log('User updated to admin:', user.email);
    } else {
      user = new User(userData);
      await user.save();
      console.log('Admin user created:', user.email);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

main();
