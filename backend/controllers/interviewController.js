const Interview = require('../models/Interview');
const User = require('../models/User');
const Job = require('../models/Job');
const sendEmail = require('../utils/mailer');

// @desc    Invite candidate to an interview
// @route   POST /api/interviews/invite
// @access  Private (Recruiter only)
const inviteCandidate = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ error: 'Access denied: Only recruiters can send interview invitations' });
    }

    const { candidateId, jobId, date, time, meetingLink, message } = req.body;

    if (!candidateId || !jobId || !date || !time || !meetingLink) {
      return res.status(400).json({ error: 'Please provide candidateId, jobId, date, time, and meetingLink' });
    }

    // Verify job belongs to recruiter
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized for this job' });
    }

    // Get candidate
    const candidate = await User.findById(candidateId);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    // Check duplicate
    const existingInvite = await Interview.findOne({ candidateId, jobId, date, time });
    if (existingInvite) {
      return res.status(400).json({ error: 'An interview invitation already exists for this candidate at the given date and time' });
    }

    // Create interview
    const interview = await Interview.create({
      candidateId,
      jobId,
      date,
      time,
      meetingLink,
      message
    });

    // Send Email
    const emailSubject = `Interview Invitation: ${job.title} at ${job.company}`;
    const emailHtml = `
      <h3>Hello ${candidate.name},</h3>
      <p>You have been invited to an interview for the <strong>${job.title}</strong> position at <strong>${job.company}</strong>.</p>
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${time}</p>
      <p><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>
      ${message ? `<p><strong>Message from Recruiter:</strong><br/>${message}</p>` : ''}
      <br/>
      <p>Best regards,<br/>ATS System Team</p>
    `;

    // Attempt to send email
    try {
      await sendEmail({
        to: candidate.email,
        subject: emailSubject,
        html: emailHtml
      });
    } catch (emailError) {
      console.error('Email failed to send, but invite saved.', emailError);
      return res.status(201).json({
        success: true,
        message: 'Interview scheduled, but email delivery failed (check SMTP settings)',
        data: interview
      });
    }

    res.status(201).json({
      success: true,
      message: 'Interview invitation sent successfully',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { inviteCandidate };
