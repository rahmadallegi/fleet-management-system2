import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  // Only showing the parts with unique indexes
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email address'
    ]
  },
  employeeId: {
    type: String,
    required: [true, 'Employee ID is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Employee ID cannot exceed 50 characters']
  },
  license: {
    number: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
      maxlength: [50, 'License number cannot exceed 50 characters']
    },
    class: {
      type: String,
      required: [true, 'License class is required'],
      enum: ['A', 'B', 'C', 'CDL-A', 'CDL-B', 'CDL-C', 'M', 'other']
    },
    state: {
      type: String,
      required: [true, 'License state is required'],
      trim: true,
      maxlength: [50, 'License state cannot exceed 50 characters']
    },
    issueDate: {
      type: Date,
      required: [true, 'License issue date is required']
    },
    expiryDate: {
      type: Date,
      required: [true, 'License expiry date is required'],
      validate: {
        validator: function (value) {
          return value > new Date();
        },
        message: 'License expiry date must be in the future'
      }
    },
    restrictions: [{
      type: String,
      trim: true
    }],
    endorsements: [{
      type: String,
      trim: true
    }]
  },
  // ...keep the rest of the schema as-is (unchanged)
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals & Statics stay the same...
driverSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

driverSchema.virtual('age').get(function () {
  return Math.floor((new Date() - this.dateOfBirth) / (365.25 * 24 * 60 * 60 * 1000));
});

driverSchema.virtual('licenseStatus').get(function () {
  if (!this.license.expiryDate) return 'unknown';
  const now = new Date();
  const expiryDate = new Date(this.license.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
});

driverSchema.virtual('yearsOfService').get(function () {
  return Math.floor((new Date() - this.hireDate) / (365.25 * 24 * 60 * 60 * 1000));
});

driverSchema.statics.findAvailable = function () {
  return this.find({ status: 'active', availability: 'available' });
};

driverSchema.statics.findExpiringLicenses = function (days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return this.find({ 'license.expiryDate': { $lte: futureDate } });
};

const Driver = mongoose.model('Driver', driverSchema);

export default Driver;
