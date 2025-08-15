import express, { Request, Response } from 'express';
import Vehicle, { IVehicle } from '../models/Vehicle.js';
import Driver, { IDriver } from '../models/Driver.js';
import Trip, { ITrip } from '../models/Trip.js';
import FuelLog, { IFuelLog } from '../models/FuelLog.js';
import Maintenance, { IMaintenance } from '../models/Maintenance.js';
import Alert, { IAlert } from '../models/Alert.js';

const router = express.Router();

// For example, define type for vehicle summary in /test route
interface VehicleSummary {
  plateNumber: string;
  status: string;
}

// @route   GET /api/dashboard/test
router.get('/test', async (req: Request, res: Response) => {
  try {
    console.log('🔍 Testing dashboard database connection...');

    const vehicleCount = await Vehicle.countDocuments();
    const vehicles = await Vehicle.find().limit(2);

    // Map to minimal info for response
    const sampleVehicles: VehicleSummary[] = vehicles.map(v => ({
      plateNumber: v.plateNumber,
      status: v.status
    }));

    console.log(`📊 Vehicle count: ${vehicleCount}`);
    console.log('🚗 Sample vehicles:', sampleVehicles);

    res.json({
      success: true,
      data: {
        vehicleCount,
        sampleVehicles
      }
    });

  } catch (error: any) {
    console.error('❌ Dashboard test error:', error);
    res.status(500).json({
      success: false,
      message: 'Dashboard test failed',
      error: error.message
    });
  }
});

// @route   GET /api/dashboard/overview
router.get('/overview', async (req: Request, res: Response) => {
  try {
    const [totalVehicles, activeVehicles] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: 'active' })
    ]);

    const [totalDrivers, activeDrivers] = await Promise.all([
      Driver.countDocuments(),
      Driver.countDocuments({ status: 'active' })
    ]);

    const [activeTrips, completedTrips] = await Promise.all([
      Trip.countDocuments({ status: 'in-progress' }),
      Trip.countDocuments({ status: 'completed' })
    ]);

    const fuelLogs = await FuelLog.aggregate([
      {
        $group: {
          _id: null,
          totalCost: { $sum: '$cost.totalAmount' },
          totalQuantity: { $sum: '$quantity.amount' }
        }
      }
    ]) as { totalCost: number; totalQuantity: number }[];

    const [overdueRecords, scheduledRecords] = await Promise.all([
      Maintenance.countDocuments({
        status: 'scheduled',
        scheduledDate: { $lt: new Date() }
      }),
      Maintenance.countDocuments({ status: 'scheduled' })
    ]);

    const activeAlerts = await Alert.countDocuments({ status: 'active' });

    const overview = {
      vehicles: {
        totalVehicles,
        activeVehicles,
        inactiveVehicles: totalVehicles - activeVehicles
      },
      drivers: {
        totalDrivers,
        activeDrivers,
        inactiveDrivers: totalDrivers - activeDrivers
      },
      trips: {
        activeTrips,
        completedTrips,
        totalTrips: activeTrips + completedTrips
      },
      fuel: {
        totalCost: fuelLogs[0]?.totalCost || 0,
        totalQuantity: fuelLogs[0]?.totalQuantity || 0
      },
      maintenance: {
        overdueRecords,
        scheduledRecords,
        totalRecords: overdueRecords + scheduledRecords
      },
      alerts: {
        activeAlerts
      }
    };

    res.json({ success: true, data: { overview } });

  } catch (error: any) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard overview',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/dashboard/activity
router.get('/activity', async (req: Request, res: Response) => {
  try {
    const activeTrips = await Trip.find({ status: 'in-progress' })
      .populate<{ vehicle: IVehicle }>('vehicle', 'plateNumber make model')
      .populate<{ driver: IDriver }>('driver', 'firstName lastName')
      .limit(5)
      .sort({ createdAt: -1 });

    const overdueMaintenances = await Maintenance.find({
      status: 'scheduled',
      scheduledDate: { $lt: new Date() }
    })
      .populate<{ vehicle: IVehicle }>('vehicle', 'plateNumber make model')
      .limit(5)
      .sort({ scheduledDate: 1 });

    const activeAlerts = await Alert.find({ status: 'active' })
      .populate<{ vehicle: IVehicle }>('vehicle', 'plateNumber make model')
      .populate<{ driver: IDriver }>('driver', 'firstName lastName')
      .limit(5)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        activeTrips,
        overdueMaintenances,
        activeAlerts
      }
    });

  } catch (error: any) {
    console.error('Dashboard activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard activity',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
