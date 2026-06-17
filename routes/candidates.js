const express = require('express');
const multer = require('multer');
const path = require('path');
const { Candidate, Resume, JobApplication, JobListing } = require('../models');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${timestamp}_${safeName}`);
  },
});

const upload = multer({ storage });

router.get('/', async (req, res) => {
  try {
    const candidates = await Candidate.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, headline } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }
    const candidate = await Candidate.create({ name, email, phone, headline });
    res.status(201).json(candidate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:candidateId/resumes', upload.single('resume'), async (req, res) => {
  try {
    const candidate = await Candidate.findByPk(req.params.candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Resume file is required' });
    }
    const resume = await Resume.create({
      candidateId: candidate.id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json(resume);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:candidateId/resumes', async (req, res) => {
  try {
    const resumes = await Resume.findAll({
      where: { candidateId: req.params.candidateId },
      order: [['createdAt', 'DESC']],
    });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:candidateId/applications', async (req, res) => {
  try {
    const applications = await JobApplication.findAll({
      where: { candidateId: req.params.candidateId },
      include: [{ model: JobListing }],
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
