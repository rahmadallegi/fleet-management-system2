import express, { Request, Response, NextFunction } from 'express';
import { Vehicle, Driver } from '../models/index.js';
import { authenticate, authorize, authorizeVehicleAccess } from '../middleware/auth.js';
import { vehicleValidations, commonValidations } from '../middleware/validation.js';

const router = express.Router();

// Extend Express Request interface for authenticated user info
interface AuthenticatedRequest extends Request {
  user: {
    _id: string;
    role: string;
  };
}

// Query parameters interface for GET /api/vehicles
interface VehicleQuery {
  page?: string;
  limit?: string;
  sort?: string;
  sortBy?: string;
  status?: string;
  availability?: string;
  type?: string;
  make?: string;
  search?: string;
}

// Params interface for routes with :id
interface IdParam {
  id: string;
}

// Body interface for assigning driver
interface AssignDriverBody {
  driverId: string;
}

// Body interface for updating status
interface UpdateStatusBody {
  status?: string;
  availability?: string;
}

// GET /api/vehicles
router.get(
  '/',
  authenticate,
  commonValidations.pagination,
  async (req: AuthenticatedRequest & { query: VehicleQuery }, res: Response) => {
    try {
      const {
        page = '1',
        limit = '10',
        sort = 'desc',
        sortBy = 'createdAt',
        status,
        availability,
        type,
        make,
        search,
      } = req.query;

      // Build filter object
      const filter: any = {};

      // Role-based filtering
      if (req.user.role === 'driver') {
        filter.assignedDriver = req.user._id;
      }

      if (status) filter.status = status;
      if (availability) filter.availability = availability;
      if (type) filter.type = type;
      if (make) filter.make = { $regex: make, $options: 'i' };

      if (search) {
        filter.$or = [
          { plateNumber: { $regex: search, $options: 'i' } },
          { make: { $regex: search, $options: 'i' } },
          { model: { $regex: search, $options: 'i' } },
          { vin: { $regex: search, $options: 'i' } },
        ];
      }

      // Sort object
      const sortOrder = sort === 'desc' ? -1 : 1;
      const sortObj = { [sortBy]: sortOrder };

      // Pagination calculation
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const skip = (pageNum - 1) * limitNum;

      // Execute query
      const [vehicles, total] = await Promise.all([
        Vehicle.find(filter)
          .sort(sortObj)
          .skip(skip)
          .limit(limitNum)
          .populate('assignedDriver', 'firstName lastName email phone')
          .populate('createdBy', 'firstName lastName email')
          .populate('updatedBy', 'firstName lastName email'),
        Vehicle.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limitNum);
      const hasNextPage = pageNum < totalPages;
      const hasPrevPage = pageNum > 1;

      res.json({
        success: true,
        data: {
          vehicles,
          pagination: {
            currentPage: pageNum,
            totalPages,
            totalVehicles: total,
            hasNextPage,
            hasPrevPage,
            limit: limitNum,
          },
        },
      });
    } catch (error: any) {
      console.error('Get vehicles error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching vehicles',
      });
    }
  }
);

// GET /api/vehicles/available
router.get(
  '/available',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (_req: Request, res: Response) => {
    try {
      const vehicles = await Vehicle.findAvailable()
        .populate('assignedDriver', 'firstName lastName email')
        .sort({ plateNumber: 1 });

      res.json({
        success: true,
        data: { vehicles },
      });
    } catch (error: any) {
      console.error('Get available vehicles error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching available vehicles',
      });
    }
  }
);

// GET /api/vehicles/:id
router.get(
  '/:id',
  authenticate,
  authorizeVehicleAccess,
  async (req: AuthenticatedRequest & { params: IdParam }, res: Response) => {
    try {
      const { id } = req.params;

      const vehicle = await Vehicle.findById(id)
        .populate('assignedDriver', 'firstName lastName email phone license')
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email');

      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      res.json({
        success: true,
        data: { vehicle },
      });
    } catch (error: any) {
      console.error('Get vehicle error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching vehicle',
      });
    }
  }
);

// POST /api/vehicles
router.post(
  '/',
  authenticate,
  authorize('admin', 'dispatcher'),
  vehicleValidations.create,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const vehicleData = {
        ...req.body,
        createdBy: req.user._id,
      };

      const existingVehicle = await Vehicle.findOne({
        plateNumber: vehicleData.plateNumber.toUpperCase(),
      });

      if (existingVehicle) {
        return res.status(400).json({
          success: false,
          message: 'Vehicle with this plate number already exists',
        });
      }

      if (vehicleData.vin) {
        const existingVin = await Vehicle.findOne({
          vin: vehicleData.vin.toUpperCase(),
        });
        if (existingVin) {
          return res.status(400).json({
            success: false,
            message: 'Vehicle with this VIN already exists',
          });
        }
      }

      const vehicle = new Vehicle(vehicleData);
      await vehicle.save();

      const populatedVehicle = await Vehicle.findById(vehicle._id)
        .populate('assignedDriver', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName email');

      res.status(201).json({
        success: true,
        message: 'Vehicle created successfully',
        data: { vehicle: populatedVehicle },
      });
    } catch (error: any) {
      console.error('Create vehicle error:', error);

      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} already exists`,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error creating vehicle',
      });
    }
  }
);

// PUT /api/vehicles/:id
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'dispatcher'),
  vehicleValidations.update,
  async (req: AuthenticatedRequest & { params: IdParam }, res: Response) => {
    try {
      const { id } = req.params;
      const updates = {
        ...req.body,
        updatedBy: req.user._id,
      };

      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      if (updates.plateNumber && updates.plateNumber.toUpperCase() !== vehicle.plateNumber) {
        const existingVehicle = await Vehicle.findOne({
          plateNumber: updates.plateNumber.toUpperCase(),
        });
        if (existingVehicle) {
          return res.status(400).json({
            success: false,
            message: 'Plate number already exists',
          });
        }
      }

      if (updates.vin && updates.vin.toUpperCase() !== vehicle.vin) {
        const existingVin = await Vehicle.findOne({ vin: updates.vin.toUpperCase() });
        if (existingVin) {
          return res.status(400).json({
            success: false,
            message: 'VIN already exists',
          });
        }
      }

      const updatedVehicle = await Vehicle.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      })
        .populate('assignedDriver', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email');

      res.json({
        success: true,
        message: 'Vehicle updated successfully',
        data: { vehicle: updatedVehicle },
      });
    } catch (error: any) {
      console.error('Update vehicle error:', error);

      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} already exists`,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error updating vehicle',
      });
    }
  }
);

// DELETE /api/vehicles/:id
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  async (req: AuthenticatedRequest & { params: IdParam }, res: Response) => {
    try {
      const { id } = req.params;

      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      // TODO: check active trips assigned to this vehicle

      vehicle.status = 'retired';
      vehicle.availability = 'out-of-service';
      vehicle.assignedDriver = null;
      vehicle.updatedBy = req.user._id;
      await vehicle.save();

      res.json({
        success: true,
        message: 'Vehicle retired successfully',
      });
    } catch (error: any) {
      console.error('Delete vehicle error:', error);
      res.status(500).json({
        success: false,
        message: 'Error retiring vehicle',
      });
    }
  }
);

// PUT /api/vehicles/:id/assign-driver
router.put(
  '/:id/assign-driver',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (
    req: AuthenticatedRequest & { params: IdParam; body: AssignDriverBody },
    res: Response
  ) => {
    try {
      const { id } = req.params;
      const { driverId } = req.body;

      if (!driverId) {
        return res.status(400).json({
          success: false,
          message: 'Driver ID is required',
        });
      }

      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      const driver = await Driver.findById(driverId);
      if (!driver) {
        return res.status(404).json({
          success: false,
          message: 'Driver not found',
        });
      }

      if (driver.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Driver is not active',
        });
      }

      const existingAssignment = await Vehicle.findOne({
        assignedDriver: driverId,
        _id: { $ne: id },
      });

      if (existingAssignment) {
        return res.status(400).json({
          success: false,
          message: 'Driver is already assigned to another vehicle',
        });
      }

      vehicle.assignedDriver = driverId;
      vehicle.updatedBy = req.user._id;
      await vehicle.save();

      const updatedVehicle = await Vehicle.findById(id).populate(
        'assignedDriver',
        'firstName lastName email phone'
      );

      res.json({
        success: true,
        message: 'Driver assigned successfully',
        data: { vehicle: updatedVehicle },
      });
    } catch (error: any) {
      console.error('Assign driver error:', error);
      res.status(500).json({
        success: false,
        message: 'Error assigning driver',
      });
    }
  }
);

// PUT /api/vehicles/:id/unassign-driver
router.put(
  '/:id/unassign-driver',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: AuthenticatedRequest & { params: IdParam }, res: Response) => {
    try {
      const { id } = req.params;

      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      if (!vehicle.assignedDriver) {
        return res.status(400).json({
          success: false,
          message: 'No driver is currently assigned to this vehicle',
        });
      }

      // TODO: check if vehicle is on active trip

      vehicle.assignedDriver = null;
      vehicle.updatedBy = req.user._id;
      await vehicle.save();

      res.json({
        success: true,
        message: 'Driver unassigned successfully',
      });
    } catch (error: any) {
      console.error('Unassign driver error:', error);
      res.status(500).json({
        success: false,
        message: 'Error unassigning driver',
      });
    }
  }
);

// PUT /api/vehicles/:id/status
router.put(
  '/:id/status',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (
    req: AuthenticatedRequest & { params: IdParam; body: UpdateStatusBody },
    res: Response
  ) => {
    try {
      const { id } = req.params;
      const { status, availability } = req.body;

      if (!status && !availability) {
        return res.status(400).json({
          success: false,
          message: 'Status or availability is required',
        });
      }

      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      if (status) vehicle.status = status;
      if (availability) vehicle.availability = availability;
      vehicle.updatedBy = req.user._id;

      await vehicle.save();

      const updatedVehicle = await Vehicle.findById(id).populate(
        'assignedDriver',
        'firstName lastName email'
      );

      res.json({
        success: true,
        message: 'Vehicle status updated successfully',
        data: { vehicle: updatedVehicle },
      });
    } catch (error: any) {
      console.error('Update vehicle status error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating vehicle status',
      });
    }
  }
);

// GET /api/vehicles/stats/overview
router.get(
  '/stats/overview',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (_req: Request, res: Response) => {
    try {
      const stats = await Vehicle.aggregate([
        {
          $group: {
            _id: null,
            totalVehicles: { $sum: 1 },
            activeVehicles: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
            availableVehicles: { $sum: { $cond: [{ $eq: ['$availability', 'available'] }, 1, 0] } },
            inUseVehicles: { $sum: { $cond: [{ $eq: ['$availability', 'in-use'] }, 1, 0] } },
            maintenanceVehicles: { $sum: { $cond: [{ $eq: ['$availability', 'maintenance'] }, 1, 0] } },
            outOfServiceVehicles: { $sum: { $cond: [{ $eq: ['$availability', 'out-of-service'] }, 1, 0] } },
            assignedVehicles: { $sum: { $cond: [{ $ne: ['$assignedDriver', null] }, 1, 0] } },
          },
        },
      ]);

      const overview = stats[0] || {
        totalVehicles: 0,
        activeVehicles: 0,
        availableVehicles: 0,
        inUseVehicles: 0,
        maintenanceVehicles: 0,
        outOfServiceVehicles: 0,
        assignedVehicles: 0,
      };

      res.json({
        success: true,
        data: { overview },
      });
    } catch (error: any) {
      console.error('Get vehicle stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching vehicle statistics',
      });
    }
  }
);

export default router;
