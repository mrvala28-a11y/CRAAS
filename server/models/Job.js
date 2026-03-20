import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'],
    required: true
  },
  salary: {
    type: String,
    default: 'Not Disclosed'
  },
  experience: {
    type: String,
    default: 'Fresher'
  },
  category: {
    type: String,
    required: true,
    enum: ['Engineering', 'Marketing', 'Sales', 'Design', 'HR', 'Finance', 'Operations', 'Customer Service', 'Data Science', 'IT', 'Other']
  },
  skills: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['ACTIVE', 'CLOSED', 'DRAFT'],
    default: 'ACTIVE'
  },
  applicationDeadline: {
    type: Date
  },
  postedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

jobSchema.index({ title: 'text', description: 'text' });

const Job = mongoose.model('Job', jobSchema);

export default Job;
