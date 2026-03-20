import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.ADMIN_URL,
  process.env.COMPANY_URL,
  process.env.EMPLOYEE_URL,
  process.env.USER_URL
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("Blocked by CORS:", origin);
      callback(null, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const io = new Server(server, {
  cors: {
    origin: [
      process.env.ADMIN_URL,
      process.env.COMPANY_URL,
      process.env.EMPLOYEE_URL,
      process.env.USER_URL
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.set('io', io);

import connectDB from './config/db.js';
import { initializeSocket } from './sockets/handler.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import notificationRoutes from './routes/notifications.js';
import activityRoutes from './routes/activities.js';
import companyRoutes from './routes/companies.js';
import employeeRoutes from './routes/employees.js';
import adminEmployeeRoutes from './routes/adminEmployees.js';
import adminUserRoutes from './routes/adminUsers.js';
import panelRoutes from './routes/panel.js';
import User from './models/User.js';
import Notification from './models/Notification.js';
import Company from './models/Company.js';
import Course from './models/Course.js';
import Job from './models/Job.js';
import InterviewQuestion from './models/InterviewQuestion.js';

initializeSocket(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin/employees', adminEmployeeRoutes);
app.use('/api/admin', adminUserRoutes);
app.use('/api/user', panelRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'CRAAS API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      users: '/api/users',
      notifications: '/api/notifications',
      activities: '/api/activities',
      company: '/api/company',
      employee: '/api/employee',
      admin: '/api/admin',
      user: '/api/user'
    }
  });
});

app.use((req, res, next) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  
  const statusCode = err.statusCode || err.status || 500;
  const response = {
    error: err.message || 'Internal server error'
  };
  
  if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
    response.stack = err.stack;
  }
  
  res.status(statusCode).json(response);
});

const seedDatabase = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    
    if (!adminExists) {
      await User.create({
        fullName: 'Admin',
        name: 'Admin',
        email: 'admin@gmail.com',
        password: 'admin@123',
        role: 'admin',
        phone: '+1234567890',
        department: 'Administration',
        status: 'active',
        isActive: true
      });
      console.log('Default admin user created');
    }

    const sampleUsers = [
      {
        fullName: 'John Smith',
        name: 'John Smith',
        email: 'john@example.com',
        password: 'password123',
        role: 'employee',
        phone: '+1234567891',
        department: 'IT',
        status: 'active',
        isActive: true
      },
      {
        fullName: 'Sarah Johnson',
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        password: 'password123',
        role: 'user',
        phone: '+1234567892',
        department: 'Marketing',
        status: 'active',
        isActive: true
      },
      {
        fullName: 'Michael Brown',
        name: 'Michael Brown',
        email: 'michael@example.com',
        password: 'password123',
        role: 'user',
        phone: '+1234567893',
        department: 'Sales',
        status: 'active',
        isActive: true
      },
      {
        fullName: 'Emily Davis',
        name: 'Emily Davis',
        email: 'emily@example.com',
        password: 'password123',
        role: 'employee',
        phone: '+1234567894',
        department: 'HR',
        status: 'inactive',
        isActive: false
      }
    ];

    for (const userData of sampleUsers) {
      const exists = await User.findOne({ email: userData.email });
      if (!exists) {
        await User.create(userData);
      }
    }
    console.log('Sample users seeded');

    const courseCount = await Course.countDocuments();
    if (courseCount === 0) {
      const sampleCourses = [
        {
          title: 'Complete Web Development Bootcamp',
          description: 'Learn HTML, CSS, JavaScript, React, Node.js and more to become a full-stack developer.',
          instructor: 'John Doe',
          category: 'Web Development',
          level: 'Beginner',
          duration: '12 weeks',
          price: 0,
          isFree: true,
          enrolledCount: 150
        },
        {
          title: 'Python for Data Science',
          description: 'Master Python programming and data analysis with pandas, numpy, and matplotlib.',
          instructor: 'Sarah Johnson',
          category: 'Data Science',
          level: 'Intermediate',
          duration: '8 weeks',
          price: 499,
          isFree: false,
          enrolledCount: 89
        },
        {
          title: 'React Native Mobile Development',
          description: 'Build cross-platform mobile apps using React Native and Expo.',
          instructor: 'Mike Chen',
          category: 'Mobile Development',
          level: 'Intermediate',
          duration: '10 weeks',
          price: 799,
          isFree: false,
          enrolledCount: 65
        },
        {
          title: 'DevOps Fundamentals',
          description: 'Learn Docker, Kubernetes, CI/CD pipelines and cloud deployment.',
          instructor: 'Emily Davis',
          category: 'DevOps',
          level: 'Advanced',
          duration: '6 weeks',
          price: 999,
          isFree: false,
          enrolledCount: 42
        },
        {
          title: 'Resume Writing Masterclass',
          description: 'Create a professional resume that gets you noticed by recruiters.',
          instructor: 'Career Experts',
          category: 'Resume Writing',
          level: 'Beginner',
          duration: '2 weeks',
          price: 0,
          isFree: true,
          enrolledCount: 230
        },
        {
          title: 'Ace Your Interview',
          description: 'Master interview techniques and commonly asked questions.',
          instructor: 'HR Professionals',
          category: 'Interview Prep',
          level: 'Beginner',
          duration: '3 weeks',
          price: 0,
          isFree: true,
          enrolledCount: 180
        }
      ];
      await Course.insertMany(sampleCourses);
      console.log('Sample courses seeded');
    }

    const jobCount = await Job.countDocuments();
    if (jobCount === 0) {
      const company = await Company.findOne({ status: 'APPROVED' });
      if (company) {
        const sampleJobs = [
          {
            title: 'Frontend Developer',
            company: company._id,
            description: 'Build responsive web applications using React and modern CSS.',
            requirements: 'Strong JavaScript, React, CSS skills',
            location: 'Remote',
            jobType: 'Full-time',
            salary: '₹6-12 LPA',
            experience: '1-3 years',
            category: 'Engineering',
            skills: ['React', 'JavaScript', 'CSS', 'HTML']
          },
          {
            title: 'Backend Developer',
            company: company._id,
            description: 'Design and implement server-side applications and APIs.',
            requirements: 'Node.js, Express, MongoDB experience',
            location: 'Bangalore',
            jobType: 'Full-time',
            salary: '₹8-15 LPA',
            experience: '2-4 years',
            category: 'Engineering',
            skills: ['Node.js', 'Express', 'MongoDB', 'REST API']
          },
          {
            title: 'Data Analyst Intern',
            company: company._id,
            description: 'Analyze data and create reports for business insights.',
            requirements: 'Basic SQL, Excel, Python knowledge',
            location: 'Remote',
            jobType: 'Internship',
            salary: '₹20-30k/month',
            experience: 'Fresher',
            category: 'Data Science',
            skills: ['SQL', 'Excel', 'Python', 'Tableau']
          }
        ];
        await Job.insertMany(sampleJobs);
        console.log('Sample jobs seeded');
      }
    }

    const questionCount = await InterviewQuestion.countDocuments();
    if (questionCount === 0) {
      const sampleQuestions = [
        {
          question: 'Tell me about yourself.',
          category: 'HR',
          difficulty: 'Easy',
          suggestedAnswer: 'Start with your current role, highlight relevant experience, and end with your career goals.',
          keywords: ['background', 'experience', 'goals'],
          tips: 'Keep it professional and concise, around 2-3 minutes.'
        },
        {
          question: 'What are your strengths and weaknesses?',
          category: 'HR',
          difficulty: 'Easy',
          suggestedAnswer: 'Choose a strength relevant to the job. For weakness, mention something you are working to improve.',
          keywords: ['strengths', 'weaknesses', 'improvement'],
          tips: 'Be honest but strategic. Show self-awareness.'
        },
        {
          question: 'Why do you want to work here?',
          category: 'HR',
          difficulty: 'Easy',
          suggestedAnswer: 'Research the company and align your goals with their mission and values.',
          keywords: ['company research', 'goals', 'alignment'],
          tips: 'Show genuine interest and knowledge about the company.'
        },
        {
          question: 'Describe a challenging situation and how you handled it.',
          category: 'Behavioral',
          difficulty: 'Medium',
          suggestedAnswer: 'Use the STAR method: Situation, Task, Action, Result.',
          keywords: ['STAR', 'problem-solving', 'leadership'],
          tips: 'Pick a relevant example that shows your skills.'
        },
        {
          question: 'Where do you see yourself in 5 years?',
          category: 'HR',
          difficulty: 'Easy',
          suggestedAnswer: 'Show ambition while being realistic. Align with company growth opportunities.',
          keywords: ['career growth', 'goals', 'ambition'],
          tips: 'Show commitment to the company and industry.'
        },
        {
          question: 'What is the difference between var, let, and const in JavaScript?',
          category: 'Technical',
          difficulty: 'Medium',
          suggestedAnswer: 'var is function-scoped, let/const are block-scoped. const is for values that wont be reassigned.',
          keywords: ['scope', 'hoisting', 'reassignment'],
          tips: 'Explain with examples if possible.'
        },
        {
          question: 'Explain the concept of closures in JavaScript.',
          category: 'Technical',
          difficulty: 'Hard',
          suggestedAnswer: 'A closure is a function that has access to variables from its outer scope even after the outer function has returned.',
          keywords: ['scope', 'function', 'memory'],
          tips: 'Give a practical example.'
        },
        {
          question: 'What is your greatest achievement?',
          category: 'Behavioral',
          difficulty: 'Medium',
          suggestedAnswer: 'Choose a specific achievement that demonstrates relevant skills.',
          keywords: ['achievement', 'skills', 'results'],
          tips: 'Quantify the impact if possible.'
        }
      ];
      await InterviewQuestion.insertMany(sampleQuestions);
      console.log('Sample interview questions seeded');
    }
  } catch (error) {
    console.error('Seeding error:', error.message);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await seedDatabase();
    
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use!`);
        console.error(`   Options:`);
        console.error(`   1. Kill the process using port ${PORT}`);
        console.error(`   2. Change PORT in .env file (e.g., PORT=${PORT + 1})`);
        console.error(`\n   To find process: Windows: netstat -ano | findstr :${PORT}`);
        process.exit(1);
      }
      throw err;
    });
    
    server.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Health check: http://localhost:${PORT}/api/health`);
      console.log(`   CORS origins: ${allowedOrigins.join(', ')}\n`);
    });
  } catch (error) {
    console.error('\n❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  server.close(() => process.exit(1));
});

startServer();
