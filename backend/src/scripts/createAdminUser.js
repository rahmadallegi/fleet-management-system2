// scripts/createAdminUser.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fleetdb';

const userData = {
  firstName: 'Rahma',
  lastName: 'Dallegi',
  email: 'rahmadallegi26@gmail.com',
  password: 'admin123', // Change this after first login
  phone: '',
  role: 'admin',
  department: '',
  employeeId: '',
  isActive: true
};

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  phone: String,
  role: String,
  department: String,
  employeeId: String,
  isActive: Boolean
}, { collection: 'users' });

const User = mongoose.model('User', userSchema);

async function main() {
  await mongoose.connect(MONGO_URI);
  let user = await User.findOne({ email: userData.email });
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
  await mongoose.disconnect();
}

main();
