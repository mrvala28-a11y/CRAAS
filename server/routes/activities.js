import express from 'express';
import { 
  getActivityLogs, 
  getMyActivityLogs,
  getActivityStats,
  getDashboardStats
} from '../controllers/activityController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/my-activity', getMyActivityLogs);
router.get('/stats', getActivityStats);
router.get('/dashboard', getDashboardStats);
router.get('/', authorize('admin'), getActivityLogs);

export default router;
