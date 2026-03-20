import express from 'express';
import { 
  userRegister, 
  userLogin, 
  userLogout, 
  getUserProfile, 
  updateUserProfile,
  getCourses,
  enrollCourse,
  getEnrolledCourses,
  getJobs,
  getInterviewQuestions,
  startInterviewPractice,
  submitInterviewAnswer,
  completeInterviewPractice,
  getUserPractices,
  getUserDashboard
} from '../controllers/panelController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', userRegister);
router.post('/login', userLogin);
router.post('/logout', protect, userLogout);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

router.get('/courses', protect, getCourses);
router.post('/courses/enroll', protect, enrollCourse);
router.get('/courses/enrolled', protect, getEnrolledCourses);

router.get('/jobs', protect, getJobs);

router.get('/interview/questions', protect, getInterviewQuestions);
router.post('/interview/start', protect, startInterviewPractice);
router.put('/interview/answer', protect, submitInterviewAnswer);
router.post('/interview/complete', protect, completeInterviewPractice);
router.get('/interview/history', protect, getUserPractices);

router.get('/dashboard', protect, getUserDashboard);

export default router;
