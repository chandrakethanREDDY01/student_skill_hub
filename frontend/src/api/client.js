import axios from 'axios';

/* ---------------- BASE URL ---------------- */
const baseURL = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_API_URL || 'http://localhost:5000');

/* ---------------- AXIOS INSTANCE ---------------- */
const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/* ---------------- REQUEST INTERCEPTOR ---------------- */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* ---------------- RESPONSE INTERCEPTOR ---------------- */
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;

    // 🔐 Auto logout if unauthorized
    if (status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }

    const message =
      error.response?.data?.error ||
      error.message ||
      'Something went wrong';

    console.error("API ERROR:", message);

    return Promise.reject({
      message,
      status
    });
  }
);

/* ---------------- HEALTH CHECK ---------------- */
export async function checkBackendHealth() {
  try {
    const { data } = await api.get('/api/health', { timeout: 5000 });
    return data?.status === 'ok';
  } catch (err) {
    console.error("Health check failed:", err.message);
    return false;
  }
}

/* ---------------- LOCAL HOST CHECK (🔥 FIX) ---------------- */
export function isLocalHost() {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
     window.location.hostname === '127.0.0.1')
  );
}

/* ---------------- AUTH ---------------- */
export async function register({ name, email, password }) {
  const { data } = await api.post('/api/auth/register', {
    name,
    email,
    password
  });
  return data;
}

export async function login({ email, password }) {
  const { data } = await api.post('/api/auth/login', {
    email,
    password
  });

  if (data?.token) {
    localStorage.setItem('token', data.token);
  }

  return data;
}

/* ---------------- USER ---------------- */
export async function submitAssessment({ name, skills, careerGoal }) {
  const { data } = await api.post('/api/user/assessment', {
    name,
    skills,
    careerGoal
  });
  return data;
}

/* ---------------- ROADMAP ---------------- */
export async function generateRoadmap({ userSkills, careerGoal, missingSkills }) {
  const { data } = await api.post('/api/roadmap/generate', {
    userSkills,
    careerGoal,
    missingSkills
  });
  return data;
}

/* ---------------- CHAT ---------------- */
export async function sendChatMessage(messages) {
  const { data } = await api.post('/api/chat', { messages });
  return data;
}

/* ---------------- LOGOUT ---------------- */
export function logout() {
  localStorage.removeItem('token');
  window.location.href = '/';
}

/* ---------------- EXPORT ---------------- */
export default api;