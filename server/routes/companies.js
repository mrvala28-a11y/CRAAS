import express from 'express';
import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';
import {
  registerCompany,
  loginCompany,
  getCompanyProfile,
  getPendingRequests,
  getAllCompanies,
  approveCompany,
  rejectCompany,
  deleteCompany,
  toggleCompanyStatus,
  getCompanyById,
  updateCompany
} from '../controllers/companyController.js';

const router = express.Router();

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'company') {
      return res.status(401).json({ message: 'Invalid token type' });
    }

    const company = await Company.findById(decoded.id);
    if (!company) {
      return res.status(401).json({ message: 'Company not found' });
    }

    req.companyId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    req.adminId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

router.post('/register', registerCompany);
router.post('/login', loginCompany);
router.get('/profile', authMiddleware, getCompanyProfile);

router.get('/admin/requests', adminMiddleware, getPendingRequests);
router.get('/admin/companies', adminMiddleware, getAllCompanies);
router.get('/admin/company/:id', adminMiddleware, getCompanyById);
router.put('/admin/company/:id', adminMiddleware, updateCompany);
router.put('/admin/approve/:id', adminMiddleware, approveCompany);
router.put('/admin/reject/:id', adminMiddleware, rejectCompany);
router.delete('/admin/delete/:id', adminMiddleware, deleteCompany);
router.patch('/admin/toggle-status/:id', adminMiddleware, toggleCompanyStatus);

export default router;
