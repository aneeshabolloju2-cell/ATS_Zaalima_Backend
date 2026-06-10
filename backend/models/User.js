const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['recruiter', 'applicant'], required: true },
  company: String,
  title: String,
  bio: String,
  skills: [String],
  location: String
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
