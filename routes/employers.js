const express = require('express');
const { Employer, JobListing, JobApplication, Candidate, Notification } = require('../models');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, company } = req.body;
    if (!name || !email || !company) {
      return res.status(400).json({ error: 'name, email, and company are required' });
    }
    const employer = await Employer.create({ name, email, company });
    res.status(201).json(employer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const employers = await Employer.findAll({
      include: [{ model: JobListing }],
      order: [['createdAt', 'DESC']],
    });
    res.json(employers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const employer = await Employer.findByPk(req.params.id, {
      include: [{ model: JobListing }],
    });
    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }
    res.json(employer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/applications', async (req, res) => {
  try {
    const applications = await JobApplication.findAll({
      include: [
        {
          model: JobListing,
          where: { employerId: req.params.id },
        },
        { model: Candidate, attributes: ['id', 'name', 'email', 'phone'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/notifications', async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { employerId: req.params.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
