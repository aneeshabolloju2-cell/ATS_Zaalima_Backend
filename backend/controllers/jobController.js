const Job = require('../models/Job');

const getJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find().limit(10).populate('postedBy', 'name company');
    const transformedJobs = jobs.map(job => {
      const jobObj = job.toObject();
      return {
        id: jobObj._id.toString(),
        title: jobObj.title,
        company: jobObj.company,
        location: jobObj.location || 'Remote',
        type: jobObj.employmentType || 'Full-time',
        salary: jobObj.salaryRange || 'Not specified',
        experience: 'Not specified',
        description: jobObj.description,
        responsibilities: [],
        qualifications: jobObj.skills || []
      };
    });
    res.json(transformedJobs);
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can create jobs' });
    }
    const { title, description, company, location, skills, type, employmentType, salary, salaryRange } = req.body;
    const jobData = {
      title,
      description,
      company,
      location,
      skills,
      employmentType: employmentType || type,
      salaryRange: salaryRange || salary,
      postedBy: req.user._id
    };
    const job = await Job.create(jobData);
    
    // Return transformed job matching frontend schema
    const jobObj = job.toObject();
    res.status(201).json({
      id: jobObj._id.toString(),
      title: jobObj.title,
      company: jobObj.company,
      location: jobObj.location || 'Remote',
      type: jobObj.employmentType || 'Full-time',
      salary: jobObj.salaryRange || 'Not specified',
      experience: 'Not specified',
      description: jobObj.description,
      responsibilities: [],
      qualifications: jobObj.skills || []
    });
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

    const updateData = { ...req.body };
    if (req.body.type && !req.body.employmentType) {
      updateData.employmentType = req.body.type;
    }
    if (req.body.salary && !req.body.salaryRange) {
      updateData.salaryRange = req.body.salary;
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    
    const jobObj = updatedJob.toObject();
    res.json({
      id: jobObj._id.toString(),
      title: jobObj.title,
      company: jobObj.company,
      location: jobObj.location || 'Remote',
      type: jobObj.employmentType || 'Full-time',
      salary: jobObj.salaryRange || 'Not specified',
      experience: 'Not specified',
      description: jobObj.description,
      responsibilities: [],
      qualifications: jobObj.skills || []
    });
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