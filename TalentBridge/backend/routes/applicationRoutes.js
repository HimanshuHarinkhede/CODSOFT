import express from 'express';
import { applyJob, getCandidateApplications, getJobApplications, updateApplicationStatus } from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Get candidate's applications (Candidate only)
router.get('/my/applications', protect, authorize('candidate'), getCandidateApplications);

// Get applications for a specific job (Employer only)
router.get('/job/:jobId', protect, authorize('employer'), getJobApplications);

// Apply for a job (Candidate only)
router.post('/:jobId', protect, authorize('candidate'), upload.single('resume'), applyJob);

// Update application status (Employer only)
router.put('/:id/status', protect, authorize('employer'), updateApplicationStatus);

export default router;
