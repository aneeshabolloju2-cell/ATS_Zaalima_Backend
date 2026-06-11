const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema({
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  resumeText: String,
  extractedSkills: [String],
  matchScore: Number,
  summary: String,
  jobFit: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
