// Script to set a user's role to admin and send notification email
import mongoose from 'mongoose';
import { User } from '../models/index.js';
import config from '../config/config.js';
import { sendEmail } from '../utils/emailService.js';

const email = process.argv[2]; // Pass email as argument

if (!email) {
  console.error('Usage: node setAdminRole.js <user-email>');
  process.exit(1);
}

mongoose.connect(config.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.error('User not found:', email);
      process.exit(1);
    }
    user.role = 'admin';
    await user.save();
    console.log('User role updated to admin:', email);

    // Send notification email to admin
    try {
      await sendEmail({
        to: user.email,
        subject: 'Admin Role Assigned',
        text: 'You have been assigned the admin role in the Fleet Management System.',
        html: '<p>You have been assigned the <strong>admin</strong> role in the Fleet Management System.</p>'
      });
      console.log('Notification email sent to admin');
    } catch (error) {
      console.error('Failed to send notification email:', error);
    }

    process.exit(0);
  })
  .catch((err) => {
    console.error('Database connection error:', err);
    process.exit(1);
  });
