import Company from '../models/Company.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id, type: 'company' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

export const registerCompany = async (req, res) => {
  try {
    const { name, email, phone, address, industry, size, gst, owner, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existingCompany = await Company.findOne({ email });
    if (existingCompany) {
      return res.status(400).json({ message: 'Company with this email already exists' });
    }

    const company = await Company.create({
      name,
      email,
      phone,
      address,
      industry,
      size,
      gst,
      owner,
      password,
      status: 'PENDING'
    });

    const io = req.app.get('io');
    io.emit('company_registered', {
      company: company.toJSON(),
      message: 'New company registration request'
    });

    io.emit('newNotification', {
      type: 'company_registration',
      title: 'New Company Registration',
      message: `${name} has submitted a registration request`,
      companyId: company._id,
      createdAt: new Date()
    });

    res.status(201).json({
      message: 'Registration successful! Your request is pending approval.',
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const company = await Company.findOne({ email });
    if (!company) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await company.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (company.status === 'PENDING') {
      return res.status(403).json({ 
        message: 'Your account is pending approval. Please wait for admin to approve.',
        status: 'PENDING'
      });
    }

    if (company.status === 'REJECTED') {
      return res.status(403).json({ 
        message: 'Your registration has been rejected.',
        status: 'REJECTED',
        reason: company.rejectionReason
      });
    }

    if (!company.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated' });
    }

    const token = generateToken(company._id);

    res.json({
      message: 'Login successful',
      token,
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findById(req.companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json({ company });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await Company.find({ status: 'PENDING' }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllCompanies = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { owner: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const total = await Company.countDocuments(query);
    const companies = await Company.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      companies,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (company.status !== 'PENDING') {
      return res.status(400).json({ message: 'Company is not in pending status' });
    }

    company.status = 'APPROVED';
    company.updatedAt = new Date();
    await company.save();

    const io = req.app.get('io');
    
    io.to(`company_${company._id}`).emit('company_approved', {
      company: company.toJSON(),
      message: 'Your registration has been approved! You can now login.'
    });

    io.emit('newNotification', {
      type: 'company_approved',
      title: 'Company Approved',
      message: `${company.name} has been approved`,
      companyId: company._id,
      createdAt: new Date()
    });

    io.to('admin_room').emit('user_updated', {
      message: 'New company approved'
    });

    res.json({
      message: 'Company approved successfully',
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectCompany = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    company.status = 'REJECTED';
    company.rejectionReason = reason || 'Your registration was rejected';
    company.updatedAt = new Date();
    await company.save();

    const io = req.app.get('io');
    
    io.to(`company_${company._id}`).emit('company_rejected', {
      company: company.toJSON(),
      message: reason || 'Your registration has been rejected',
      reason: reason
    });

    io.emit('newNotification', {
      type: 'company_rejected',
      title: 'Company Rejected',
      message: `${company.name} has been rejected`,
      companyId: company._id,
      createdAt: new Date()
    });

    res.json({
      message: 'Company rejected',
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const companyName = company.name;
    await Company.findByIdAndDelete(req.params.id);

    const io = req.app.get('io');
    
    io.to(`company_${req.params.id}`).emit('company_deleted', {
      message: 'Your company account has been deleted'
    });

    io.emit('newNotification', {
      type: 'company_deleted',
      title: 'Company Deleted',
      message: `${companyName} has been deleted`,
      createdAt: new Date()
    });

    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleCompanyStatus = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    company.isActive = !company.isActive;
    company.updatedAt = new Date();
    await company.save();

    const io = req.app.get('io');
    
    io.to(`company_${company._id}`).emit('company_status_changed', {
      company: company.toJSON(),
      message: company.isActive 
        ? 'Your account has been activated' 
        : 'Your account has been deactivated'
    });

    res.json({
      message: company.isActive ? 'Company activated' : 'Company deactivated',
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json({ company });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { name, phone, address, industry, size, owner, isActive } = req.body;
    
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (name) company.name = name;
    if (phone) company.phone = phone;
    if (address) company.address = address;
    if (industry) company.industry = industry;
    if (size) company.size = size;
    if (owner) company.owner = owner;
    if (isActive !== undefined) company.isActive = isActive;
    
    company.updatedAt = new Date();
    await company.save();

    res.json({
      message: 'Company updated successfully',
      company: company.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
