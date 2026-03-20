import express from 'express';
import { 
  getPendingEmployees,
  getAllEmployees,
  approveEmployee,
  rejectEmployee,
  deleteEmployee
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/pending', getPendingEmployees);
router.get('/all', getAllEmployees);
router.put('/approve/:id', approveEmployee);
router.put('/reject/:id', rejectEmployee);
router.delete('/delete/:id', deleteEmployee);

export default router;
