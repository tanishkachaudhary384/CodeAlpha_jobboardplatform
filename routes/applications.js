const express = require('express');
const { JobApplication, JobListing, Candidate, Resume, Notification, Employer } = require('../models');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const jobListingId = Number(req.body.jobListingId);
    const candidateId = Number(req.body.candidateId);
    const resumeId = Number(req.body.resumeId);
    const coverLetter = req.body.coverLetter;

    if (!jobListingId || !candidateId || !resumeId) {
      return res.status(400).json({ error: 'jobListingId, candidateId, and resumeId are required' });
    }
    const [job, candidate, resume] = await Promise.all([
      JobListing.findByPk(jobListingId),
      Candidate.findByPk(candidateId),
      Resume.findByPk(resumeId),
    ]);
    if (!job) return res.status(404).json({ error: 'Job listing not found' });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    const application = await JobApplication.create({
      jobListingId,
      candidateId,
      resumeId,
      coverLetter,
      status: 'submitted',
    });

    const employer = await Employer.findByPk(job.employerId);
    if (employer) {
      await Notification.create({
        employerId: employer.id,
        message: `New application received for ${job.title} from ${candidate.name}.`,
      });
    }

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { candidateId, employerId, jobListingId, status } = req.query;
    const filters = {};
    if (candidateId) filters.candidateId = candidateId;
    if (jobListingId) filters.jobListingId = jobListingId;
    if (status) filters.status = status;

    const include = [
      { model: Candidate, attributes: ['id', 'name', 'email'] },
      { model: JobListing, attributes: ['id', 'title', 'location', 'employmentType', 'employerId'] },
    ];

    if (employerId) {
      include[1].where = { employerId };
    }

    const applications = await JobApplication.findAll({
      where: filters,
      include,
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const application = await JobApplication.findByPk(req.params.id, {
      include: [{ model: JobListing }, { model: Candidate }],
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }
    application.status = status;
    await application.save();

    await Notification.create({
      candidateId: application.candidateId,
      message: `Your application for ${application.JobListing.title} has been updated to ${status}.`,
    });

    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
