import mongoose, { Model } from 'mongoose';
import User from './User';
import Vehicle from './Vehicle';
import Driver from './Driver';
import Trip from './Trip';
import Location from './Location';
import FuelLog from './FuelLog';
import Maintenance from './Maintenance';
import Alert from './Alert';

// Export all models
export {
  User,
  Vehicle,
  Driver,
  Trip,
  Location,
  FuelLog,
  Maintenance,
  Alert
};

// Model relationships and validation setup
export const setupModelRelationships = (): void => {
  console.log('📋 Setting up model relationships...');

  // Vehicle-Driver relationships
  Vehicle.schema.add({
    currentDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver'
    }
  });

  // Driver-Vehicle relationships (virtual)
  Driver.schema.virtual('currentVehicle', {
    ref: 'Vehicle',
    localField: '_id',
    foreignField: 'assignedDriver',
    justOne: true
  });

  console.log('✅ Model relationships configured');
};

// Database validation and constraints
export const setupDatabaseConstraints = (): void => {
  console.log('🔒 Setting up database constraints...');

  const uniqueConstraints: {
    model: Model<any>;
    field: string;
    message: string;
  }[] = [
    { model: User, field: 'email', message: 'Email already exists' },
    { model: Vehicle, field: 'plateNumber', message: 'Plate number already exists' },
    { model: Driver, field: 'email', message: 'Driver email already exists' },
    { model: Driver, field: 'employeeId', message: 'Employee ID already exists' },
    { model: Driver, field: 'license.number', message: 'License number already exists' },
    { model: Trip, field: 'tripNumber', message: 'Trip number already exists' },
    { model: Alert, field: 'alertId', message: 'Alert ID already exists' }
  ];

  uniqueConstraints.forEach(constraint => {
    constraint.model.schema.index({ [constraint.field]: 1 }, { unique: true });
  });

  console.log('✅ Database constraints configured');
};

// Model validation helpers
export const validateModelData = {
  user: {
    isValidRole: (role: string): boolean =>
      ['admin', 'dispatcher', 'driver', 'viewer'].includes(role),
    isValidEmail: (email: string): boolean =>
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email),
    isValidPhone: (phone: string): boolean =>
      /^\+?[\d\s-()]+$/.test(phone)
  },

  vehicle: {
    isValidPlateNumber: (plateNumber: string): boolean =>
      plateNumber?.length >= 3,
    isValidYear: (year: number): boolean =>
      year >= 1900 && year <= new Date().getFullYear() + 1,
    isValidStatus: (status: string): boolean =>
      ['active', 'inactive', 'maintenance', 'repair', 'retired', 'sold'].includes(status)
  },

  driver: {
    isValidAge: (dateOfBirth: string | Date): boolean => {
      const age = (new Date().getTime() - new Date(dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      return age >= 18 && age <= 80;
    },
    isValidLicense: (licenseNumber: string): boolean =>
      licenseNumber?.length >= 5,
    isValidEmployeeId: (employeeId: string): boolean =>
      employeeId?.length >= 3
  },

  trip: {
    isValidDateRange: (startDate: Date, endDate: Date): boolean =>
      new Date(endDate) > new Date(startDate),
    isValidCoordinates: (lat: number, lng: number): boolean =>
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180,
    isValidStatus: (status: string): boolean =>
      ['planned', 'assigned', 'in-progress', 'completed', 'cancelled', 'delayed'].includes(status)
  },

  location: {
    isValidCoordinates: (lat: number, lng: number): boolean =>
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180,
    isValidSpeed: (speed: number): boolean =>
      speed >= 0 && speed <= 300,
    isValidHeading: (heading: number): boolean =>
      heading >= 0 && heading <= 360
  },

  fuel: {
    isValidQuantity: (quantity: number): boolean =>
      quantity > 0 && quantity <= 1000,
    isValidPrice: (price: number): boolean =>
      price > 0 && price <= 10,
    isValidFuelLevel: (level: number): boolean =>
      level >= 0 && level <= 100
  },

  maintenance: {
    isValidCost: (cost: number): boolean =>
      cost >= 0 && cost <= 100000,
    isValidDuration: (duration: number): boolean =>
      duration > 0 && duration <= 720,
    isValidStatus: (status: string): boolean =>
      ['scheduled', 'in-progress', 'completed', 'cancelled', 'postponed', 'overdue'].includes(status)
  },

  alert: {
    isValidSeverity: (severity: string): boolean =>
      ['info', 'low', 'medium', 'high', 'critical'].includes(severity),
    isValidStatus: (status: string): boolean =>
      ['active', 'acknowledged', 'resolved', 'dismissed', 'expired'].includes(status),
    isValidType: (type: string): boolean =>
      ['vehicle', 'driver', 'trip', 'maintenance', 'fuel', 'safety', 'security', 'system', 'compliance', 'performance', 'other'].includes(type)
  }
};

// Database utility functions
export const dbUtils = {
  generateTripNumber: (): string => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `TRP-${timestamp}-${random}`.toUpperCase();
  },

  generateAlertId: (): string => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `ALT-${timestamp}-${random}`.toUpperCase();
  },

  isDateInFuture: (date: Date): boolean => new Date(date) > new Date(),
  isDateInPast: (date: Date): boolean => new Date(date) < new Date(),
  daysBetween: (date1: Date, date2: Date): number =>
    Math.ceil((new Date(date2).getTime() - new Date(date1).getTime()) / (1000 * 60 * 60 * 24)),

  calculateDistance: (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  },

  calculateFuelEfficiency: (distance: number, fuelConsumed: number, unit: 'km' | 'miles' = 'km'): number | null => {
    if (!distance || !fuelConsumed || fuelConsumed === 0) return null;
    return distance / fuelConsumed;
  },

  calculateTotalCost: (parts: number, labor: number, tax = 0, discount = 0): number =>
    parts + labor + tax - discount,

  getVehicleAvailability: (status: string, currentTrips: any[]): string => {
    if (status !== 'active') return 'out-of-service';
    if (currentTrips?.length > 0) return 'in-use';
    return 'available';
  },

  getDriverAvailability: (status: string, currentTrips: any[]): string => {
    if (status !== 'active') return 'unavailable';
    if (currentTrips?.length > 0) return 'on-duty';
    return 'available';
  }
};

// Aggregation pipelines
export const aggregationPipelines = {
  vehicleStats: () => [
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgYear: { $avg: '$year' }
      }
    }
  ],

  driverStats: () => [
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgAge: {
          $avg: {
            $divide: [
              { $subtract: [new Date(), '$dateOfBirth'] },
              365.25 *