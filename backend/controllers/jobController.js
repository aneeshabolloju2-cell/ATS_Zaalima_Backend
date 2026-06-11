const Job = require('../models/Job');

const getJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find().limit(10).populate('postedBy', 'name company');
    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can create jobs' });
    }
    const jobData = { ...req.body, postedBy: req.user._id };
    const job = await Job.create(jobData);
    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can update jobs' });
    }
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    // Ensure the recruiter updating the job is the owner
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied: Not authorized to update this job' });
    }
    job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(job);
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can delete jobs' });
    }
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    // Ensure the recruiter deleting the job is the owner
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied: Not authorized to delete this job' });
    }
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobs, createJob, updateJob, deleteJob };