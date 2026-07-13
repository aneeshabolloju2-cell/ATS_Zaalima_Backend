const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Job = require('../models/Job');
const AIAnalysis = require('../models/AIAnalysis');
const { extractTextFromPDF } = require('../utils/pdfParser');
const { analyzeResume } = require('../utils/aiAnalyzer');

// @desc    Analyze a specific application (extract text, analyze, store in DB)
// @route   POST /api/ai/analyze-application/:applicationId
// @access  Private (Recruiter only)
const analyzeApplication = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can analyze applications' });
    }

    const { applicationId } = req.params;
    const application = await Application.findById(applicationId).populate('jobId');
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.jobId.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized for this job application' });
    }

    if (!application.resumeUrl) {
      return res.status(400).json({ error: 'No resume attached to this application' });
    }

    // Convert resumeUrl to file path
    // Assuming resumeUrl is like "/uploads/resume-123.pdf"
    const filePath = path.join(__dirname, '..', application.resumeUrl);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Resume file not found on server' });
    }

    // 1. Extract Text
    const resumeText = await extractTextFromPDF(filePath);

    // 2. AI Analysis against Job Description
    const jobDescription = application.jobId.description || application.jobId.title;
    const aiResult = await analyzeResume(resumeText, jobDescription);

    // 3. Store to MongoDB
    let aiAnalysis = await AIAnalysis.findOne({ applicationId });
    
    if (aiAnalysis) {
      aiAnalysis.resumeText = resumeText;
      aiAnalysis.extractedSkills = aiResult.skills;
      aiAnalysis.matchScore = aiResult.matchScore;
      aiAnalysis.summary = aiResult.summary;
      aiAnalysis.jobFit = {
        experience: aiResult.experience,
        education: aiResult.education,
        missingSkills: aiResult.missingSkills,
        suggestions: aiResult.suggestions
      };
      await aiAnalysis.save();
    } else {
      aiAnalysis = await AIAnalysis.create({
        applicationId,
        resumeText,
        extractedSkills: aiResult.skills,
        matchScore: aiResult.matchScore,
        summary: aiResult.summary,
        jobFit: {
          experience: aiResult.experience,
          education: aiResult.education,
          missingSkills: aiResult.missingSkills,
          suggestions: aiResult.suggestions
        }
      });
    }

    res.status(200).json({
      success: true,
      data: aiAnalysis
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get match score based on raw text inputs
// @route   POST /api/ai/match-score
// @access  Private
const getMatchScore = async (req, res, next) => {
  try {
    const { resumeText, jobDescription } = req.body;
    
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'Please provide resumeText and jobDescription' });
    }

    const aiResult = await analyzeResume(resumeText, jobDescription);
    
    res.status(200).json({
      success: true,
      matchScore: aiResult.matchScore,
      matchedSkills: aiResult.skills,
      missingSkills: aiResult.missingSkills,
      recommendation: aiResult.suggestions
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeApplication,
  getMatchScore
};
