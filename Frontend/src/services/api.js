const API_BASE = 'http://localhost:8000/api';

function getToken() {
  return localStorage.getItem('cogniscan_token');
}

function authHeaders() {
  const token = getToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  };

  // Add JSON content-type for non-FormData bodies
  if (options.body && !(options.body instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(url, config);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Request failed');
    }
    return data;
  } catch (err) {
    // If backend is down, fall back gracefully
    if (err.message === 'Failed to fetch') {
      console.warn('Backend unreachable, using local mode');
      return null;
    }
    throw err;
  }
}

const api = {
  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getUsers: () => request('/auth/users'),
  getPatients: () => request('/auth/patients'),

  // Assessments
  saveAssessment: (data) => request('/assessments/save', { method: 'POST', body: JSON.stringify(data) }),
  getHistory: () => request('/assessments/history'),
  getPatientHistory: (id) => request(`/assessments/history/${id}`),
  getStats: () => request('/assessments/stats'),
  getAlerts: () => request('/assessments/alerts'),

  // Analysis
  analyzeSpeech: (audioBlob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    return request('/analysis/speech', { method: 'POST', body: formData });
  },
  analyzeFacial: (framesBase64Array) => {
    const formData = new FormData();
    formData.append('frames', JSON.stringify(framesBase64Array));
    return request('/analysis/facial', { method: 'POST', body: formData });
  },
};

export default api;
