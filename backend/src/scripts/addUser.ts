// backend/src/scripts/addUser.ts
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/config.js';
import User, { IUser } from '../models/User.js'; // Assuming IUser is the User interface

interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
}

const users: UserData[] = [
  {
    firstName: 'Normal',
    lastName: 'User',
    email: 'normal@fleet.com',
    password: 'normal123',
    role: 'user',
    isActive: true,
  },
];

async function addUsers(): Promise<void> {
  await mongoose.connect(config.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  } as mongoose.ConnectOptions);

  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email }).exec();
    if (existing) {
      console.log(`User already exists: ${userData.email}`);
      continue;
    }
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = new User({ ...userData, password: hashedPassword });
    await user.save();
    console.log(`User created: ${user.email}`);
  }

  await mongoose.disconnect();
}

addUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
