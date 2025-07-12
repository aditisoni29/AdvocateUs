// advocateus-lawfirm/front_end/src/services/documentService.js
import axios from "axios";

// Make sure REACT_APP_API_URL ends in "/api/v1" and is set in your .env
const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1").replace(/\/+$/, "");
const NGROK_SKIP = { "ngrok-skip-browser-warning": "1" };

/**
 * Upload a new document (POST /api/v1/documents/upload).
 */
export async function uploadDocument(file, extra = {}) {
  const form = new FormData();
  form.append("file", file);
  Object.entries(extra).forEach(([key, value]) => form.append(key, value));

  const url = `${API_BASE}/documents/upload`;
  console.log("[DEBUG][documentService] Uploading to:", url);

  // Get auth token from localStorage
  const token = localStorage.getItem('authToken');
  const headers = { 
    "Content-Type": "multipart/form-data",
    ...NGROK_SKIP
  };
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await axios.post(url, form, { headers });
    console.log("[DEBUG][documentService] uploadDocument response:", res.data);
    return res.data.document;
  } catch (err) {
    console.error("[DEBUG][documentService] uploadDocument error:", err);
    throw err;
  }
}

/**
 * List all documents (GET /api/v1/documents).
 */
export async function listDocuments() {
  const fullUrl = `${API_BASE}/documents?cb=${Date.now()}`;
  console.log("[DEBUG][documentService] GET →", fullUrl);

  // Get auth token from localStorage
  const token = localStorage.getItem('authToken');
  const headers = { ...NGROK_SKIP };
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const { data } = await axios.get(fullUrl, { headers });
    console.log("[DEBUG][documentService] response.data:", data);

    // normalize returned shape:
    if (Array.isArray(data)) {
      return data;
    }
    if (Array.isArray(data.documents)) {
      return data.documents;
    }
    console.warn(
      "[DEBUG][documentService] expected an array or data.documents, got:", 
      data
    );
    return [];
  } catch (err) {
    console.error("[DEBUG][documentService] listDocuments error:", err);
    return [];
  }
}

/**
 * Fetch a signed URL for a single document (GET /api/v1/documents/:id/view).
 */
export async function getDocumentSignedUrl(docId) {
  const fullUrl = `${API_BASE}/documents/${docId}/view`;
  console.log(
    "[DEBUG][documentService] About to GET signed URL from:", 
    fullUrl
  );

  // Get auth token from localStorage
  const token = localStorage.getItem('authToken');
  const headers = { ...NGROK_SKIP };
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await axios.get(fullUrl, { headers });
    console.log(
      "[DEBUG][documentService] Raw response.data from /view:", 
      res.data
    );
    return res.data.url;
  } catch (err) {
    console.error(
      "[DEBUG][documentService] getDocumentSignedUrl error:", 
      err
    );
    return null;
  }
}
