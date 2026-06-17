# Job Board Backend

Express.js backend for a job board platform with employer, candidate, job, resume, and application management.

## Features

- Employer, candidate, and job listing models
- Resume upload with file storage
- Job search filters by title, location, employment type, remote, and status
- Apply for jobs with resume selection and cover letter
- Application status updates and notifications
- Reporting endpoint for application status counts

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. API base path:

```
http://localhost:3000/api
```

## Example endpoints

- `POST /api/employers`
- `POST /api/jobs`
- `GET /api/jobs`
- `POST /api/candidates`
- `POST /api/candidates/:candidateId/resumes`
- `POST /api/applications`
- `PATCH /api/applications/:id/status`
- `GET /api/reports/applications`
