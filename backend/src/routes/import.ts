import { Router } from 'express';
import { importVehicles } from '../controllers/import';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/vehicles', protect, importVehicles);

export default router;
