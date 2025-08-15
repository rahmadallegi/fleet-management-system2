import mongoose from 'mongoose';
import { User } from '../models/index.js';
import config from '../config/config.js';
import { sendEmail } from '../utils/emailService.js';

const email = process.argv[2]; // Pass email as argument

if (!email) {
  console.error('Usage: node setAdminRole.js <user-email>');
  process.exit(1);
}

async function setAdminRole(userEmail: string): Promise<void> {
  try {
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const user = await User.findOne({ email: userEmail.toLowerCase() });

    if (!user) {
      console.error('User not found:', userEmail);
      process.exit(1);
    }

    user.role = 'admin';
    await user.save();
    console.log('User role updated to admin:', userEmail);

    try {
      await sendEmail({
        to: user.email,
        subject: 'Admin Role Assigned',
        text: 'You have been assigned the admin role in the Fleet Management System.',
        html: '<p>You have been assigned the <strong>admin</strong> role in the Fleet Management System.</p>',
      });
      console.log('Notification email sent to admin');
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Failed to send notification email:', error.message);
      } else {
        console.error('Failed to send notification email:', error);
      }
    }

    process.exit(0);
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error('Database connection error:', err.message);
    } else {
      console.error('Database connection error:', err);
    }
    process.exit(1);
  }
}

setAdminRole(email);
