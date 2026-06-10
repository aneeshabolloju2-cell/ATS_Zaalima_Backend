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
    const job = await Job.create(req.body);
    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobs, createJob };