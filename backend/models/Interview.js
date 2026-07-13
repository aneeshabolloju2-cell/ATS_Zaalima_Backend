const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  date: { type: String, required: true }, // e.g. "2023-11-20"
  time: { type: String, required: true }, // e.g. "14:30"
  meetingLink: { type: String, required: true },
  message: { type: String },
  status: { type: String, enum: ['scheduled', 'completed', 'canceled'], default: 'scheduled' }
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
