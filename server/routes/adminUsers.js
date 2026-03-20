import express from 'express';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Company from '../models/Company.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const searchQuery = search ? {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ]
    } : {};

    const admins = await User.find({ role: 'admin', ...searchQuery })
      .select('-password')
      .lean();

    const adminUsers = admins.map(user => ({
      _id: user._id,
      name: user.fullName || user.name,
      email: user.email,
      role: 'admin',
      department: user.department || 'Administration',
      status: user.status === 'active' ? 'active' : 'inactive',
      isActive: user.isActive,
      source: 'User'
    }));

    const approvedEmployees = await Employee.find({ status: 'APPROVED', ...searchQuery })
      .select('-password')
      .lean();

    const employeeUsers = approvedEmployees.map(emp => ({
      _id: emp._id,
      name: emp.fullName,
      email: emp.email,
      role: 'employee',
      department: emp.department,
      status: emp.isActive ? 'active' : 'inactive',
      isActive: emp.isActive,
      source: 'Employee'
    }));

    const approvedCompanies = await Company.find({ status: 'APPROVED', ...searchQuery })
      .lean();

    const companyUsers = approvedCompanies.map(comp => ({
      _id: comp._id,
      name: comp.name,
      email: comp.email,
      role: 'company',
      department: comp.industry || 'N/A',
      status: comp.isActive ? 'active' : 'inactive',
      isActive: comp.isActive,
      source: 'Company'
    }));

    const regularUsers = await User.find({ role: 'user', ...searchQuery })
      .select('-password')
      .lean();

    const userRecords = regularUsers.map(user => ({
      _id: user._id,
      name: user.fullName || user.name,
      email: user.email,
      role: 'user',
      department: user.department || 'N/A',
      status: user.status === 'active' ? 'active' : 'inactive',
      isActive: user.isActive,
      source: 'User'
    }));

    let allUsers = [
      ...adminUsers,
      ...employeeUsers,
      ...companyUsers,
      ...userRecords
    ];

    const total = allUsers.length;

    const sortedUsers = allUsers.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });

    const paginatedUsers = sortedUsers.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      users: paginatedUsers,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Error fetching admin users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
