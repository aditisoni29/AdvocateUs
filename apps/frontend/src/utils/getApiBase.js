const DEFAULT_API_BASE = 'http://localhost:5001/api/v1';

const stripTrailingSlashes = (value) => value.replace(/\/+$/, '');

export const getApiBase = () => {
  const fromEnv = process.env.REACT_APP_API_URL;
  if (!fromEnv || fromEnv === 'null' || fromEnv === 'undefined') {
    return DEFAULT_API_BASE;
  }
  return stripTrailingSlashes(fromEnv);
};

export const buildApiUrl = (path = '') => {
  const base = getApiBase();
  if (!path) return base;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};


