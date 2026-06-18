import Job from '../models/Job.js';

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private (Employer only)
export const createJob = async (req, res) => {
  const { title, company, location, type, salary, description, requirements, experienceLevel, category } = req.body;

  try {
    const requirementsArray = Array.isArray(requirements) 
      ? requirements 
      : requirements ? requirements.split(',').map(r => r.trim()) : [];

    const job = await Job.create({
      employer: req.user._id,
      title,
      company: company || req.user.companyName || 'Confidential Company',
      location,
      type,
      salary,
      description,
      requirements: requirementsArray,
      experienceLevel,
      category,
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all jobs with filters & search
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res) => {
  try {
    const { keyword, location, type, category } = req.query;
    const query = { status: 'open' };

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.type = type;
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    const jobs = await Job.find(query)
      .populate('employer', 'name email companyName')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name email companyName companyWebsite companyDescription');
    
    if (job) {
      res.json(job);
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a job post
// @route   PUT /api/jobs/:id
// @access  Private (Employer owner only)
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user is the employer who created the job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const requirementsArray = req.body.requirements 
      ? (Array.isArray(req.body.requirements) ? req.body.requirements : req.body.requirements.split(',').map(r => r.trim()))
      : job.requirements;

    job.title = req.body.title || job.title;
    job.company = req.body.company || job.company;
    job.location = req.body.location || job.location;
    job.type = req.body.type || job.type;
    job.salary = req.body.salary !== undefined ? req.body.salary : job.salary;
    job.description = req.body.description || job.description;
    job.requirements = requirementsArray;
    job.experienceLevel = req.body.experienceLevel !== undefined ? req.body.experienceLevel : job.experienceLevel;
    job.category = req.body.category || job.category;
    job.status = req.body.status || job.status;

    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a job post
// @route   DELETE /api/jobs/:id
// @access  Private (Employer owner only)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user is the employer who created the job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();
    res.json({ message: 'Job removed successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all jobs posted by the employer
// @route   GET /api/jobs/my/listings
// @access  Private (Employer only)
export const getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ message: error.message });
  }
};
