const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
  applyJob,
  getRecruiterApplications,
  getApplicantHistory,
  updateApplicationStatus,
} = require('../controllers/applicationController');

// @desc    Upload resume
// @route   POST /api/applications/upload-resume
// @access  Public
router.post('/upload-resume', (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'File size exceeds limit of 5MB' });
        }
        return res.status(400).json({ error: err.message });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a resume file' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    
    // Extract text from the uploaded PDF
    let extractedText = '';
    try {
      const { extractTextFromPDF } = require('../utils/pdfParser');
      extractedText = await extractTextFromPDF(req.file.path);
    } catch (parseError) {
      console.error('Failed to parse PDF on upload:', parseError);
      // We still return success but maybe with empty text, so we don't break upload
    }

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        url: fileUrl,
        resumeUrl: fileUrl
      },
      url: fileUrl,
      resumeUrl: fileUrl,
      extractedText
    });
  });
});

// Applications CRUD / Operations
router.post('/', protect, applyJob);
router.get('/', protect, getRecruiterApplications);
router.get('/history', protect, getApplicantHistory);
router.put('/:id/status', protect, updateApplicationStatus);

module.exports = router;

