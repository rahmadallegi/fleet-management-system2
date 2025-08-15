import mongoose, { Document, Schema, Model } from 'mongoose';

// Interfaces
export interface IAlertData {
  value?: any;
  threshold?: any;
  unit?: string;
  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
  };
  timestamp?: Date;
}

export interface IAcknowledgment {
  acknowledged: boolean;
  acknowledgedBy?: mongoose.Types.ObjectId;
  acknowledgedAt?: Date;
  acknowledgmentNote?: string;
}

export interface IResolution {
  resolved: boolean;
  resolvedBy?: mongoose.Types.ObjectId;
  resolvedAt?: Date;
  resolutionNote?: string;
  resolutionAction?: 'no-action' | 'maintenance-scheduled' | 'driver-contacted' | 'trip-modified' | 'policy-updated' | 'other';
}

export interface INotifications {
  email?: {
    enabled: boolean;
    sent: boolean;
    sentAt?: Date;
    recipients?: string[];
  };
  sms?: {
    enabled: boolean;
    sent: boolean;
    sentAt?: Date;
    recipients?: string[];
  };
  push?: {
    enabled: boolean;
    sent: boolean;
    sentAt?: Date;
  };
  dashboard?: {
    enabled: boolean;
    displayed: boolean;
  };
}

export interface IEscalation {
  enabled: boolean;
  level: number;
  escalatedAt?: Date;
  escalatedTo?: mongoose.Types.ObjectId[];
  maxLevel: number;
  intervalMinutes: number;
}

export interface IRecurrence {
  enabled: boolean;
  pattern?: 'daily' | 'weekly' | 'monthly' | 'custom';
  interval?: number;
  endDate?: Date;
  lastOccurrence?: Date;
  nextOccurrence?: Date;
}

export interface IAlert extends Document {
  alertId: string;
  type: string;
  subType: string;
  severity: string;
  priority: string;
  vehicle?: mongoose.Types.ObjectId;
  driver?: mongoose.Types.ObjectId;
  trip?: mongoose.Types.ObjectId;
  user?: mongoose.Types.ObjectId;
  title: string;
  message: string;
  description?: string;
  data?: IAlertData;
  status: string;
  acknowledgment: IAcknowledgment;
  resolution: IResolution;
  notifications: INotifications;
  escalation: IEscalation;
  expiresAt?: Date;
  recurrence: IRecurrence;
  source: string;
  tags?: string[];
  relatedAlerts?: mongoose.Types.ObjectId[];
  parentAlert?: mongoose.Types.ObjectId;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;

  // Virtuals
  age?: number;
  timeToAcknowledgment?: number | null;
  timeToResolution?: number | null;
  isExpired?: boolean;

  // Methods
  acknowledge(userId: mongoose.Types.ObjectId, note?: string): Promise<IAlert>;
  resolve(userId: mongoose.Types.ObjectId, note?: string, action?: string): Promise<IAlert>;
  dismiss(userId: mongoose.Types.ObjectId): Promise<IAlert>;
}

// Schema
const alertSchema = new Schema<IAlert>(
  {
    alertId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 50,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'vehicle', 'driver', 'trip', 'maintenance', 'fuel', 'safety',
        'security', 'system', 'compliance', 'performance', 'other',
      ],
    },
    subType: {
      type: String,
      required: true,
      enum: [
        'vehicle-breakdown', 'vehicle-accident', 'vehicle-theft', 'vehicle-maintenance-due',
        'vehicle-inspection-due', 'vehicle-registration-expiry', 'vehicle-insurance-expiry',
        'driver-license-expiry', 'driver-medical-expiry', 'driver-violation', 'driver-absence',
        'driver-overtime', 'driver-fatigue', 'driver-performance',
        'trip-delay', 'trip-route-deviation', 'trip-emergency', 'trip-completion',
        'trip-cancellation', 'trip-no-show',
        'speeding', 'harsh-braking', 'harsh-acceleration', 'seatbelt', 'phone-usage',
        'drowsiness', 'distraction',
        'low-fuel', 'fuel-theft', 'excessive-consumption', 'fuel-card-misuse',
        'gps-offline', 'device-malfunction', 'communication-loss', 'battery-low',
        'system-error', 'data-sync-failure',
        'geofence-entry', 'geofence-exit', 'unauthorized-usage', 'custom',
      ],
    },
    severity: {
      type: String,
      required: true,
      enum: ['info', 'low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal',
    },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', default: null },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', default: null },
    trip: { type: Schema.Types.ObjectId, ref: 'Trip', default: null },
    user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    data: {
      value: Schema.Types.Mixed,
      threshold: Schema.Types.Mixed,
      unit: { type: String, trim: true },
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
        address: { type: String, trim: true },
      },
      timestamp: { type: Date, default: Date.now },
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'acknowledged', 'resolved', 'dismissed', 'expired'],
      default: 'active',
    },
    acknowledgment: {
      acknowledged: { type: Boolean, default: false },
      acknowledgedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      acknowledgedAt: Date,
      acknowledgmentNote: { type: String, trim: true, maxlength: 500 },
    },
    resolution: {
      resolved: { type: Boolean, default: false },
      resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      resolvedAt: Date,
      resolutionNote: { type: String, trim: true, maxlength: 1000 },
      resolutionAction: {
        type: String,
        enum: ['no-action', 'maintenance-scheduled', 'driver-contacted', 'trip-modified', 'policy-updated', 'other'],
        default: 'no-action',
      },
    },
    notifications: {
      email: {
        enabled: { type: Boolean, default: true },
        sent: { type: Boolean, default: false },
        sentAt: Date,
        recipients: [{ type: String, match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/] }],
      },
      sms: {
        enabled: { type: Boolean, default: false },
        sent: { type: Boolean, default: false },
        sentAt: Date,
        recipients: [{ type: String, match: [/^\+?[\d\s-()]+$/] }],
      },
      push: {
        enabled: { type: Boolean, default: true },
        sent: { type: Boolean, default: false },
        sentAt: Date,
      },
      dashboard: {
        enabled: { type: Boolean, default: true },
        displayed: { type: Boolean, default: false },
      },
    },
    escalation: {
      enabled: { type: Boolean, default: false },
      level: { type: Number, default: 0, min: 0 },
      escalatedAt: Date,
      escalatedTo: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      maxLevel: { type: Number, default: 3, min: 1 },
      intervalMinutes: { type: Number, default: 30, min: 1 },
    },
    expiresAt: {
      type: Date,
      index: { expireAfterSeconds: 0 },
    },
    recurrence: {
      enabled: { type: Boolean, default: false },
      pattern: { type: String, enum: ['daily', 'weekly', 'monthly', 'custom'] },
      interval: { type: Number, min: 1 },
      endDate: Date,
      lastOccurrence: Date,
      nextOccurrence: Date,
    },
    source: {
      type: String,
      enum: ['system', 'device', 'user', 'api', 'scheduled'],
      default: 'system',
    },
    tags: [{ type: Strin}