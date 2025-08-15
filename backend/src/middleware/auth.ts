import jwt, { JwtPayload } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { User, Vehicle } from '../models';
import config from '../config/config';
import { IUser } from '../models/User'; // Make sure this interface exists

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: IUser | null;
    }
  }
}

// Define token payload interface
interface TokenPayload extends JwtPayload {
  userId: string;
}

// Generate JWT token
export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRE,
  });
};

// Verify JWT token
export const verifyToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, config.JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// Authentication middleware
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format.',
      });
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user || !user.isActive || user.isLocked) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid user state.',
      });
    }

    req.user = user as IUser;
    next();
  } catch (error: any) {
    console.error('Authentication error:', error);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired.' });
    }

    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Optional authentication middleware
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      req.user = null;
      return next();
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');
    req.user = user && user.isActive && !user.isLocked ? (user as IUser) : null;
    next();
  } catch {
    req.user = null;
    next();
  }
};

// Role-based authorization middleware
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: req.user
          ? `Access denied. Required role: ${roles.join(' or ')}`
          : 'Authentication required.',
      });
    }

    next();
  };
};

// Owner or admin authorization
export const authorizeOwnerOrAdmin = (resourceUserField = 'userId') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (req.user.role === 'admin') return next();

    const resourceUserId = req.params[resourceUserField] || req.body[resourceUserField];
    if (req.user._id.toString() === resourceUserId) return next();

    return res.status(403).json({
      success: false,
      message: 'Access denied. You can only access your own resources.',
    });
  };
};



// Vehicle access authorization
export const authorizeVehicleAccess = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (req.user.role === 'admin') return next();

    const vehicleId = req.params.vehicleId || req.params.id;
    if (!vehicleId) {
      return res.status(400).json({ success: false, message: 'Vehicle ID is required.' });
    }

    if (req.user.role === 'driver') {
      const vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ success: false, message: 'Vehicle not found.' });
      }

      if (vehicle.assignedDriver?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your assigned vehicle.',
        });
      }
    }

    next();
  } catch (error) {
    console.error('Vehicle authorization error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Log authentication events
export const logAuthEvent = (event: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        console.log(`🔐 Auth Event: ${event} - User: ${req.user?.email || req.body?.email || 'Unknown'} - IP: ${req.ip}`);
      } else {
        console.log(`❌ Auth Failed: ${event} - Email: ${req.body?.email || 'Unknown'} - IP: ${req.ip} - Status: ${res.statusCode}`);
      }
    });
    next();
  };
};

// Export all
export default {
  generateToken,
  verifyToken,
  authenticate,
  optionalAuth,
  authorize,
  authorizeOwnerOrAdmin,
  authorizeVehicleAccess,
  logAuthEvent,
};