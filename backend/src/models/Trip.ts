import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ITrip extends Document {
  tripNumber: string;
  vehicle: mongoose.Types.ObjectId;
  driver: mongoose.Types.ObjectId;
  purpose: 'delivery' | 'pickup' | 'service' | 'transport' | 'maintenance' | 'emergency' | 'other';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  description?: string;
  route: {
    origin: {
      address: string;
      coordinates?: {
        latitude?: number;
        longitude?: number;
      };
    };
    destination: {
      address: string;
      coordinates?: {
        latitude?: number;
        longitude?: number;
      };
    };
    waypoints?: Array<{
      address: string;
      coordinates?: {
        latitude?: number;
        longitude?: number;
      };
      order: number;
      estimatedArrival?: Date;
      actualArrival?: Date;
      notes?: string;
    }>;
    plannedDistance?: { value?: number; unit?: 'km' | 'miles' };
    actualDistance?: { value?: number; unit?: 'km' | 'miles' };
  };
  schedule: {
    plannedStart: Date;
    plannedEnd: Date;
    actualStart?: Date;
    actualEnd?: Date;
  };
  status: 'planned' | 'assigned' | 'in-progress' | 'completed' | 'cancelled' | 'delayed';
  odometer?: {
    start?: number;
    end?: number;
    unit?: 'km' | 'miles';
  };
  fuel?: {
    startLevel?: number;
    endLevel?: number;
    consumed?: { amount?: number; unit?: 'liters' | 'gallons' };
    cost?: number;
  };
  cargo?: {
    type?: 'none' | 'cargo' | 'passengers' | 'both';
    weight?: number;
    description?: string;
    passengerCount?: number;
  };
  weather?: {
    condition?: 'clear' | 'cloudy' | 'rainy' | 'snowy' | 'foggy' | 'stormy' | 'other';
    temperature?: number;
    visibility?: 'excellent' | 'good' | 'fair' | 'poor';
  };
  incidents?: Array<{
    type: 'accident' | 'breakdown' | 'traffic' | 'weather' | 'cargo' | 'other';
    description: string;
    timestamp: Date;
    location?: {
      address?: string;
      coordinates?: {
        latitude?: number;
        longitude?: number;
      };
    };
    severity?: 'low' | 'medium' | 'high' | 'critical';
    resolved?: boolean;
    resolutionNotes?: string;
  }>;
  documents?: Array<{
    type: 'receipt' | 'delivery-proof' | 'inspection' | 'incident-report' | 'other';
    name: string;
    url: string;
    uploadDate?: Date;
  }>;
  completion?: {
    driverSignature?: string;
    customerSignature?: string;
    rating?: number;
    feedback?: string;
  };
  costs?: {
    fuel?: number;
    tolls?: number;
    parking?: number;
    other?: number;
    total?: number;
  };
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;

  // Virtuals
  plannedDuration?: number | null;
  actualDuration?: number | null;
  distanceTraveled?: number | null;
  efficiency?: number | null;
  isDelayed?: boolean;
}

const tripSchema = new Schema<ITrip>(
  {
    tripNumber: {
      type: String,
      required: [true, 'Trip number is required'],
      unique: true,
      trim: true,
      maxlength: [50, 'Trip number cannot exceed 50 characters']
    },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: [true, 'Vehicle assignment is required'] },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', required: [true, 'Driver assignment is required'] },
    purpose: {
      type: String,
      required: [true, 'Trip purpose is required'],
      enum: ['delivery', 'pickup', 'service', 'transport', 'maintenance', 'emergency', 'other']
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal'
    },
    description: { type: String, trim: true, maxlength: [500, 'Description cannot exceed 500 characters'] },
    route: {
      origin: {
        address: { type: String, required: [true, 'Origin address is required'], trim: true, maxlength: 200 },
        coordinates: {
          latitude: { type: Number, min: -90, max: 90 },
          longitude: { type: Number, min: -180, max: 180 }
        }
      },
      destination: {
        address: { type: String, required: [true, 'Destination address is required'], trim: true, maxlength: 200 },
        coordinates: {
          latitude: { type: Number, min: -90, max: 90 },
          longitude: { type: Number, min: -180, max: 180 }
        }
      },
      waypoints: [
        {
          address: { type: String, required: true, trim: true, maxlength: 200 },
          coordinates: {
            latitude: { type: Number, min: -90, max: 90 },
            longitude: { type: Number, min: -180, max: 180 }
          },
          order: { type: Number, required: true, min: 1 },
          estimatedArrival: Date,
          actualArrival: Date,
          notes: { type: String, trim: true, maxlength: 200 }
        }
      ],
      plannedDistance: { value: { type: Number, min: 0 }, unit: { type: String, enum: ['km', 'miles'], default: 'km' } },
      actualDistance: { value: { type: Number, min: 0 }, unit: { type: String, enum: ['km', 'miles'], default: 'km' } }
    },
    schedule: {
      plannedStart: { type: Date, required: [true, 'Planned start time is required'] },
      plannedEnd: {
        type: Date,
        required: [true, 'Planned end time is required'],
        validate: {
          validator(this: ITrip, value: Date) {
            return value > this.schedule.plannedStart;
          },
          message: 'Planned end time must be after planned start time'
        }
      },
      actualStart: Date,
      actualEnd: Date
    },
    status: {
      type: String,
      required: [true, 'Trip status is required'],
      enum: ['planned', 'assigned', 'in-progress', 'completed', 'cancelled', 'delayed'],
      default: 'planned'
    },
    odometer: {
      start: { type: Number, min: 0 },
      end: {
        type: Number,
        min: 0,
        validate: {
          validator(this: ITrip, value: number) {
            return !this.odometer?.start || value >= this.odometer.start;
          },
          message: 'End odometer reading must be greater than or equal to start reading'
        }
      },
      unit: { type: String, enum: ['km', 'miles'], default: 'km' }
    },
    fuel: {
      startLevel: { type: Number, min: 0, max: 100 },
      endLevel: { type: Number, min: 0, max: 100 },
      consumed: { amount: { type: Number, min: 0 }, unit: { type: String, enum: ['liters', 'gallons'], default: 'liters' } },
      cost: { type: Number, min: 0 }
    },
    cargo: {
      type: { type: String, enum: ['none', 'cargo', 'passengers', 'both'], default: 'none' },
      weight: { type: Number, min: 0 },
      description: { type: String, trim: true, maxlength: 200 },
      passengerCount: { type: Number, min: 0 }
    },
    weather: {
      condition: { type: String, enum: ['clear', 'cloudy', 'rainy', 'snowy', 'foggy', 'stormy', 'other'] },
      temperature: Number,
      visibility: { type: String, enum: ['excellent', 'good', 'fair', 'poor'] }
    },
    incidents: [
      {
        type: { type: String, enum: ['accident', 'breakdown', 'traffic', 'weather', 'cargo', 'other'], required: true },
        description: { type: String, required: true, trim: true, maxlength: 500 },
        timestamp: { type: Date, required: true, default: Date.now },
        location: {
          address: { type: String, trim: true },
          coordinates: {
            latitude: { type: Number, min: -90, max: 90 },
            longitude: { type: Number, min: -180, max: 180 }
          }
        },
        severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
        resolved: { type: Boolean, default: false },
        resolutionNotes: { type: String, trim: true, maxlength: 500 }
      }
    ],
    documents: [
      {
        type: { type: String, enum: ['receipt', 'delivery-proof', 'inspection', 'incident-report', 'other'], required: true },
        name: { type: String, required: true, trim: true },
        url: { type: String, required: true },
        uploadDate: { type: Date, default: Date.now }
      }
    ],
    completion: {
      driverSignature: String,
      customerSignature: String,
      rating: { type: Number, min: 1, max: 5 },
      feedback: { type: String, trim: true, maxlength: 500 }
    },
    costs: {
      fuel: { type: Number, default: 0, min: 0 },
      tolls: { type: Number, default: 0, min: 0 },
      parking: { type: Number, default: 0, min: 0 },
      other: { type: Number, default: 0, min: 0 },
      total: { type: Number, default: 0, min: 0 }
    },
    notes: { type: String, maxlength: 1000 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtuals
tripSchema.virtual('plannedDuration').get(function (this: ITrip) {
  if (!this.schedule.plannedStart || !this.schedule.plannedEnd) return null;
  return this.schedule.plannedEnd.getTime() - this.schedule.plannedStart.getTime();
});

tripSchema.virtual('actualDuration').get(function (this: ITrip) {
  if (!this.schedule.actualStart || !this.schedule.actualEnd) return null;
  return this.schedule.actualEnd.getTime() - this.schedule.actualStart.getTime();
});

tripSchema.virtual('distanceTraveled').get(function (this: ITrip) {
  if (!this.odometer?.start || !this.odometer?.end) return null;
  return this.odometer.end - this.odometer.start;
});

tripSchema.virtual('efficiency').get(function (this: ITrip) {
  const distance = this.distanceTraveled;
  const fuelConsumed = this.fuel?.consumed?.amount;
  if (!distance || !fuelConsumed || fuelConsumed === 0) return null;
  return distance / fuelConsumed;
});

tripSchema.virtual('isDelayed').get(function (this: ITrip) {
  if (this.status === 'completed' && this.schedule.actualEnd && this.schedule.plannedEnd) {
    return this.schedule.actualEnd > this.schedule.plannedEnd;
  }
  if (this.status === 'in-progress' && this.schedule.plannedEnd) {
    return new Date() > this.schedule.plannedEnd;
  }
  return false;
});

// Indexes
tripSchema.index({ vehicle: 1 });
tripSchema.index({ driver: 1 });
tripSchema.index({ status: 1 });
tripSchema.index({ 'schedule.plannedStart': 1 });
tripSchema.index({ 'schedule.plannedEnd': 1 });
tripSchema.index({ createdAt: -1 });

// Middleware
tripSchema.pre<ITrip>('save', function (next) {
  this.costs = this.costs || {};
  this.costs.total =
    (this.costs.fuel || 0) + (this.costs.tolls || 0) + (this.costs.parking || 0) + (this.costs.other || 0);
  next();
});

// Static methods
interface ITripModel extends Model<ITrip> {
  findByStatus(status: string): Promise<ITrip[]>;
  findByVehicle(vehicleId: mongoose.Types.ObjectId): Promise<ITrip[]>;
  findByDriver(driverId: mongoose.Types.ObjectId): Promise<ITrip[]>;
  findInProgress(): Promise<ITrip[]>;
  findDelayed(): Promise<ITrip[]>;
}

tripSchema.statics.findByStatus = function (status: string) {
  return this.find({ status });
};

tripSchema.statics.findByVehicle = function (vehicleId: mongoose.Types.ObjectId) {
  return this.find({ vehicle: vehicleId });
};

tripSchema.statics.findByDriver = function (driverId: mongoose.Types.ObjectId) {
  return this.find({ driver: driverId });
};

tripSchema.statics.findInProgress = function () {
  return this.find({ status: 'in-progress' });
};

tripSchema.statics.findDelayed = function () {
  const now = new Date();
  return this.find({
    status: { $in: ['in-progress', 'assigned'] },
    'schedule.plannedEnd': { $lt: now }
  });
};

export const Trip = mongoose.model<ITrip, ITripModel>('Trip', tripSchema);
