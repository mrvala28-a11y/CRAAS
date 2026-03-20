import User from '../models/User.js';
import Course from '../models/Course.js';
import Job from '../models/Job.js';
import UserCourse from '../models/UserCourse.js';
import InterviewPractice from '../models/InterviewPractice.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';

export const userRegister = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      role: 'user',
      name: fullName
    });

    await ActivityLog.create({
      user: user._id,
      action: 'USER_REGISTER',
      description: `New user registered: ${fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('user_registered', {
        user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role }
      });

      io.to('user_room').emit('newNotification', {
        user: user._id,
        title: 'Welcome to Campus Recruitment',
        message: `Welcome ${fullName}! Your account has been created successfully.`,
        type: 'success'
      });
    }

    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated' });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    await ActivityLog.create({
      user: user._id,
      action: 'USER_LOGIN',
      description: `User logged in: ${user.fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    const notification = await Notification.create({
      user: user._id,
      title: 'Login Successful',
      message: `Welcome back, ${user.fullName}!`,
      type: 'success'
    });

    const io = req.app.get('io');
    if (io) {
      io.to('user_room').emit('user_login', {
        userId: user._id,
        message: 'User logged in'
      });

      io.to(`user_${user._id}`).emit('newNotification', notification);
    }

    const token = user.getSignedJwtToken();

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const userLogout = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    await ActivityLog.create({
      user: user._id,
      action: 'USER_LOGOUT',
      description: `User logged out: ${user.fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    const io = req.app.get('io');
    if (io) {
      io.to('user_room').emit('user_logout', {
        userId: user._id,
        message: 'User logged out'
      });
    }

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    const enrolledCourses = await UserCourse.find({ user: req.user.id }).populate('course');
    const completedPractices = await InterviewPractice.countDocuments({ 
      user: req.user.id, 
      status: 'completed' 
    });

    res.json({
      success: true,
      user,
      stats: {
        enrolledCourses: enrolledCourses.length,
        completedPractices
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { fullName, phone, department } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { fullName, phone, department, name: fullName },
      { new: true, runValidators: true }
    ).select('-password');

    await ActivityLog.create({
      user: user._id,
      action: 'PROFILE_UPDATE',
      description: `User updated profile: ${user.fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCourses = async (req, res) => {
  try {
    const { category, level, search, free } = req.query;
    
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (free === 'true') query.isFree = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(query).sort({ createdAt: -1 });

    const userEnrolledCourses = await UserCourse.find({ user: req.user?.id });
    const enrolledCourseIds = userEnrolledCourses.map(uc => uc.course.toString());

    const coursesWithEnrollment = courses.map(course => ({
      ...course.toObject(),
      isEnrolled: enrolledCourseIds.includes(course._id.toString())
    }));

    res.json({ success: true, courses: coursesWithEnrollment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const existingEnrollment = await UserCourse.findOne({
      user: req.user.id,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    const enrollment = await UserCourse.create({
      user: req.user.id,
      course: courseId
    });

    await Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } });

    await ActivityLog.create({
      user: req.user.id,
      action: 'COURSE_ENROLLED',
      description: `Enrolled in course: ${course.title}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('course_enrolled', {
        user: req.user.id,
        course: courseId,
        courseName: course.title
      });

      io.to(`user_${req.user.id}`).emit('newNotification', {
        user: req.user.id,
        title: 'Course Enrolled',
        message: `You have successfully enrolled in "${course.title}"`,
        type: 'success'
      });
    }

    res.status(201).json({ success: true, enrollment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getEnrolledCourses = async (req, res) => {
  try {
    const enrollments = await UserCourse.find({ user: req.user.id })
      .populate('course')
      .sort({ enrolledAt: -1 });

    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobs = async (req, res) => {
  try {
    const { category, jobType, location, search } = req.query;
    
    const query = { status: 'ACTIVE' };
    
    if (category) query.category = category;
    if (jobType) query.jobType = jobType;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(query)
      .populate('company', 'name industry')
      .sort({ postedAt: -1 })
      .limit(50);

    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviewQuestions = async (req, res) => {
  try {
    const { category } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;

    const questions = await InterviewQuestion.find(query).limit(50);

    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const startInterviewPractice = async (req, res) => {
  try {
    const { category, questionIds } = req.body;

    let questions;
    if (questionIds && questionIds.length > 0) {
      questions = await InterviewQuestion.find({ _id: { $in: questionIds } });
    } else {
      questions = await InterviewQuestion.aggregate([
        { $match: { isActive: true, category: category || 'Behavioral' } },
        { $sample: { size: 5 } }
      ]);
    }

    const practice = await InterviewPractice.create({
      user: req.user.id,
      category: category || 'Behavioral',
      questions: questions.map(q => ({
        question: q.question,
        suggestedAnswer: q.suggestedAnswer
      }))
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'INTERVIEW_STARTED',
      description: `Started interview practice: ${category || 'Behavioral'}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || ''
    });

    const io = req.app.get('io');
    if (io) {
      io.to('user_room').emit('interview_started', {
        userId: req.user.id,
        category: category || 'Behavioral'
      });
    }

    res.status(201).json({ success: true, practice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitInterviewAnswer = async (req, res) => {
  try {
    const { practiceId, questionIndex, answer } = req.body;

    const practice = await InterviewPractice.findById(practiceId);
    if (!practice) {
      return res.status(404).json({ success: false, message: 'Practice session not found' });
    }

    if (practice.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const question = practice.questions[questionIndex];
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const similarity = calculateSimilarity(answer.toLowerCase(), question.suggestedAnswer.toLowerCase());
    const rating = Math.round(similarity * 10);
    const feedback = generateFeedback(rating);

    question.userAnswer = answer;
    question.rating = rating;
    question.feedback = feedback;

    const totalRating = practice.questions.reduce((sum, q) => sum + (q.rating || 0), 0);
    const avgRating = totalRating / practice.questions.length;
    practice.score = Math.round(avgRating);

    await practice.save();

    res.json({ success: true, question, score: practice.score });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const completeInterviewPractice = async (req, res) => {
  try {
    const { practiceId } = req.body;

    const practice = await InterviewPractice.findByIdAndUpdate(
      practiceId,
      { 
        status: 'completed',
        completedAt: new Date()
      },
      { new: true }
    );

    if (!practice) {
      return res.status(404).json({ success: false, message: 'Practice session not found' });
    }

    res.json({ success: true, practice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserPractices = async (req, res) => {
  try {
    const practices = await InterviewPractice.find({ user: req.user.id })
      .sort({ startedAt: -1 })
      .limit(20);

    res.json({ success: true, practices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    const enrolledCourses = await UserCourse.find({ user: req.user.id })
      .populate('course')
      .sort({ enrolledAt: -1 })
      .limit(5);

    const recentJobs = await Job.find({ status: 'ACTIVE' })
      .populate('company', 'name')
      .sort({ postedAt: -1 })
      .limit(5);

    const recentPractices = await InterviewPractice.find({ user: req.user.id })
      .sort({ startedAt: -1 })
      .limit(5);

    const totalEnrolled = await UserCourse.countDocuments({ user: req.user.id });
    const completedCourses = await UserCourse.countDocuments({ 
      user: req.user.id, 
      status: 'completed' 
    });
    const totalPractices = await InterviewPractice.countDocuments({ user: req.user.id });

    res.json({
      success: true,
      user,
      dashboard: {
        enrolledCourses,
        recentJobs,
        recentPractices,
        stats: {
          totalEnrolled,
          completedCourses,
          totalPractices
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

function calculateSimilarity(str1, str2) {
  const words1 = str1.split(/\s+/).filter(w => w.length > 2);
  const words2 = str2.split(/\s+/).filter(w => w.length > 2);
  
  if (words1.length === 0 || words2.length === 0) return 0;
  
  const set2 = new Set(words2);
  const matches = words1.filter(word => set2.has(word)).length;
  
  return matches / Math.max(words1.length, words2.length);
}

function generateFeedback(rating) {
  if (rating >= 8) return 'Excellent! Your answer is comprehensive and well-structured.';
  if (rating >= 6) return 'Good job! Consider adding more details to strengthen your answer.';
  if (rating >= 4) return 'Decent attempt. Review the suggested answer and try to cover key points.';
  return 'Keep practicing! Focus on the main keywords and structure your answer better.';
}
