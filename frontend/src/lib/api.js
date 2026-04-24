const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Get token from localStorage safely
const getToken = () => {
  const token = localStorage.getItem('tf_token');
  if (!token || token === 'null' || token === 'undefined') return null;
  return token;
};

// Core fetch wrapper - always attaches token if present
export const apiFetch = async (path, options = {}) => {
  const token = getToken();

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }

  return data;
};

export default apiFetch;
