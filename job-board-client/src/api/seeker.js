import api from './client';

export const getSavedJobs = async () => {
  const res = await api.get('/seeker/saved-jobs');
  return res.data;
};

export const getApplications = async () => {
  const res = await api.get('/seeker/applications');
  return res.data;
};

export const updateProfile = async (formData) => {
  const data = new FormData();
  if (formData.name !== undefined) data.append('name', formData.name);
  if (formData.dob !== undefined) data.append('dob', formData.dob);
  if (formData.phone !== undefined) data.append('phone', formData.phone);
  if (formData.interestedIn !== undefined) data.append('interestedIn', formData.interestedIn);
  if (formData.bio !== undefined) data.append('bio', formData.bio);
  data.append('skills', JSON.stringify(formData.skills || []));
  if (formData.resumeFile) {
    data.append('resume', formData.resumeFile);
  } else if (formData.resumeUrl !== undefined) {
    data.append('resumeUrl', formData.resumeUrl);
  }
  const res = await api.put('/seeker/profile', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};
