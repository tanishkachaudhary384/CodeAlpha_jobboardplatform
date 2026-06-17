const express = require('express');
const { Op } = require('sequelize');
const { JobListing, Employer } = require('../models');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { title, description, location, employmentType, salaryRange, isRemote, employerId } = req.body;
    if (!title || !description || !location || !employmentType || !employerId) {
      return res.status(400).json({ error: 'title, description, location, employmentType, employerId are required' });
    }
    const employer = await Employer.findByPk(employerId);
    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }
    const job = await JobListing.create({
      title,
      description,
      location,
      employmentType,
      salaryRange,
      isRemote: !!isRemote,
      employerId,
    });
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { search, location, employmentType, isRemote, status, employerId } = req.query;
    const filters = {};

    if (search) {
      filters[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }
    if (location) filters.location = { [Op.like]: `%${location}%` };
    if (employmentType) filters.employmentType = employmentType;
    if (status) filters.status = status;
    if (typeof isRemote !== 'undefined') filters.isRemote = isRemote === 'true';
    if (employerId) filters.employerId = employerId;

    const jobs = await JobListing.findAll({
      where: filters,
      include: [{ model: Employer, attributes: ['id', 'name', 'company', 'email'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await JobListing.findByPk(req.params.id, {
      include: [{ model: Employer, attributes: ['id', 'name', 'company', 'email'] }],
    });
    if (!job) {
      return res.status(404).json({ error: 'Job listing not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const job = await JobListing.findByPk(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job listing not found' });
    }
    await job.update(req.body);
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
