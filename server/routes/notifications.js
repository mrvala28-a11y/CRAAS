import express from 'express';
import { 
  getNotifications, 
  getUnreadNotifications,
  createNotification, 
  markAsRead, 
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getNotifications)
  .post(authorize('admin'), createNotification)
  .delete(clearAllNotifications);

router.get('/unread', getUnreadNotifications);
router.post('/create', authorize('admin'), createNotification);
router.put('/mark-all-read', markAllAsRead);
router.put('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

export default router;
