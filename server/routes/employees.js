import express from 'express';
import jwt from 'jsonwebtoken';
import { 
  registerEmployee, 
  loginEmployee, 
  getEmployeeProfile,
  getEmployeeStatus,
  getPendingEmployees,
  getAllEmployees,
  approveEmployee,
  rejectEmployee,
  deleteEmployee,
  logoutEmployee
} from '../controllers/employeeController.js';
import Employee from '../models/Employee.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const protectEmployee = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    if (decoded.type !== 'employee') {
      return res.status(401).json({ message: 'Invalid token type' });
    }

    const employee = await Employee.findById(decoded.id);
    if (!employee) {
      return res.status(401).json({ message: 'Employee not found' });
    }

    req.employeeId = decoded.id;
    req.employee = employee;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized' });
  }
};

router.post('/register', registerEmployee);
router.post('/login', loginEmployee);
router.get('/status', getEmployeeStatus);

router.use(protectEmployee);
router.get('/profile', getEmployeeProfile);
router.post('/logout', logoutEmployee);

export default router;
