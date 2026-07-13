const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { analyzeApplication, getMatchScore } = require('../controllers/aiController');

// @route   POST /api/ai/analyze-application/:applicationId
// @desc    Analyze a specific application (extract text, analyze, store in DB)
// @access  Private (Recruiter only)
router.post('/analyze-application/:applicationId', protect, analyzeApplication);

// @route   POST /api/ai/match-score
// @desc    Get match score based on raw text inputs
// @access  Private
router.post('/match-score', protect, getMatchScore);

module.exports = router;
