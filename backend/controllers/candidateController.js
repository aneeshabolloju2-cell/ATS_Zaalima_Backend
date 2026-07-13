const mongoose = require('mongoose');
const Application = require('../models/Application');

// @desc    Get ranked and filtered candidates
// @route   GET /api/candidates
// @access  Private (Recruiter only)
const getCandidates = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can view candidates' });
    }

    const {
      minScore,
      maxScore,
      skills,
      experience,
      status,
      jobId,
      applicantId,
      search,
      page = 1,
      limit = 10,
      sortBy
    } = req.query;

    let appMatch = {};
    if (jobId) {
      if (!mongoose.Types.ObjectId.isValid(jobId)) return res.status(400).json({ error: 'Invalid Job ID' });
      appMatch.jobId = new mongoose.Types.ObjectId(jobId);
    }
    if (applicantId) {
      if (!mongoose.Types.ObjectId.isValid(applicantId)) return res.status(400).json({ error: 'Invalid Applicant ID' });
      appMatch.applicantId = new mongoose.Types.ObjectId(applicantId);
    }
    if (status) appMatch.status = status;

    let pipeline = [
      { $match: appMatch },
      { 
        $lookup: {
          from: 'users',
          localField: 'applicantId',
          foreignField: '_id',
          as: 'applicant'
        }
      },
      { $unwind: { path: '$applicant', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'jobs',
          localField: 'jobId',
          foreignField: '_id',
          as: 'job'
        }
      },
      { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
      { $match: { 'job.postedBy': new mongoose.Types.ObjectId(req.user._id) } },
      {
        $lookup: {
          from: 'aianalyses',
          localField: '_id',
          foreignField: 'applicationId',
          as: 'aiAnalysis'
        }
      },
      { $unwind: { path: '$aiAnalysis', preserveNullAndEmptyArrays: true } }
    ];

    let postMatch = {};
    
    if (minScore || maxScore) {
      postMatch['aiAnalysis.matchScore'] = {};
      if (minScore) postMatch['aiAnalysis.matchScore'].$gte = Number(minScore);
      if (maxScore) postMatch['aiAnalysis.matchScore'].$lte = Number(maxScore);
    }

    if (skills) {
      const skillsArr = skills.split(',').map(s => s.trim());
      postMatch['aiAnalysis.extractedSkills'] = { $in: skillsArr.map(s => new RegExp(s, 'i')) };
    }

    if (search) {
      postMatch.$or = [
        { 'applicant.name': { $regex: search, $options: 'i' } },
        { 'applicant.email': { $regex: search, $options: 'i' } }
      ];
    }

    if (experience) {
      postMatch['aiAnalysis.jobFit.experience'] = { $regex: experience, $options: 'i' };
    }

    if (Object.keys(postMatch).length > 0) {
      pipeline.push({ $match: postMatch });
    }

    let sortObj = { appliedAt: -1 }; 
    if (sortBy === 'highestScore') sortObj = { 'aiAnalysis.matchScore': -1 };
    else if (sortBy === 'lowestScore') sortObj = { 'aiAnalysis.matchScore': 1 };
    else if (sortBy === 'oldest') sortObj = { appliedAt: 1 };
    else if (sortBy === 'latest') sortObj = { appliedAt: -1 };

    pipeline.push({ $sort: sortObj });

    const skip = (Number(page) - 1) * Number(limit);
    
    const facetPipeline = [
      {
        $facet: {
          metadata: [{ $count: 'total' }, { $addFields: { page: Number(page) } }],
          data: [{ $skip: skip }, { $limit: Number(limit) }]
        }
      }
    ];

    pipeline = pipeline.concat(facetPipeline);

    const results = await Application.aggregate(pipeline);
    
    const candidates = results[0].data;
    const metadata = results[0].metadata[0] || { total: 0, page: Number(page) };

    res.status(200).json({
      success: true,
      metadata: {
        total: metadata.total,
        page: metadata.page,
        limit: Number(limit),
        totalPages: Math.ceil(metadata.total / Number(limit))
      },
      data: candidates.map(c => {
        if (c.applicant && c.applicant.password) {
          delete c.applicant.password;
        }
        return c;
      })
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCandidates };
