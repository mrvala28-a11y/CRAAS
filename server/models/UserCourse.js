import mongoose from 'mongoose';

const userCourseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  progress: {
    type: Number,
    default: 0
  },
  completedLessons: [{
    type: mongoose.Schema.Types.ObjectId
  }],
  status: {
    type: String,
    enum: ['enrolled', 'in_progress', 'completed'],
    default: 'enrolled'
  },
  certificateIssued: {
    type: Boolean,
    default: false
  }
});

userCourseSchema.index({ user: 1, course: 1 }, { unique: true });

const UserCourse = mongoose.model('UserCourse', userCourseSchema);

export default UserCourse;
