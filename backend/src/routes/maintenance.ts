import express, { Request, Response, NextFunction } from 'express';
import { Maintenance, Vehicle } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { maintenanceValidations, commonValidations } from '../middleware/validation.js';

const router = express.Router();

// Extend Express Request to include authenticated user info
interface AuthenticatedRequest extends Request {
  user: {
    _id: string;
    role: string;
    // add more user properties if needed
  };
}

// Query types for pagination and filters
interface MaintenanceQuery {
  page?: string;
  limit?: string;
  sort?: 'asc' | 'desc';
  sortBy?: string;
  vehicle?: string;
  status?: string;
  type?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  days?: string;
}

// Params for routes with :id or :vehicleId
interface IdParam {
  id: string;
}

interface VehicleIdParam {
  vehicleId: string;
}

// -------------------- Routes --------------------

// GET /api/maintenance
router.get(
  '/',
  authenticate,
  authorize('admin', 'dispatcher'),
  commonValidations.pagination,
  async (req: AuthenticatedRequest & { query: MaintenanceQuery }, res: Response) => {
    try {
      const {
        page = '1',
        limit = '10',
        sort = 'desc',
        sortBy = 'scheduledDate',
        vehicle,
        status,
        type,
        priority,
        startDate,
        endDate,
      } = req.query;

      const filter: any = {};

      if (vehicle) filter.vehicle = vehicle;
      if (status) filter.status = status;
      if (type) filter.type = type;
      if (priority) filter.priority = priority;

      if (startDate || endDate) {
        filter.scheduledDate = {};
        if (startDate) filter.scheduledDate.$gte = new Date(startDate);
        if (endDate) filter.scheduledDate.$lte = new Date(endDate);
      }

      const sortOrder = sort === 'desc' ? -1 : 1;
      const sortObj = { [sortBy]: sortOrder };

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [maintenanceRecords, total] = await Promise.all([
        Maintenance.find(filter)
          .sort(sortObj)
          .skip(skip)
          .limit(parseInt(limit))
          .populate('vehicle', 'plateNumber make model type status')
          .populate('createdBy', 'firstName lastName email')
          .populate('updatedBy', 'firstName lastName email')
          .populate('approval.approvedBy', 'firstName lastName email'),
        Maintenance.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / parseInt(limit));
      const hasNextPage = parseInt(page) < totalPages;
      const hasPrevPage = parseInt(page) > 1;

      res.json({
        success: true,
        data: {
          maintenanceRecords,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalRecords: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit),
          },
        },
      });
    } catch (error) {
      console.error('Get maintenance records error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching maintenance records',
      });
    }
  }
);

// GET /api/maintenance/overdue
router.get(
  '/overdue',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (_req: Request, res: Response) => {
    try {
      const overdueRecords = await Maintenance.findOverdue()
        .populate('vehicle', 'plateNumber make model type')
        .sort({ scheduledDate: 1 });

      res.json({
        success: true,
        data: { maintenanceRecords: overdueRecords },
      });
    } catch (error) {
      console.error('Get overdue maintenance error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching overdue maintenance records',
      });
    }
  }
);

// GET /api/maintenance/upcoming
router.get(
  '/upcoming',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: Request<{}, {}, {}, { days?: string }>, res: Response) => {
    try {
      const days = req.query.days ? parseInt(req.query.days) : 30;

      const upcomingRecords = await Maintenance.findUpcoming(days)
        .populate('vehicle', 'plateNumber make model type')
        .sort({ scheduledDate: 1 });

      res.json({
        success: true,
        data: { maintenanceRecords: upcomingRecords },
      });
    } catch (error) {
      console.error('Get upcoming maintenance error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching upcoming maintenance records',
      });
    }
  }
);

// GET /api/maintenance/:id
router.get(
  '/:id',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: Request<IdParam>, res: Response) => {
    try {
      const { id } = req.params;

      const maintenanceRecord = await Maintenance.findById(id)
        .populate('vehicle', 'plateNumber make model type status odometer')
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email')
        .populate('approval.approvedBy', 'firstName lastName email');

      if (!maintenanceRecord) {
        return res.status(404).json({
          success: false,
          message: 'Maintenance record not found',
        });
      }

      res.json({
        success: true,
        data: { maintenanceRecord },
      });
    } catch (error) {
      console.error('Get maintenance record error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching maintenance record',
      });
    }
  }
);

// POST /api/maintenance
router.post(
  '/',
  authenticate,
  authorize('admin', 'dispatcher'),
  maintenanceValidations.create,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const maintenanceData = {
        ...req.body,
        createdBy: req.user._id,
      };

      const vehicle = await Vehicle.findById(maintenanceData.vehicle);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      const conflictingMaintenance = await Maintenance.find({
        vehicle: maintenanceData.vehicle,
        status: { $in: ['scheduled', 'in-progress'] },
        scheduledDate: {
          $gte: new Date(maintenanceData.scheduledDate),
          $lt: new Date(new Date(maintenanceData.scheduledDate).getTime() + 24 * 60 * 60 * 1000),
        },
      });

      if (conflictingMaintenance.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Vehicle already has maintenance scheduled for this date',
          conflicts: conflictingMaintenance.map((m: any) => ({
            type: m.type,
            scheduledDate: m.scheduledDate,
          })),
        });
      }

      const maintenanceRecord = new Maintenance(maintenanceData);
      await maintenanceRecord.save();

      const populatedRecord = await Maintenance.findById(maintenanceRecord._id)
        .populate('vehicle', 'plateNumber make model type')
        .populate('createdBy', 'firstName lastName email');

      res.status(201).json({
        success: true,
        message: 'Maintenance record created successfully',
        data: { maintenanceRecord: populatedRecord },
      });
    } catch (error) {
      console.error('Create maintenance record error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating maintenance record',
      });
    }
  }
);

// PUT /api/maintenance/:id
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: AuthenticatedRequest & Request<IdParam>, res: Response) => {
    try {
      const { id } = req.params;
      const updates = {
        ...req.body,
        updatedBy: req.user._id,
      };

      const maintenanceRecord = await Maintenance.findById(id);
      if (!maintenanceRecord) {
        return res.status(404).json({
          success: false,
          message: 'Maintenance record not found',
        });
      }

      if (maintenanceRecord.status === 'completed' && req.user.role !== 'admin') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update completed maintenance record',
        });
      }

      const updatedRecord = await Maintenance.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      })
        .populate('vehicle', 'plateNumber make model type')
        .populate('updatedBy', 'firstName lastName email');

      res.json({
        success: true,
        message: 'Maintenance record updated successfully',
        data: { maintenanceRecord: updatedRecord },
      });
    } catch (error) {
      console.error('Update maintenance record error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating maintenance record',
      });
    }
  }
);

// PUT /api/maintenance/:id/start
router.put(
  '/:id/start',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: AuthenticatedRequest & Request<IdParam, {}, { vehicleConditionBefore?: string }>, res: Response) => {
    try {
      const { id } = req.params;
      const { vehicleConditionBefore } = req.body;

      const maintenanceRecord = await Maintenance.findById(id);
      if (!maintenanceRecord) {
        return res.status(404).json({
          success: false,
          message: 'Maintenance record not found',
        });
      }

      if (maintenanceRecord.status !== 'scheduled') {
        return res.status(400).json({
          success: false,
          message: 'Maintenance cannot be started. Current status: ' + maintenanceRecord.status,
        });
      }

      maintenanceRecord.status = 'in-progress';
      maintenanceRecord.actualWork.startDate = new Date();

      if (vehicleConditionBefore) {
        maintenanceRecord.vehicleCondition.before = vehicleConditionBefore;
      }

      maintenanceRecord.updatedBy = req.user._id;
      await maintenanceRecord.save();

      await Vehicle.findByIdAndUpdate(maintenanceRecord.vehicle, {
        status: 'maintenance',
        availability: 'maintenance',
      });

      res.json({
        success: true,
        message: 'Maintenance work started successfully',
      });
    } catch (error) {
      console.error('Start maintenance error:', error);
      res.status(500).json({
        success: false,
        message: 'Error starting maintenance work',
      });
    }
  }
);

// PUT /api/maintenance/:id/complete
router.put(
  '/:id/complete',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (
    req: AuthenticatedRequest &
      Request<
        IdParam,
        {},
        {
          workPerformed?: string;
          findings?: string;
          recommendations?: string;
          vehicleConditionAfter?: string;
          inspection?: Record<string, any>;
        }
      >,
    res: Response
  ) => {
    try {
      const { id } = req.params;
      const { workPerformed, findings, recommendations, vehicleConditionAfter, inspection } = req.body;

      const maintenanceRecord = await Maintenance.findById(id);
      if (!maintenanceRecord) {
        return res.status(404).json({
          success: false,
          message: 'Maintenance record not found',
        });
      }

      if (maintenanceRecord.status !== 'in-progress') {
        return res.status(400).json({
          success: false,
          message: 'Maintenance cannot be completed. Current status: ' + maintenanceRecord.status,
        });
      }

      maintenanceRecord.status = 'completed';
      maintenanceRecord.actualWork.endDate = new Date();

      if (workPerformed) maintenanceRecord.actualWork.workPerformed = workPerformed;
      if (findings) maintenanceRecord.actualWork.findings = findings;
      if (recommendations) maintenanceRecord.actualWork.recommendations = recommendations;
      if (vehicleConditionAfter) maintenanceRecord.vehicleCondition.after = vehicleConditionAfter;
      if (inspection) maintenanceRecord.inspection = { ...maintenanceRecord.inspection, ...inspection };

      maintenanceRecord.updatedBy = req.user._id;
      await maintenanceRecord.save();

      await Vehicle.findByIdAndUpdate(maintenanceRecord.vehicle, {
        status: 'active',
        availability: 'available',
      });

      res.json({
        success: true,
        message: 'Maintenance work completed successfully',
      });
    } catch (error) {
      console.error('Complete maintenance error:', error);
      res.status(500).json({
        success: false,
        message: 'Error completing maintenance work',
      });
    }
  }
);

// PUT /api/maintenance/:id/approve
router.put(
  '/:id/approve',
  authenticate,
  authorize('admin'),
  async (req: AuthenticatedRequest & Request<IdParam, {}, { comments?: string }>, res: Response) => {
    try {
      const { id } = req.params;
      const { comments } = req.body;

      const maintenanceRecord = await Maintenance.findById(id);
      if (!maintenanceRecord) {
        return res.status(404).json({
          success: false,
          message: 'Maintenance record not found',
        });
      }

      maintenanceRecord.approval.approved = true;
      maintenanceRecord.approval.approvedBy = req.user._id;
      maintenanceRecord.approval.approvedAt = new Date();
      if (comments) maintenanceRecord.approval.comments = comments;
      maintenanceRecord.updatedBy = req.user._id;

      await maintenanceRecord.save();

      res.json({
        success: true,
        message: 'Maintenance record approved successfully',
      });
    } catch (error) {
      console.error('Approve maintenance error:', error);
      res.status(500).json({
        success: false,
        message: 'Error approving maintenance record',
      });
    }
  }
);

// GET /api/maintenance/vehicle/:vehicleId/history
router.get(
  '/vehicle/:vehicleId/history',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: Request<VehicleIdParam, {}, {}, { status?: string }>, res: Response) => {
    try {
      const { vehicleId } = req.params;
      const { status } = req.query;

      const history = await Maintenance.findByVehicle(vehicleId, status)
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email');

      res.json({
        success: true,
        data: { maintenanceHistory: history },
      });
    } catch (error) {
      console.error('Get maintenance history error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching maintenance history',
      });
    }
  }
);

// GET /api/maintenance/stats/overview
router.get(
  '/stats/overview',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: Request<{}, {}, {}, { startDate?: string; endDate?: string }>, res: Response) => {
    try {
      const { startDate, endDate } = req.query;

      const matchStage: any = {};
      if (startDate || endDate) {
        matchStage.scheduledDate = {};
        if (startDate) matchStage.scheduledDate.$gte = new Date(startDate);
        if (endDate) matchStage.scheduledDate.$lte = new Date(endDate);
      }

      const stats = await Maintenance.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalRecords: { $sum: 1 },
            scheduledRecords: { $sum: { $cond: [{ $eq: ['$status', 'scheduled'] }, 1, 0] } },
            inProgressRecords: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
            completedRecords: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
            overdueRecords: { $sum: { $cond: [{ $eq: ['$status', 'overdue'] }, 1, 0] } },
            totalCost: { $sum: '$costs.total' },
            avgCost: { $avg: '$costs.total' },
            approvedRecords: { $sum: { $cond: ['$approval.approved', 1, 0] } },
          },
        },
      ]);

      const overview = stats[0] || {
        totalRecords: 0,
        scheduledRecords: 0,
        inProgressRecords: 0,
        completedRecords: 0,
        overdueRecords: 0,
        totalCost: 0,
        avgCost: 0,
        approvedRecords: 0,
      };

      res.json({
        success: true,
        data: { overview },
      });
    } catch (error) {
      console.error('Get maintenance stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching maintenance statistics',
      });
    }
  }
);

export default router;
