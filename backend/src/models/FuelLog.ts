import mongoose, { Document, Schema, Model } from 'mongoose';

// Interface
export interface IFuelLog extends Document {
  vehicle: mongoose.Types.ObjectId;
  driver: mongoose.Types.ObjectId;
  trip?: mongoose.Types.ObjectId;
  date: Date;
  time?: string;
  location: {
    stationName: string;
    address: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  fuelType: 'gasoline' | 'diesel' | 'premium' | 'lpg' | 'cng' | 'electric' | 'other';
  quantity: {
    amount: number;
    unit: 'liters' | 'gallons' | 'kwh';
  };
  cost: {
    pricePerUnit: number;
    totalAmount: number;
    currency: string;
    tax?: number;
    discount?: number;
  };
  odometer: {
    reading: number;
    unit: 'km' | 'miles';
  };
  fuelLevel?: {
    before?: number;
    after?: number;
  };
  payment: {
    method: 'cash' | 'credit-card' | 'debit-card' | 'fuel-card' | 'company-account' | 'other';
    cardNumber?: string;
    receiptNumber?: string;
    authorizationCode?: string;
  };
  efficiency?: {
    distanceSinceLastFuel?: number;
    fuelConsumed?: number;
    mpg?: number;
    kpl?: number;
  };
  fuelQuality?: {
    octaneRating?: number;
    additives?: string[];
    condition?: 'excellent' | 'good' | 'fair' | 'poor';
  };
  emissions?: {
    co2Produced?: number;
    carbonOffset?: number;
  };
  receipt?: {
    imageUrl?: string;
    uploadDate?: Date;
  };
  verified?: boolean;
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  approved?: boolean;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  reimbursement?: {
    requested?: boolean;
    amount?: number;
    status?: 'pending' | 'approved' | 'rejected' | 'paid';
    processedBy?: mongoose.Types.ObjectId;
    processedAt?: Date;
  };
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;

  // Virtuals
  totalCostWithTax?: number;
  costPerKm?: number;
}

// Schema
const fuelLogSchema = new Schema<IFuelLog>(
  {
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', required: true },
    trip: { type: Schema.Types.ObjectId, ref: 'Trip', default: null },
    date: { type: Date, required: true, default: Date.now },
    time: { type: String, match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/] },
    location: {
      stationName: { type: String, required: true, trim: true, maxlength: 100 },
      address: { type: String, required: true, trim: true, maxlength: 200 },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },
    fuelType: {
      type: String,
      required: true,
      enum: ['gasoline', 'diesel', 'premium', 'lpg', 'cng', 'electric', 'other'],
    },
    quantity: {
      amount: { type: Number, required: true, min: 0 },
      unit: {
        type: String,
        required: true,
        enum: ['liters', 'gallons', 'kwh'],
      },
    },
    cost: {
      pricePerUnit: { type: Number, required: true, min: 0 },
      totalAmount: { type: Number, required: true, min: 0 },
      currency: { type: String, required: true, default: 'USD', maxlength: 3 },
      tax: { type: Number, default: 0, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
    },
    odometer: {
      reading: { type: Number, required: true, min: 0 },
      unit: { type: String, enum: ['km', 'miles'], default: 'km' },
    },
    fuelLevel: {
      before: { type: Number, min: 0, max: 100 },
      after: { type: Number, min: 0, max: 100 },
    },
    payment: {
      method: {
        type: String,
        enum: ['cash', 'credit-card', 'debit-card', 'fuel-card', 'company-account', 'other'],
        required: true,
      },
      cardNumber: { type: String, trim: true, maxlength: 20 },
      receiptNumber: { type: String, trim: true, maxlength: 50 },
      authorizationCode: { type: String, trim: true, maxlength: 20 },
    },
    efficiency: {
      distanceSinceLastFuel: { type: Number, min: 0 },
      fuelConsumed: { type: Number, min: 0 },
      mpg: { type: Number, min: 0 },
      kpl: { type: Number, min: 0 },
    },
    fuelQuality: {
      octaneRating: { type: Number, min: 80, max: 120 },
      additives: [{ type: String, trim: true }],
      condition: { type: String, enum: ['excellent', 'good', 'fair', 'poor'], default: 'good' },
    },
    emissions: {
      co2Produced: { type: Number, min: 0 },
      carbonOffset: { type: Number, min: 0 },
    },
    receipt: {
      imageUrl: { type: String },
      uploadDate: { type: Date },
    },
    verified: { type: Boolean, default: false },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
    approved: { type: Boolean, default: false },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    reimbursement: {
      requested: { type: Boolean, default: false },
      amount: { type: Number, min: 0 },
      status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid'], default: 'pending' },
      processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      processedAt: { type: Date },
    },
    notes: { type: String, maxlength: 500 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtuals
fuelLogSchema.virtual('totalCostWithTax').get(function (this: IFuelLog) {
  return this.cost.totalAmount + (this.cost.tax || 0) - (this.cost.discount || 0);
});

fuelLogSchema.virtual('costPerKm').get(function (this: IFuelLog) {
  if (!this.efficiency?.distanceSinceLastFuel || this.efficiency.distanceSinceLastFuel === 0) return null;
  return this.cost.totalAmount / this.efficiency.distanceSinceLastFuel;
});

// Middleware
fuelLogSchema.pre<IFuelLog>('save', function (next) {
  if (this.isNew || this.isModified('quantity.amount') || this.isModified('efficiency.distanceSinceLastFuel')) {
    if (this.efficiency?.distanceSinceLastFuel && this.quantity.amount > 0) {
      if (this.quantity.unit === 'liters') {
        this.efficiency.kpl = this.efficiency.distanceSinceLastFuel / this.quantity.amount;
        this.efficiency.mpg = this.efficiency.kpl * 2.352;
      } else if (this.quantity.unit === 'gallons') {
        this.efficiency.mpg = this.efficiency.distanceSinceLastFuel / this.quantity.amount;
        this.efficiency.kpl = this.efficiency.mpg / 2.352;
      }
    }
  }
  next();
});

// Statics
fuelLogSchema.statics.findByVehicle = function (vehicleId: string, startDate?: Date, endDate?: Date) {
  const query: any = { vehicle: vehicleId };
  if (startDate || endDate) {
    query