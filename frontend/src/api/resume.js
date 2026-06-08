import api from './client';

/* ---------------- UPLOAD RESUME ---------------- */
export const uploadResume = async (formData) => {
  try {
    const { data } = await api.post('/api/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return data;

  } catch (error) {
    console.error('Upload error:', error);

    throw {
      message: error?.message || 'Resume upload failed',
      status: error?.status
    };
  }
};

/* ---------------- ALIAS ---------------- */
export const analyzeResume = uploadResume;

/* ---------------- GENERATE ROADMAP ---------------- */
export const generateRoadmapFromResume = async (
  skills,
  careerGoal,
  missingSkills
) => {
  try {
    const { data } = await api.post('/api/resume/generate-roadmap', {
      skills,
      careerGoal,
      missingSkills,
    });

    return data;

  } catch (error) {
    console.error('Roadmap error:', error);

    throw {
      message: error?.message || 'Roadmap generation failed',
      status: error?.status
    };
  }
};

/* ---------------- HEALTH CHECK ---------------- */
export const checkResumeAnalyzerHealth = async () => {
  try {
    const { data } = await api.get('/api/resume/health');
    return data;

  } catch (error) {
    console.error('Health check error:', error);

    return {
      status: 'error',
      message: 'Resume service unavailable'
    };
  }
};