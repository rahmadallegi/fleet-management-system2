// backend/src/scripts/checkUserRole.ts
import mongoose from 'mongoose';
import { User } from '../models/index.js';
import config from '../config/config.js';

const email = process.argv[2]; // Pass email as argument

if (!email) {
  console.error('Usage: ts-node checkUserRole.ts <user-email>');
  process.exit(1);
}

mongoose.connect(config.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as mongoose.ConnectOptions)
  .then(async () => {
    const user = await User.findOne({ email: email.toLowerCase() }).exec();
    if (!user) {
      console.error('User not found:', email);
      process.exit(1);
    }
    console.log(`User role for ${email}:`, user.role);
    process.exit(0);
  })
  .catch((err: unknown) => {
    console.error('Database connection error:', err);
    process.exit(1);
  });
