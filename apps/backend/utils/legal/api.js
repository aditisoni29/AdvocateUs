// src/utils/api.js (for instance)
import axios from 'axios';

export async function uploadDocument(file, extra = {}) {
  const API_BASE = process.env.REACT_APP_API_URL.replace(/\/+$/, '');
  const form = new FormData();
  form.append('file', file);
  Object.entries(extra).forEach(([k, v]) => form.append(k, v));

  const res = await axios.post(
    `${API_BASE}/document/upload`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return res.data.document; // contains the new `_id`
}
