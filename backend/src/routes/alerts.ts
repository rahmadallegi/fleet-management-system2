import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// 1️⃣ TypeScript interface (data shape)
export interface Trip extends Document {
  // Trip Identification
  tripNumber: string;

  // Assignment
  vehicle: Types.ObjectId;

  // Route Information
  origin: string;
  destination: string;

  // Scheduling
  departureDate: Date;
  arrivalDate?: Date;

  // Status
  status: 'planned' | 'in-progress' | 'completed' | 'cancelled';

  // Financial
  cost?: number;

  // Notes
  notes?: string;
}

// 2️⃣ Mongoose schema (database rules)
const tripSchema = new Schema<Trip>({
  tripNumber: {
    type: String,
    required: [true, 'Trip number is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Trip number cannot exceed 50 characters']
  },

  vehicle: {
    type: Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },

  origin: {
    type: String,
    required: [true, 'Origin is required'],
    trim: true
  },

  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true
  },

  departureDate: {
    type: Date,
    required: [true, 'Departure date is required']
  },

  arrivalDate: {
    type: Date
  },

  status: {
    type: String,
    enum: ['planned', 'in-progress', 'completed', 'cancelled'],
    default: 'planned'
  },

  cost: {
    type: Number
  },

  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// 3️⃣ Model export with type safety
export const TripModel: Model<Trip> = mongoose.model<Trip>('Trip', tripSchema);
