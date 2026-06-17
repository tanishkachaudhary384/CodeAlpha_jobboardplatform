const employerSelect = document.querySelector('#job-form select[name="employerId"]');
const candidateSelect = document.querySelector('#resume-form select[name="candidateId"]');
const applyCandidateSelect = document.querySelector('#apply-form select[name="candidateId"]');
const applyJobSelect = document.querySelector('#apply-form select[name="jobListingId"]');
const applyResumeSelect = document.querySelector('#apply-form select[name="resumeId"]');
const searchForm = document.getElementById('search-form');
const jobResults = document.getElementById('job-results');
const applicationList = document.getElementById('application-list');

const loadEmployers = async () => {
  const response = await fetch('/api/employers');
  const employers = await response.json();
  employerSelect.innerHTML = '<option value="">Select employer</option>' + employers.map(emp => `<option value="${emp.id}">${emp.company} (${emp.name})</option>`).join('');
};

const loadCandidates = async () => {
  const response = await fetch('/api/candidates');
  const candidates = await response.json();
  const options = candidates.map(c => `<option value="${c.id}">${c.name} (${c.email})</option>`).join('');
  candidateSelect.innerHTML = '<option value="">Select candidate</option>' + options;
  applyCandidateSelect.innerHTML = '<option value="">Select candidate</option>' + options;
};

const loadJobs = async (query = {}) => {
  const queryString = new URLSearchParams(query).toString();
  const response = await fetch(`/api/jobs?${queryString}`);
  const jobs = await response.json();
  applyJobSelect.innerHTML = '<option value="">Select job</option>' + jobs.map(job => `<option value="${job.id}">${job.title} - ${job.location}</option>`).join('');
  jobResults.innerHTML = jobs.length ? jobs.map(job => `
    <div class="job-card">
      <h3>${job.title}</h3>
      <p>${job.description}</p>
      <p><strong>Location:</strong> ${job.location}</p>
      <p><strong>Type:</strong> ${job.employmentType} ${job.isRemote ? '| Remote' : ''}</p>
      <p><strong>Employer:</strong> ${job.Employer.company}</p>
      <small>Status: ${job.status}</small>
    </div>
  `).join('') : '<p>No jobs found.</p>';
};

const loadApplications = async () => {
  const response = await fetch('/api/applications');
  const applications = await response.json();
  applicationList.innerHTML = applications.length ? applications.map(app => `
    <div class="application-card">
      <h3>${app.JobListing.title}</h3>
      <p><strong>Candidate:</strong> ${app.Candidate.name}</p>
      <p><strong>Status:</strong> ${app.status}</p>
      <p><strong>Applied:</strong> ${new Date(app.createdAt).toLocaleString()}</p>
      <small>Cover letter: ${app.coverLetter || 'None'}</small>
    </div>
  `).join('') : '<p>No applications yet.</p>';
};

const refreshResumes = async (candidateId) => {
  applyResumeSelect.innerHTML = '<option value="">Select resume</option>';
  if (!candidateId) return;
  const response = await fetch(`/api/candidates/${candidateId}/resumes`);
  const resumes = await response.json();
  applyResumeSelect.innerHTML = '<option value="">Select resume</option>' + resumes.map(resume => `<option value="${resume.id}">${resume.originalName}</option>`).join('');
};

const showMessage = (selector, text, isError = false) => {
  const el = document.getElementById(selector);
  el.textContent = text;
  el.style.color = isError ? '#b91c1c' : '#0f5132';
};

const handleForm = async (formId, url, method = 'POST', onSuccess = null) => {
  const form = document.getElementById(formId);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    let fetchOptions;
    const targetUrl = typeof url === 'function' ? url() : url;

    if (form.enctype === 'multipart/form-data') {
      fetchOptions = { method, body: data };
    } else {
      const body = {};
      data.forEach((value, key) => {
        if (key === 'isRemote') {
          body[key] = form.elements[key].checked;
        } else {
          body[key] = value;
        }
      });
      fetchOptions = { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
    }

    try {
      const response = await fetch(targetUrl, fetchOptions);
      const result = await response.json();
      if (!response.ok) {
        showMessage(`${formId.split('-')[0]}-message`, result.error || 'Failed to submit', true);
        return;
      }
      showMessage(`${formId.split('-')[0]}-message`, 'Saved successfully.');
      form.reset();
      if (onSuccess) onSuccess(result);
      await refreshPageData();
      if (formId === 'resume-form') {
        const candidateSelectValue = document.querySelector('#apply-form select[name="candidateId"]').value;
        if (candidateSelectValue) refreshResumes(candidateSelectValue);
      }
    } catch (error) {
      showMessage(`${formId.split('-')[0]}-message`, error.message, true);
    }
  });
};

const refreshPageData = async () => {
  await Promise.all([loadEmployers(), loadCandidates(), loadJobs(), loadApplications()]);
};

handleForm('employer-form', '/api/employers');
handleForm('candidate-form', '/api/candidates');
handleForm('job-form', '/api/jobs');
handleForm('resume-form', () => {
  const candidateId = document.querySelector('#resume-form select[name="candidateId"]').value;
  return `/api/candidates/${candidateId}/resumes`;
}, 'POST');
handleForm('apply-form', '/api/applications');

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(searchForm);
  const params = {};
  formData.forEach((value, key) => {
    if (key === 'isRemote') {
      if (searchForm.elements.isRemote.checked) params.isRemote = 'true';
    } else if (value) {
      params[key] = value;
    }
  });
  await loadJobs(params);
});

applyCandidateSelect.addEventListener('change', (event) => {
  refreshResumes(event.target.value);
});

candidateSelect.addEventListener('change', async (event) => {
  const candidateId = event.target.value;
  if (candidateId) {
    const response = await fetch(`/api/candidates/${candidateId}/resumes`);
    const resumes = await response.json();
    document.querySelector('#resume-form input[name="resume"]').value = '';
  }
});

window.addEventListener('DOMContentLoaded', async () => {
  await refreshPageData();
});
