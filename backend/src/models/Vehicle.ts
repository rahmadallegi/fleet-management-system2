import mongoose, { Document, Schema, Model } from 'mongoose';

// ================== INTERFACES ==================
interface Engine {
  type?: 'gasoline' | 'diesel' | 'electric' | 'hybrid' | 'other';
  displacement?: number;
  power?: number;
}

interface Capacity {
  passengers?: number;
  cargo?: {
    weight?: number;
    volume?: number;
  };
}

interface PurchaseInfo {
  date?: Date;
  price?: number;
  dealer?: string;
}

interface Registration {
  date?: Date;
  expiryDate?: Date;
  registrationNumber?: string;
}

interface Insurance {
  provider?: string;
  policyNumber?: string;
  startDate?: Date;
  expiryDate?: Date;
  premium?: number;
}

interface Odometer {
  current?: number;
  unit?: 'km' | 'miles';
}

interface GpsDevice {
  installed?: boolean;
  deviceId?: string;
  lastLocation?: {
    latitude?: number;
    longitude?: number;
    timestamp?: Date;
  };
}

interface DocumentFile {
  type: 'registration' | 'insurance' | 'inspection' | 'manual' | 'other';
  name: string;
  url: string;
  uploadDate?: Date;
}

interface ImageFile {
  type?: 'exterior' | 'interior' | 'damage' | 'other';
  url: string;
  description?: string;
  uploadDate?: Date;
}

export interface IVehicle extends Document {
  plateNumber: string;
  vin?: string;
  srNo?: string;
  make: string;
  model: string;
  year: number;
  color?: string;
  type: 'car' | 'truck' | 'van' | 'motorcycle' | 'bus' | 'trailer' | 'other';
  category?: 'passenger' | 'cargo' | 'service' | 'emergency' | 'construction' | 'other';
  engine?: Engine;
  transmission?: 'manual' | 'automatic' | 'cvt' | 'other';
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid' | 'lpg' | 'cng' | 'other';
  capacity?: Capacity;
  status: 'active' | 'inactive' | 'maintenance' | 'repair' | 'retired' | 'sold';
  availability?: 'available' | 'in-use' | 'maintenance' | 'out-of-service';
  assignedDriver?: mongoose.Types.ObjectId;
  purchaseInfo?: PurchaseInfo;
  registration?: Registration;
  insurance?: Insurance;
  odometer?: Odometer;
  gpsDevice?: GpsDevice;
  documents?: DocumentFile[];
  images?: ImageFile[];
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;

  // Virtuals
  displayName?: string;
  age?: number;
  registrationStatus?: string;
  insuranceStatus?: string;
}

interface IVehicleModel extends Model<IVehicle> {
  findAvailable(): Promise<IVehicle[]>;
  findByType(type: IVehicle['type']): Promise<IVehicle[]>;
  findExpiringDocuments(days?: number): Promise<IVehicle[]>;
}

// ================== SCHEMA ==================
const vehicleSchema = new Schema<IVehicle, IVehicleModel>(
  {
    plateNumber: {
      type: String,
      required: [true, 'Plate number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [20, 'Plate number cannot exceed 20 characters'],
    },
    vin: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [17, 'VIN cannot exceed 17 characters'],
      sparse: true,
    },
    srNo: {
      type: String,
      trim: true,
      sparse: true,
    },
    make: {
      type: String,
      required: [true, 'Vehicle make is required'],
      trim: true,
      maxlength: [50, 'Make cannot exceed 50 characters'],
    },
    model: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
      maxlength: [50, 'Model cannot exceed 50 characters'],
    },
    year: {
      type: Number,
      required: [true, 'Vehicle year is required'],
      min: [1900, 'Year must be after 1900'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    color: {
      type: String,
      trim: true,
      maxlength: [30, 'Color cannot exceed 30 characters'],
    },
    type: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: ['car', 'truck', 'van', 'motorcycle', 'bus', 'trailer', 'other'],
    },
    category: {
      type: String,
      enum: ['passenger', 'cargo', 'service', 'emergency', 'construction', 'other'],
      default: 'passenger',
    },
    engine: {
      type: {
        type: String,
        enum: ['gasoline', 'diesel', 'electric', 'hybrid', 'other'],
        default: 'gasoline',
      },
      displacement: { type: Number, min: [0, 'Engine displacement cannot be negative'] },
      power: { type: Number, min: [0, 'Engine power cannot be negative'] },
    },
    transmission: {
      type: String,
      enum: ['manual', 'automatic', 'cvt', 'other'],
      default: 'manual',
    },
    fuelType: {
      type: String,
      required: [true, 'Fuel type is required'],
      enum: ['gasoline', 'diesel', 'electric', 'hybrid', 'lpg', 'cng', 'other'],
    },
    capacity: {
      passengers: { type: Number, min: [0, 'Passenger capacity cannot be negative'], default: 0 },
      cargo: {
        weight: { type: Number, min: [0, 'Cargo weight capacity cannot be negative'] },
        volume: { type: Number, min: [0, 'Cargo volume capacity cannot be negative'] },
      },
    },
    status: {
      type: String,
      required: [true, 'Vehicle status is required'],
      enum: ['active', 'inactive', 'maintenance', 'repair', 'retired', 'sold'],
      default: 'active',
    },
    availability: {
      type: String,
      enum: ['available', 'in-use', 'maintenance', 'out-of-service'],
      default: 'available',
    },
    assignedDriver: { type: Schema.Types.ObjectId, ref: 'Driver', default: null },
    purchaseInfo: {
      date: Date,
      price: { type: Number, min: [0, 'Purchase price cannot be negative'] },
      dealer: { type: String, trim: true, maxlength: [100, 'Dealer name cannot exceed 100 characters'] },
    },
    registration: {
      date: Date,
      expiryDate: Date,
      registrationNumber: { type: String, trim: true, maxlength: [50, 'Registration number cannot exceed 50 characters'] },
    },
    insurance: {
      provider: { type: String, trim: true, maxlength: [100, 'Insurance provider cannot exceed 100 characters'] },
      policyNumber: { type: String, trim: true, maxlength: [50, 'Policy number cannot exceed 50 characters'] },
      startDate: Date,
      expiryDate: Date,
      premium: { type: Number, min: [0, 'Insurance premium cannot be negative'] },
    },
    odometer: {
      current: { type: Number, default: 0, min: [0, 'Odometer reading cannot be negative'] },
      unit: { type: String, enum: ['km', 'miles'], default: 'km' },
    },
    gpsDevice: {
      installed: { type: Boolean, default: false },
      deviceId: { type: String, trim: true },
      lastLocation: {
        latitude: { type: Number, min: [-90, 'Latitude must be between -90 and 90'], max: [90, 'Latitude must be between -90 and 90'] },
        longitude: { type: Number, min: [-180, 'Longitude must be between -180 and 180'], max: [180, 'Longitude must be between -180 and 180'] },
        timestamp: Date,
      },
    },
    documents: [{
      type: { type: String, enum: ['registration', 'insurance', 'inspection', 'manual', 'other'], required: true },
      name: { type: String, required: true, trim: true },
      url: { type: String, required: true },
      uploadDate: { type: Date, default: Date.now },
    }],
    images: [{
      type: { type: String, enum: ['exterior', 'interior', 'damage', 'other'], default: 'exterior' },
      url: { type: String, required: true },
      description: { type: String, trim: true },
      uploadDate: { type: Date, default: Date.now },
    }],
    notes: { type: String, maxlength: [1000, 'Notes cannot exceed 1000 characters'] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ================== VIRTUALS ==================
vehicleSchema.virtual('displayName').get(function (this: IVehicle) {
  return `${this.year} ${this.make} ${this.model} (${this.plateNumber})`;
});

vehicleSchema.virtual('age').get(function (this: IVehicle) {
  return new Date().getFullYear() - this.year;
});

vehicleSchema.virtual('registrationStatus').get(function (this: IVehicle) {
  if (!this.registration?.expiryDate) return 'unknown';
  const now = new Date();
  const expiryDate = new Date(this.registration.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
});

vehicleSchema.virtual('insuranceStatus').get(function (this: IVehicle) {
  if (!this.insurance?.expiryDate) return 'unknown';
  const now = new Date();
  const expiryDate = new Date(this.insurance.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
});

// ================== INDEXES ==================
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ availability: 1 });
vehicleSchema.index({ assignedDriver: 1 });
vehicleSchema.index({ type: 1 });
vehicleSchema.index({ 'registration.expiryDate': 1 });
vehicleSchema.index({ 'insurance.expiryDate': 1 });

// ================== STATICS ==================
vehicleSchema.statics.findAvailable = function () {
  return this.find({ status: 'active', availability: 'available' });
};

vehicleSchema.statics.findByType = function (type: IVehicle['type']) {
  return this.find({ type });
};

vehicleSchema.statics.findExpiringDocuments = function (days: number = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  return this.find({
    $or: [
      { 'registration.expiryDate': { $lte: futureDate } },
      { 'insurance.expiryDate': { $lte: futureDate } },
    ],
  });
};

const Vehicle = mongoose.model<IVehicle, IVehicleModel>('Vehicle', vehicleSchema);
export default Vehicle;
