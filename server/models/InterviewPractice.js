import mongoose from 'mongoose';

const interviewPracticeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Technical', 'HR', 'Behavioral', 'Aptitude', 'Group Discussion', 'Mock Interview']
  },
  questions: [{
    question: String,
    userAnswer: String,
    suggestedAnswer: String,
    feedback: String,
    rating: Number
  }],
  status: {
    type: String,
    enum: ['in_progress', 'completed'],
    default: 'in_progress'
  },
  score: {
    type: Number,
    default: 0
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
});

const InterviewPractice = mongoose.model('InterviewPractice', interviewPracticeSchema);

export default InterviewPractice;
