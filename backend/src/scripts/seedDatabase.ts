import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import Trip from '../models/Trip.js';
import FuelLog from '../models/FuelLog.js';
import Maintenance from '../models/Maintenance.js';
import User from '../models/User.js';

const seedDatabase = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await Promise.all([
      Vehicle.deleteMany({}),
      Driver.deleteMany({}),
      Trip.deleteMany({}),
      FuelLog.deleteMany({}),
      Maintenance.deleteMany({}),
      User.deleteMany({})
    ]);

    console.log('🗑️ Cleared existing data');

    // Create a default admin user first
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@fleet.com',
      password: 'admin123',
      role: 'admin',
      isActive: true
    });

    console.log('👤 Created admin user');

    // Seed Vehicles
    const vehicles = await Vehicle.insertMany([
      {
        plateNumber: 'FL-001',
        make: 'Ford',
        model: 'Transit',
        year: 2022,
        type: 'van',
        color: 'White',
        vin: 'WF0XXXTTGXDA12345',
        status: 'active',
        availability: 'available',
        fuelType: 'gasoline',
        transmission: 'manual',
        engine: {
          type: 'gasoline',
          displacement: 2.0,
          power: 150
        },
        capacity: {
          passengers: 2,
          cargo: {
            weight: 1200,
            volume: 8.5
          }
        },
        odometer: {
          current: 45230,
          unit: 'km'
        },
        fuelLevel: 75,
        registration: {
          number: 'REG001',
          expiryDate: new Date('2025-12-31')
        },
        insurance: {
          policyNumber: 'INS001',
          provider: 'Fleet Insurance Co',
          expiryDate: new Date('2025-06-30')
        },
        createdBy: adminUser._id,
        lastMaintenance: new Date('2024-01-15')
      },
      // ... other vehicles
    ]);

    console.log('🚗 Seeded vehicles');

    // Seed Drivers
    const drivers = await Driver.insertMany([
      {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@fleetco.com',
        phone: {
          primary: '+1 (555) 123-4567',
          secondary: '+1 (555) 123-4568'
        },
        employeeId: 'EMP001',
        dateOfBirth: new Date('1985-03-15'),
        status: 'active',
        availability: 'available',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        license: {
          number: 'D123456789',
          class: 'CDL-A',
          state: 'NY',
          issueDate: new Date('2020-01-15'),
          expiryDate: new Date('2025-12-31'),
          restrictions: []
        },
        emergencyContact: {
          name: 'Jane Smith',
          relationship: 'Spouse',
          phone: '+1 (555) 987-6543'
        },
        performance: {
          rating: 4.8,
          totalTrips: 156,
          safetyScore: 95
        },
        hireDate: new Date('2022-01-15'),
        createdBy: adminUser._id
      },
      // ... other drivers
    ]);

    console.log('👥 Seeded drivers');

    // Seed Trips
    const trips = await Trip.insertMany([
      {
        tripNumber: 'TRP-001',
        purpose: 'delivery',
        description: 'Deliver office supplies to downtown location',
        vehicle: vehicles[0]._id,
        driver: drivers[0]._id,
        status: 'in-progress',
        priority: 'high',
        schedule: {
          plannedStart: new Date('2024-01-25T09:00:00'),
          plannedEnd: new Date('2024-01-25T17:00:00'),
          actualStart: new Date('2024-01-25T09:15:00')
        },
        route: {
          origin: {
            address: '123 Main St, New York, NY',
            coordinates: { lat: 40.7128, lng: -74.0060 }
          },
          destination: {
            address: '456 Oak Ave, Brooklyn, NY',
            coordinates: { lat: 40.6782, lng: -73.9442 }
          },
          estimatedDistance: { value: 45, unit: 'km' }
        },
        createdBy: adminUser._id
      },
      // ... other trips
    ]);

    console.log('🚛 Seeded trips');

    // Seed Fuel Logs
    await FuelLog.insertMany([
      {
        vehicle: vehicles[0]._id,
        driver: drivers[0]._id,
        date: new Date('2024-01-25'),
        time: '14:30',
        fuelType: 'gasoline',
        quantity: { amount: 45.5, unit: 'liters' },
        cost: { pricePerUnit: 1.45, totalAmount: 65.98, currency: 'USD' },
        odometer: { reading: 45230, unit: 'km' },
        location: {
          stationName: 'Shell Station',
          address: '123 Main St, New York, NY'
        },
        payment: {
          method: 'fuel-card',
          cardNumber: '****1234'
        },
        isFillUp: true,
        status: 'approved',
        createdBy: adminUser._id
      },
      // ... other fuel logs
    ]);

    console.log('⛽ Seeded fuel logs');

    // Seed Maintenance Records
    await Maintenance.insertMany([
      {
        vehicle: vehicles[0]._id,
        type: 'oil-change',
        category: 'engine',
        title: 'Oil Change Service',
        description: 'Regular oil change and filter replacement',
        status: 'scheduled',
        priority: 'normal',
        scheduledDate: new Date('2024-02-01'),
        estimatedCost: 85.0,
        odometer: { reading: 45000, unit: 'km' },
        serviceProvider: {
          type: 'external',
          name: 'AutoCare Center',
          contact: {
            phone: '+1 (555) 123-0000',
            email: 'service@autocare.com'
          }
        },
        workOrder: {
          number: 'WO-001',
          description: 'Regular oil change and filter replacement service'
        },
        createdBy: adminUser._id
      },
      // ... other maintenance records
    ]);

    console.log('🔧 Seeded maintenance records');

    console.log('✅ Database seeding completed successfully!');
    console.log(`📊 Created:\n    - ${vehicles.length} vehicles\n    - ${drivers.length} drivers  \n    - ${trips.length} trips\n    - 2 fuel logs\n    - 2 maintenance records`);

  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('❌ Error seeding database:', error.message);
    } else {
      console.error('❌ Unknown error seeding database:', error);
    }
  }
};

export default seedDatabase;