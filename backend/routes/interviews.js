const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { inviteCandidate } = require('../controllers/interviewController');

// @route   POST /api/interviews/invite
// @desc    Invite candidate to an interview
// @access  Private (Recruiter only)
router.post('/invite', protect, inviteCandidate);

module.exports = router;
