import mongoose, { Schema, Document, Model } from 'mongoose';

// Interface for Driver
export interface IDriver extends Document {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  hireDate: Date;
  status: string;
  availability: string;

  email: string;
  employeeId: string;
  license: {
    number: string;
    class: 'A' | 'B' | 'C' | 'CDL-A' | 'CDL-B' | 'CDL-C' | 'M' | 'other';
    state: string;
    issueDate: Date;
    expiryDate: Date;
    restrictions?: string[];
    endorsements?: string[];
  };

  fullName?: string;
  age?: number;
  licenseStatus?: string;
  yearsOfService?: number;
}

// Schema
const driverSchema = new Schema<IDriver>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address'],
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
      maxlength: 50,
    },
    license: {
      number: {
        type: String,
        required: [true, 'License number is required'],
        unique: true,
        trim: true,
        maxlength: 50,
      },
      class: {
        type: String,
        required: [true, 'License class is required'],
        enum: ['A', 'B', 'C', 'CDL-A', 'CDL-B', 'CDL-C', 'M', 'other'],
      },
      state: {
        type: String,
        required: [true, 'License state is required'],
        trim: true,
        maxlength: 50,
      },
      issueDate: {
        type: Date,
        required: [true, 'License issue date is required'],
      },
      expiryDate: {
        type: Date,
        required: [true, 'License expiry date is required'],
        validate: {
          validator: function (value: Date) {
            return value > new Date();
          },
          message: 'License expiry date must be in the future',
        },
      },
      restrictions: [{ type: String, trim: true }],
      endorsements: [{ type: String, trim: true }],
    },
    // Add other fields like firstName, lastName, dateOfBirth, hireDate, status, availability
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    hireDate: { type: Date, required: true },
    status: { type: String, required: true },
    availability: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtuals
driverSchema.virtual('fullName').get(function (this: IDriver) {
  return `${this.firstName} ${this.lastName}`;
});

driverSchema.virtual('age').get(function (this: IDriver) {
  return Math.floor((Date.now() - this.dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
});

driverSchema.virtual('licenseStatus').get(function (this: IDriver) {
  if (!this.license.expiryDate) return 'unknown';
  const now = new Date();
  const expiryDate = new Date(this.license.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
});

driverSchema.virtual('yearsOfService').get(function (this: IDriver) {
  return Math.floor((Date.now() - this.hireDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
});

// Statics
driverSchema.statics.findAvailable = function (): Promise<IDriver[]> {
  return this.find({ status: 'active', availability: 'available' });
};

driverSchema.statics.findExpiringLicenses = function (days = 30): Promise<IDriver[]> {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  return this.find({ 'license.expiryDate': { $lte: futureDate } });
};

// Model
const Driver: Model<IDriver> = mongoose.model<IDriver>('Driver', driverSchema);

export default Driver;
