const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite',
  logging: false,
});

const Employer = sequelize.define('Employer', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  company: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

const Candidate = sequelize.define('Candidate', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  phone: {
    type: DataTypes.STRING,
  },
  headline: {
    type: DataTypes.STRING,
  },
});

const JobListing = sequelize.define('JobListing', {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  employmentType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  salaryRange: {
    type: DataTypes.STRING,
  },
  isRemote: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'open',
  },
});

const Resume = sequelize.define('Resume', {
  filename: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  originalName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  mimeType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  size: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  notes: {
    type: DataTypes.TEXT,
  },
});

const JobApplication = sequelize.define('JobApplication', {
  coverLetter: {
    type: DataTypes.TEXT,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'submitted',
  },
  resumeId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
});

const Notification = sequelize.define('Notification', {
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

Employer.hasMany(JobListing, { foreignKey: 'employerId' });
JobListing.belongsTo(Employer, { foreignKey: 'employerId' });

Candidate.hasMany(Resume, { foreignKey: 'candidateId' });
Resume.belongsTo(Candidate, { foreignKey: 'candidateId' });

Candidate.hasMany(JobApplication, { foreignKey: 'candidateId' });
JobApplication.belongsTo(Candidate, { foreignKey: 'candidateId' });

Resume.hasMany(JobApplication, { foreignKey: 'resumeId' });
JobApplication.belongsTo(Resume, { foreignKey: 'resumeId' });

JobListing.hasMany(JobApplication, { foreignKey: 'jobListingId' });
JobApplication.belongsTo(JobListing, { foreignKey: 'jobListingId' });

Employer.hasMany(Notification, { foreignKey: 'employerId' });
Notification.belongsTo(Employer, { foreignKey: 'employerId' });
Candidate.hasMany(Notification, { foreignKey: 'candidateId' });
Notification.belongsTo(Candidate, { foreignKey: 'candidateId' });

const syncDatabase = async () => {
  await sequelize.sync({ alter: true });
};

module.exports = {
  sequelize,
  Employer,
  Candidate,
  JobListing,
  Resume,
  JobApplication,
  Notification,
  syncDatabase,
};
