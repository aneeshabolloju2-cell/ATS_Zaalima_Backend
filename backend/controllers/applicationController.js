const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Applicant only)
const applyJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'applicant') {
      return res.status(403).json({ error: 'Access denied: Only applicants can apply for jobs' });
    }

    const { jobId, resumeUrl, coverLetter } = req.body;

    if (!jobId || !resumeUrl) {
      return res.status(400).json({ error: 'Please provide all required fields (jobId, resumeUrl)' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check if job is open
    if (job.status !== 'open') {
      return res.status(400).json({ error: 'This job is no longer accepting applications' });
    }

    // Duplicate prevention
    const alreadyApplied = await Application.findOne({ jobId, applicantId: req.user._id });
    if (alreadyApplied) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    const application = await Application.create({
      jobId,
      applicantId: req.user._id,
      resumeUrl,
      coverLetter,
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications for a recruiter's jobs
// @route   GET /api/applications
// @access  Private (Recruiter only)
const getRecruiterApplications = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can view job applications' });
    }

    // Find all jobs posted by the recruiter
    const recruiterJobs = await Job.find({ postedBy: req.user._id });
    const jobIds = recruiterJobs.map((job) => job._id);

    // Find all applications for those jobs
    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('jobId', 'title company location')
      .populate('applicantId', 'name email title bio skills location');

    res.status(200).json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicant application history
// @route   GET /api/applications/history
// @access  Private (Applicant only)
const getApplicantHistory = async (req, res, next) => {
  try {
    if (req.user.role !== 'applicant') {
      return res.status(403).json({ error: 'Access denied: Only applicants can view application history' });
    }

    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title company location status employmentType salaryRange')
      .sort({ appliedAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Recruiter only)
const updateApplicationStatus = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can update application status' });
    }

    const { status } = req.body;
    const allowedStatuses = ['applied', 'reviewing', 'interview', 'offered', 'rejected'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `Please provide a valid status: ${allowedStatuses.join(', ')}` });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Ensure this recruiter posted the job
    if (application.jobId.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied: You are not authorized to update status for this job application' });
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      message: 'Application status updated successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyJob,
  getRecruiterApplications,
  getApplicantHistory,
  updateApplicationStatus,
};
