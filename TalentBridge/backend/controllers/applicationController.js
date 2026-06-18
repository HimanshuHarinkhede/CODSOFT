import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private (Candidate only)
export const applyJob = async (req, res) => {
  const { coverLetter } = req.body;
  const jobId = req.params.jobId;

  try {
    const job = await Job.findById(jobId).populate('employer', 'name email');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'This job opening is closed' });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      job: jobId,
      candidate: req.user._id,
    });

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    let resumePath = '';
    let resumeOriginalName = '';

    // If file uploaded in this application
    if (req.file) {
      resumePath = req.file.filename;
      resumeOriginalName = req.file.originalname;

      // Update candidate's default profile resume if they didn't have one
      const candidateUser = await User.findById(req.user._id);
      if (candidateUser && !candidateUser.resume) {
        candidateUser.resume = resumePath;
        candidateUser.resumeOriginalName = resumeOriginalName;
        await candidateUser.save();
      }
    } else {
      // Fallback to user profile default resume
      const candidateUser = await User.findById(req.user._id);
      if (candidateUser && candidateUser.resume) {
        resumePath = candidateUser.resume;
        resumeOriginalName = candidateUser.resumeOriginalName || 'Resume';
      } else {
        return res.status(400).json({ message: 'Please upload a resume to complete your application' });
      }
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      resumePath,
      resumeOriginalName,
      coverLetter: coverLetter || '',
    });

    // Send emails
    // 1. Confirm to Candidate
    sendEmail({
      to: req.user.email,
      subject: `Application Submitted: ${job.title} at ${job.company}`,
      text: `Hello ${req.user.name},\n\nYour application for ${job.title} at ${job.company} has been successfully submitted. We will keep you updated on the progress.\n\nBest regards,\nTalentBridge Team`,
      html: `<p>Hello <strong>${req.user.name}</strong>,</p><p>Your application for <strong>${job.title}</strong> at <strong>${job.company}</strong> has been successfully submitted. We will keep you updated on the progress.</p><br/><p>Best regards,<br/>TalentBridge Team</p>`,
    });

    // 2. Alert Employer
    sendEmail({
      to: job.employer.email,
      subject: `New Application: ${job.title}`,
      text: `Hello ${job.employer.name},\n\nYou have received a new application for your job posting: "${job.title}".\n\nCandidate Name: ${req.user.name}\nCandidate Email: ${req.user.email}\n\nLog in to your Employer Dashboard to review the application and cover letter.\n\nBest regards,\nTalentBridge Team`,
      html: `<p>Hello <strong>${job.employer.name}</strong>,</p><p>You have received a new application for your job posting: <strong>"${job.title}"</strong>.</p><p><strong>Candidate Details:</strong><br/>Name: ${req.user.name}<br/>Email: ${req.user.email}</p><p>Log in to your Employer Dashboard to review the application and resume.</p><br/><p>Best regards,<br/>TalentBridge Team</p>`,
    });

    res.status(201).json(application);
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get candidate's job applications
// @route   GET /api/applications/my/applications
// @access  Private (Candidate only)
export const getCandidateApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        select: 'title company location type salary category status',
      })
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get candidate applications error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get applications for a specific job
// @route   GET /api/applications/job/:jobId
// @access  Private (Employer only)
export const getJobApplications = async (req, res) => {
  const jobId = req.params.jobId;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if the job belongs to the logged-in employer
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view applications for this job' });
    }

    const applications = await Application.find({ job: jobId })
      .populate('candidate', 'name email skills education experience bio resume resumeOriginalName')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Employer only)
export const updateApplicationStatus = async (req, res) => {
  const { status } = req.body; // 'applied', 'reviewed', 'shortlisted', 'rejected'

  if (!['applied', 'reviewed', 'shortlisted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const application = await Application.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate({
        path: 'job',
        select: 'title company employer',
      });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify employer is updating status
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update status of this application' });
    }

    application.status = status;
    await application.save();

    // Send email to Candidate about status change
    sendEmail({
      to: application.candidate.email,
      subject: `Application Update: ${application.job.title} at ${application.job.company}`,
      text: `Hello ${application.candidate.name},\n\nThe status of your application for ${application.job.title} at ${application.job.company} has been updated to: "${status.toUpperCase()}".\n\nLog in to your Candidate Dashboard for details.\n\nBest regards,\nTalentBridge Team`,
      html: `<p>Hello <strong>${application.candidate.name}</strong>,</p><p>The status of your application for <strong>${application.job.title}</strong> at <strong>${application.job.company}</strong> has been updated to: <span style="font-weight:bold; color:#3182ce;">"${status.toUpperCase()}"</span>.</p><p>Log in to your Candidate Dashboard for more details.</p><br/><p>Best regards,<br/>TalentBridge Team</p>`,
    });

    res.json(application);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: error.message });
  }
};
