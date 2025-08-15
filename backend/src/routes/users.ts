import express, { Request, Response, NextFunction } from 'express';
import { User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { userValidations, commonValidations } from '../middleware/validation.js';

const router = express.Router();

// Extend Express Request to type user injected by auth middleware
interface AuthenticatedRequest extends Request {
  user: {
    _id: string;
    role: 'admin' | 'dispatcher' | 'driver' | 'viewer' | string;
  };
}

// Query interface for GET /api/users
interface GetUsersQuery {
  page?: string;
  limit?: string;
  sort?: 'asc' | 'desc';
  sortBy?: string;
  role?: string;
  isActive?: string;
  search?: string;
}

// Params interface for routes with :id
interface IdParams {
  id: string;
}

// =====================
// GET /api/users
router.get(
  '/',
  authenticate,
  authorize('admin', 'dispatcher'),
  commonValidations.pagination,
  async (req: AuthenticatedRequest & { query: GetUsersQuery }, res: Response) => {
    try {
      const {
        page = '1',
        limit = '10',
        sort = 'desc',
        sortBy = 'createdAt',
        role,
        isActive,
        search,
      } = req.query;

      const filter: any = {};

      if (role) filter.role = role;
      if (isActive !== undefined) filter.isActive = isActive === 'true';

      if (search) {
        filter.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { employeeId: { $regex: search, $options: 'i' } },
        ];
      }

      const sortOrder = sort === 'desc' ? -1 : 1;
      const sortObj = { [sortBy]: sortOrder };

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [users, total] = await Promise.all([
        User.find(filter)
          .select('-password')
          .sort(sortObj)
          .skip(skip)
          .limit(parseInt(limit))
          .populate('createdBy', 'firstName lastName email')
          .populate('updatedBy', 'firstName lastName email'),
        User.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / parseInt(limit));
      const hasNextPage = parseInt(page) < totalPages;
      const hasPrevPage = parseInt(page) > 1;

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalUsers: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit),
          },
        },
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching users',
      });
    }
  }
);

// =====================
// GET /api/users/:id
router.get(
  '/:id',
  authenticate,
  userValidations.getById,
  async (req: AuthenticatedRequest & { params: IdParams }, res: Response) => {
    try {
      const { id } = req.params;

      if (
        req.user.role !== 'admin' &&
        req.user.role !== 'dispatcher' &&
        req.user._id.toString() !== id
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own profile.',
        });
      }

      const user = await User.findById(id)
        .select('-password')
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching user',
      });
    }
  }
);

// =====================
// POST /api/users
router.post(
  '/',
  authenticate,
  authorize('admin'),
  userValidations.create,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        firstName,
        lastName,
        email,
        password,
        phone,
        role,
        department,
        employeeId,
      } = req.body;

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists',
        });
      }

      if (employeeId) {
        const existingEmployee = await User.findOne({ employeeId });
        if (existingEmployee) {
          return res.status(400).json({
            success: false,
            message: 'Employee ID already exists',
          });
        }
      }

      const user = new User({
        firstName,
        lastName,
        email: email.toLowerCase(),
        password,
        phone,
        role,
        department,
        employeeId,
        createdBy: req.user._id,
      });

      await user.save();

      const userResponse = await User.findById(user._id)
        .select('-password')
        .populate('createdBy', 'firstName lastName email');

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user: userResponse },
      });
    } catch (error: any) {
      console.error('Create user error:', error);

      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} already exists`,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error creating user',
      });
    }
  }
);

// =====================
// PUT /api/users/:id
router.put(
  '/:id',
  authenticate,
  userValidations.update,
  async (req: AuthenticatedRequest & { params: IdParams }, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const isOwnProfile = req.user._id.toString() === id;
      const isAdmin = req.user.role === 'admin';

      if (!isAdmin && !isOwnProfile) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update your own profile.',
        });
      }

      if (!isAdmin) {
        const allowedFields = ['firstName', 'lastName', 'phone', 'preferences'];
        const updateFields = Object.keys(updates);
        const restrictedFields = updateFields.filter(
          (field) => !allowedFields.includes(field)
        );

        if (restrictedFields.length > 0) {
          return res.status(403).json({
            success: false,
            message: `Access denied. You cannot update: ${restrictedFields.join(
              ', '
            )}`,
          });
        }
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      if (updates.email && updates.email !== user.email) {
        const existingUser = await User.findOne({
          email: updates.email.toLowerCase(),
        });
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: 'Email already exists',
          });
        }
        updates.email = updates.email.toLowerCase();
      }

      if (updates.employeeId && updates.employeeId !== user.employeeId) {
        const existingEmployee = await User.findOne({
          employeeId: updates.employeeId,
        });
        if (existingEmployee) {
          return res.status(400).json({
            success: false,
            message: 'Employee ID already exists',
          });
        }
      }

      updates.updatedBy = req.user._id;

      const updatedUser = await User.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      })
        .select('-password')
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email');

      res.json({
        success: true,
        message: 'User updated successfully',
        data: { user: updatedUser },
      });
    } catch (error: any) {
      console.error('Update user error:', error);

      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} already exists`,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error updating user',
      });
    }
  }
);

// =====================
// DELETE /api/users/:id
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  userValidations.getById,
  async (req: AuthenticatedRequest & { params: IdParams }, res: Response) => {
    try {
      const { id } = req.params;

      if (req.user._id.toString() === id) {
        return res.status(400).json({
          success: false,
          message: 'You cannot delete your own account',
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      user.isActive = false;
      user.updatedBy = req.user._id;
      await user.save();

      res.json({
        success: true,
        message: 'User deactivated successfully',
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting user',
      });
    }
  }
);

// =====================
// PUT /api/users/:id/activate
router.put(
  '/:id/activate',
  authenticate,
  authorize('admin'),
  userValidations.getById,
  async (req: AuthenticatedRequest & { params: IdParams }, res: Response) => {
    try {
      const { id } = req.params;

      const user = await User.findByIdAndUpdate(
        id,
        {
          isActive: true,
          updatedBy: req.user._id,
        },
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.json({
        success: true,
        message: 'User activated successfully',
        data: { user },
      });
    } catch (error) {
      console.error('Activate user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error activating user',
      });
    }
  }
);

// =====================
// PUT /api/users/:id/unlock
router.put(
  '/:id/unlock',
  authenticate,
  authorize('admin'),
  userValidations.getById,
  async (req: AuthenticatedRequest & { params: IdParams }, res: Response) => {
    try {
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Assuming resetLoginAttempts is a method on user schema
      await user.resetLoginAttempts();

      user.updatedBy = req.user._id;
      await user.save();

      res.json({
        success: true,
        message: 'User account unlocked successfully',
      });
    } catch (error) {
      console.error('Unlock user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error unlocking user account',
      });
    }
  }
);

// =====================
// GET /api/users/stats/overview
router.get(
  '/stats/overview',
  authenticate,
  authorize('admin', 'dispatcher'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const stats = await User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
            inactiveUsers: { $sum: { $cond: ['$isActive', 0, 1] } },
            adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
            dispatcherUsers: { $sum: { $cond: [{ $eq: ['$role', 'dispatcher'] }, 1, 0] } },
            driverUsers: { $sum: { $cond: [{ $eq: ['$role', 'driver'] }, 1, 0] } },
            viewerUsers: { $sum: { $cond: [{ $eq: ['$role', 'viewer'] }, 1, 0] } },
          },
        },
      ]);

      const overview = stats[0] || {
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        adminUsers: 0,
        dispatcherUsers: 0,
        driverUsers: 0,
        viewerUsers: 0,
      };

      res.json({
        success: true,
        data: { overview },
      });
    } catch (error) {
      console.error('Get user stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching user statistics',
      });
    }
  }
);

export default router;
