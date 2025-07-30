// backend/src/scripts/addUser.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/config.js';
import User from '../models/User.js';

const users = [
  {
    firstName: 'Normal',
    lastName: 'User',
    email: 'normal@fleet.com',
    password: 'normal123',
    role: 'user',
    isActive: true
  }
];

async function addUsers() {
  await mongoose.connect(config.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email });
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

addUsers().catch(console.error);
