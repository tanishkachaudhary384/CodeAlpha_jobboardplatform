const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { syncDatabase } = require('./models');
const employerRoutes = require('./routes/employers');
const jobRoutes = require('./routes/jobs');
const candidateRoutes = require('./routes/candidates');
const applicationRoutes = require('./routes/applications');

const app = express();
const port = process.env.PORT || 3000;
const uploadDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const publicDir = path.join(__dirname, 'public');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));
app.use(express.static(publicDir));

app.use('/api/employers', employerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/applications', applicationRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/api/reports/applications', async (req, res) => {
  const { JobApplication } = require('./models');
  const byStatus = await JobApplication.findAll({
    attributes: ['status', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
    group: ['status'],
  });
  res.json({ report: byStatus });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

syncDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Job board backend running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to sync database:', error);
    process.exit(1);
  });
