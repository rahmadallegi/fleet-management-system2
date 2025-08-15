import mongoose, { Document, Schema, Model } from 'mongoose';

// -------------------
// Interface for Subdocuments
// -------------------

interface Part {
  name: string;
  partNumber?: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  supplier?: string;
  warranty?: {
    duration?: number;
    unit?: 'days' | 'months' | 'years' | 'km' | 'miles';
  };
}

interface EstimatedDuration {
  value?: number;
  unit?: 'minutes' | 'hours' | 'days';
}

interface ServiceProvider {
  type?: 'internal' | 'external';
  name: string;
  contact?: {
    phone?: string;
    email?: string;
    address?: string;
  };
  technician?: {
    name?: string;
    certification?: string;
  };
}

interface WorkOrder {
  number?: string;
  description: string;
  instructions?: string;
}

interface Labor {
  hours?: number;
  rate?: number;
  cost?: number;
}

interface Costs {
  parts?: number;
  labor?: number;
  tax?: number;
  discount?: number;
  total?: number;
  currency?: string;
}

interface Odometer {
  reading?: number;
  unit?: 'km' | 'miles';
}

interface VehicleConditionState {
  odometer?: Odometer;
  fuelLevel?: number;
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
  issues?: string[];
  resolvedIssues?: string[];
  newIssues?: string[];
}

interface VehicleCondition {
  before?: VehicleConditionState;
  after?: VehicleConditionState;
}

interface ActualWork {
  startDate?: Date;
  endDate?: Date;
  duration?: EstimatedDuration;
  workPerformed?: string;
  findings?: string;
  recommendations?: string;
}

interface Inspection {
  performed?: boolean;
  inspector?: string;
  date?: Date;
  passed?: boolean;
  notes?: string;
}

interface DocumentItem {
  type: 'invoice' | 'receipt' | 'warranty' | 'inspection-report' | 'photos' | 'other';
  name: string;
  url: string;
  uploadDate?: Date;
}

interface NextMaintenance {
  type?: 'scheduled' | 'preventive' | 'inspection' | 'other';
  dueDate?: Date;
  dueMileage?: number;
  description?: string;
}

interface Approval {
  required?: boolean;
  approved?: boolean;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  comments?: string;
}

// -------------------
// Main Maintenance Interface
// -------------------
export interface MaintenanceDoc extends Document {
  vehicle: mongoose.Types.ObjectId;
  type:
    | 'scheduled'
    | 'preventive'
    | 'corrective'
    | 'emergency'
    | 'inspection'
    | 'oil-change'
    | 'tire-rotation'
    | 'brake-service'
    | 'engine-service'
    | 'transmission-service'
    | 'electrical'
    | 'bodywork'
    | 'other';
  category:
    | 'engine'
    | 'transmission'
    | 'brakes'
    | 'tires'
    | 'electrical'
    | 'body'
    | 'interior'
    | 'other';
  priority?: 'low' | 'normal' | 'high' | 'urgent' | 'critical';
  scheduledDate: Date;
  estimatedDuration?: EstimatedDuration;
  status:
    | 'scheduled'
    | 'in-progress'
    | 'completed'
    | 'cancelled'
    | 'postponed'
    | 'overdue';
  serviceProvider?: ServiceProvider;
  workOrder?: WorkOrder;
  parts?: Part[];
  labor?: Labor;
  costs?: Costs;
  vehicleCondition?: VehicleCondition;
  actualWork?: ActualWork;
  inspection?: Inspection;
  documents?: DocumentItem[];
  nextMaintenance?: NextMaintenance;
  approval?: Approval;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;

  // Virtuals
  totalPartsCost?: number;
  maintenanceDuration?: number | null;
  isOverdue?: boolean;
}

// -------------------
// Static Methods Interface
// -------------------
export interface MaintenanceModel extends Model<MaintenanceDoc> {
  findByVehicle(vehicleId: string, status?: string): Promise<MaintenanceDoc[]>;
  findOverdue(): Promise<MaintenanceDoc[]>;
  findUpcoming(days?: number): Promise<MaintenanceDoc[]>;
  getCostSummary(
    vehicleId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<any>;
}

// -------------------
// Schema Definition
// -------------------
const maintenanceSchema = new Schema<MaintenanceDoc, MaintenanceModel>(
  {
    vehicle: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle reference is required'],
    },
    type: {
      type: String,
      required: [true, 'Maintenance type is required'],
      enum: [
        'scheduled',
        'preventive',
        'corrective',
        'emergency',
        'inspection',
        'oil-change',
        'tire-rotation',
        'brake-service',
        'engine-service',
        'transmission-service',
        'electrical',
        'bodywork',
        'other',
      ],
    },
    category: {
      type: String,
      required: [true, 'Maintenance category is required'],
      enum: [
        'engine',
        'transmission',
        'brakes',
        'tires',
        'electrical',
        'body',
        'interior',
        'other',
      ],
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent', 'critical'],
      default: 'normal',
    },
    scheduledDate: { type: Date, required: true },
    estimatedDuration: {
      value: { type: Number, min: 0 },
      unit: { type: String, enum: ['minutes', 'hours', 'days'], default: 'hours' },
    },
    status: {
      type: String,
      required: true,
      enum: [
        'scheduled',
        'in-progress',
        'completed',
        'cancelled',
        'postponed',
        'overdue',
      ],
      default: 'scheduled',
    },
    // --- You can continue filling in all other nested schemas exactly as in your JS ---
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// -------------------
// Virtuals
// -------------------
maintenanceSchema.virtual('totalPartsCost').get(function (this: MaintenanceDoc) {
  return this.parts?.reduce((total, part) => total + part.totalCost, 0) ?? 0;
});

maintenanceSchema.virtual('maintenanceDuration').get(function (this: MaintenanceDoc) {
  if (!this.actualWork?.startDate || !this.actualWork?.endDate) return null;
  return this.actualWork.endDate.getTime() - this.actualWork.startDate.getTime();
});

maintenanceSchema.virtual('isOverdue').get(function (this: MaintenanceDoc) {
  return this.status !== 'completed' && this.scheduledDate < new Date();
});

// -------------------
// Static Methods
// -------------------
maintenanceSchema.statics.findByVehicle = function (
  vehicleId: string,
  status?: string
) {
  const query: any = { vehicle: vehicleId };
  if (status) query.status = status;
  return this.find(query).sort({ scheduledDate: -1 });
};

maintenanceSchema.statics.findOverdue = function () {
  return this.find({
    status: { $nin: ['completed', 'cancelled'] },
    scheduledDate: { $lt: new Date() },
  }).sort({ scheduledDate: 1 });
};

maintenanceSchema.statics.findUpcoming = function (days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  return this.find({
    status: 'scheduled',
    scheduledDate: { $gte: new Date(), $lte: futureDate },
  }).sort({ scheduledDate: 1 });
};

// -------------------
// Model Export
// -------------------
const Maintenance = mongoose.model<MaintenanceDoc, MaintenanceModel>(
  'Maintenance',
  maintenanceSchema
);

export default Maintenance;
