import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Employee from '../models/Employee.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

const connectedUsers = new Map();

export const initializeSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error("Authentication required"));
      }

      let decoded;
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (err) {
        return next(new Error("Invalid token"));
      }
      
      if (!decoded.id || !decoded.type) {
        return next(new Error("Invalid token payload"));
      }

      if (decoded.type === 'company') {
        const company = await Company.findById(decoded.id).select('-password');
        if (!company) {
          return next(new Error('Company not found'));
        }
        if (company.status !== 'APPROVED') {
          return next(new Error('Company not approved'));
        }
        socket.company = company;
        socket.userType = 'company';
        socket.userId = company._id.toString();
      } else if (decoded.type === 'admin') {
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
          return next(new Error('User not found'));
        }
        socket.user = user;
        socket.userType = 'admin';
        socket.userId = user._id.toString();
      } else if (decoded.type === 'employee') {
        const employee = await Employee.findById(decoded.id).select('-password');
        if (!employee) {
          return next(new Error('Employee not found'));
        }
        if (!employee.isActive) {
          return next(new Error('Employee account is inactive'));
        }
        socket.employee = employee;
        socket.userType = 'employee';
        socket.userId = employee._id.toString();
      } else {
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
          return next(new Error('User not found'));
        }
        if (!user.isActive) {
          return next(new Error('User account is inactive'));
        }
        socket.user = user;
        socket.userType = 'user';
        socket.userId = user._id.toString();
      }

      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userType = socket.userType;
    const userId = socket.userId;
    
    if (connectedUsers.has(userId)) {
      connectedUsers.get(userId).forEach(oldSocketId => {
        try {
          io.sockets.sockets.get(oldSocketId)?.disconnect(true);
        } catch (e) {}
      });
    }
    connectedUsers.set(userId, new Set([socket.id]));
    
    if (userType === 'admin') {
      console.log("Admin connected");
      socket.join(`user_${socket.user._id}`);
      socket.join('admin_room');
    } else if (userType === 'company') {
      console.log("Company connected");
      socket.join(`company_${socket.company._id}`);
    } else if (userType === 'employee') {
      console.log("Employee connected");
      socket.join(`employee_${socket.employee._id}`);
      socket.join('employee_room');
    } else {
      console.log("User connected");
      socket.join(`user_${socket.user._id}`);
      socket.join('user_room');
    }

    socket.on('joinRoom', (room) => {
      if (room && typeof room === 'string') {
        socket.join(room);
      }
    });

    socket.on('leaveRoom', (room) => {
      if (room && typeof room === 'string') {
        socket.leave(room);
      }
    });

    socket.on('disconnect', (reason) => {
      if (userType === 'admin') {
        console.log("Admin disconnected");
      } else if (userType === 'company') {
        console.log("Company disconnected");
      } else if (userType === 'employee') {
        console.log("Employee disconnected");
      } else {
        console.log("User disconnected");
      }
      
      if (connectedUsers.has(userId)) {
        connectedUsers.get(userId).delete(socket.id);
        if (connectedUsers.get(userId).size === 0) {
          connectedUsers.delete(userId);
        }
      }
    });
  });

  return io;
};

export const sendNotification = (io, userId, notification) => {
  io.to(`user_${userId}`).emit('newNotification', notification);
};

export const sendCompanyNotification = (io, companyId, notification) => {
  io.to(`company_${companyId}`).emit('newNotification', notification);
};

export const sendEmployeeNotification = (io, employeeId, notification) => {
  io.to(`employee_${employeeId}`).emit('newNotification', notification);
};

export const broadcastNotification = (io, notification) => {
  io.emit('newNotification', notification);
};

export const notifyCompany = (io, companyId, event, data) => {
  io.to(`company_${companyId}`).emit(event, data);
};

export const notifyAdmin = (io, event, data) => {
  io.to('admin_room').emit(event, data);
};

export const notifyEmployee = (io, employeeId, event, data) => {
  io.to(`employee_${employeeId}`).emit(event, data);
};
