import jwt from 'jsonwebtoken';
import Employee from '../models/Employee.js';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const generateToken = (id) => {
  return jwt.sign({ id, type: 'employee' }, JWT_SECRET, { expiresIn: '30d' });
};

export const registerEmployee = async (req, res) => {
  try {
    const { fullName, email, phone, department, designation, password } = req.body;

    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const employee = await Employee.create({
      fullName,
      email,
      phone,
      department,
      designation,
      password,
      status: 'PENDING'
    });

    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('employee_registered', {
        employee: {
          _id: employee._id,
          fullName: employee.fullName,
          email: employee.email,
          phone: employee.phone,
          department: employee.department,
          designation: employee.designation,
          status: employee.status,
          createdAt: employee.createdAt
        }
      });
    }

    res.status(201).json({
      message: 'Registration successful! Your request is pending approval.',
      employee: {
        _id: employee._id,
        fullName: employee.fullName,
        email: employee.email,
        status: employee.status
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

export const loginEmployee = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const employee = await Employee.findOne({ email }).select('+password');

    if (!employee) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (employee.status === 'PENDING') {
      return res.status(403).json({ 
        message: 'Your account is pending approval. Please wait for admin to approve your registration.',
        status: 'PENDING'
      });
    }

    if (employee.status === 'REJECTED') {
      return res.status(403).json({ 
        message: 'Your registration has been rejected.',
        status: 'REJECTED',
        rejectionReason: employee.rejectionReason
      });
    }

    if (employee.status === 'DELETED') {
      return res.status(403).json({ 
        message: 'Your account has been deleted.',
        status: 'DELETED'
      });
    }

    const isMatch = await employee.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    employee.lastLogin = new Date();
    await employee.save();

    const token = generateToken(employee._id);

    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('employee_login', {
        employee: {
          _id: employee._id,
          fullName: employee.fullName,
          email: employee.email
        }
      });
    }

    res.json({
      token,
      employee: {
        _id: employee._id,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        status: employee.status
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

export const getEmployeeProfile = async (req, res) => {
  try {
    const employee = await Employee.findById(req.employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

export const getEmployeeStatus = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const employee = await Employee.findOne({ email });
    if (!employee) {
      return res.status(404).json({ message: 'No employee found with this email' });
    }

    res.json({
      status: employee.status,
      rejectionReason: employee.rejectionReason,
      fullName: employee.fullName
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching status', error: error.message });
  }
};

export const getPendingEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ status: 'PENDING' }).sort({ createdAt: -1 });
    res.json({ employees });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error: error.message });
  }
};

export const getAllEmployees = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    
    const query = {
      status: { $in: ['APPROVED', 'REJECTED'] }
    };

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      employees,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error: error.message });
  }
};

export const approveEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("Approve ID:", id);

    if (!id) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    employee.status = "APPROVED";
    await employee.save();

    res.json({
      message: "Employee approved successfully",
      employee
    });

  } catch (error) {
    console.error("Approve Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

export const rejectEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    employee.status = 'REJECTED';
    employee.rejectionReason = reason || 'Your registration has been rejected.';
    await employee.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`employee_${employee._id}`).emit('employee_rejected', {
        message: 'Your registration has been rejected.',
        reason: employee.rejectionReason,
        employee: {
          _id: employee._id,
          fullName: employee.fullName,
          email: employee.email
        }
      });
    }

    res.json({ message: 'Employee rejected', employee });
  } catch (error) {
    console.error('Reject error:', error);
    res.status(500).json({ message: 'Error rejecting employee', error: error.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    employee.status = 'DELETED';
    await employee.save();

    await User.deleteOne({ email: employee.email });

    const io = req.app.get('io');
    if (io) {
      io.to(`employee_${employee._id}`).emit('employee_deleted', {
        message: 'Your account has been deleted by admin.',
        employee: {
          _id: employee._id,
          fullName: employee.fullName,
          email: employee.email
        }
      });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting employee', error: error.message });
  }
};

export const logoutEmployee = async (req, res) => {
  try {
    const { id } = req.employeeId;
    
    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('employee_logout', {
        employeeId: id
      });
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error logging out', error: error.message });
  }
};
