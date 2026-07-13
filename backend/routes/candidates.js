const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getCandidates } = require('../controllers/candidateController');

// @route   GET /api/candidates
// @desc    Get ranked and filtered candidates
// @access  Private (Recruiter only)
router.get('/', protect, getCandidates);

module.exports = router;
