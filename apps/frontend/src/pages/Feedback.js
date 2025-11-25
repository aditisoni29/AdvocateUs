import React, { useState } from "react";
import { FaUser, FaLink, FaCommentAlt, FaImage, FaPaperPlane, FaCheckCircle } from "react-icons/fa";
import "./Feedback.css";

const Feedback = () => {
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    feedback: "",
    screenshot: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.url.trim() || !formData.feedback.trim()) {
      alert('Please fill in name, URL and feedback.');
      return;
    }
    setIsSubmitting(true);
    try {
      const apiBase = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:5001') + '/api/feedback/request';
      const payload = new FormData();
      payload.append('name', formData.name.trim());
      payload.append('url', formData.url.trim());
      payload.append('feedback', formData.feedback.trim());
      if (formData.screenshot) {
        payload.append('screenshot', formData.screenshot);
      }
      const res = await fetch(apiBase, { method: 'POST', body: payload });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to submit feedback');
      setSubmitSuccess(true);
      setFormData({ name: '', url: '', feedback: '', screenshot: null });
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      console.error('Feedback submit failed:', err);
      alert(err.message || 'Failed to submit feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="feedback-container">
      <div className="feedback-header">
        <h1><FaCommentAlt className="header-icon" /> Share Your Feedback</h1>
        <p>We value your input! Help us improve by sharing your thoughts.</p>
      </div>

      {submitSuccess && (
        <div className="success-message">
          <FaCheckCircle /> Thank you for your feedback! We appreciate your input.
        </div>
      )}

      <form onSubmit={handleSubmit} className="feedback-form">
        {/* Name */}
        <div className="form-group">
          <label>
            <FaUser className="input-icon" />
            <span>Name <span className="required">*</span></span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />
        </div>

        {/* URL */}
        <div className="form-group">
          <label>
            <FaLink className="input-icon" />
            <span>Page URL <span className="required">*</span></span>
          </label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            placeholder="https://example.com/page"
            required
          />
        </div>

        {/* Feedback */}
        <div className="form-group">
          <label>
            <FaCommentAlt className="input-icon" />
            <span>Your Feedback <span className="required">*</span></span>
          </label>
          <textarea
            name="feedback"
            value={formData.feedback}
            onChange={handleChange}
            placeholder="Share your thoughts, suggestions, or report any issues..."
            required
          />
          <span className="char-count">{formData.feedback.length} characters</span>
        </div>

        {/* Screenshot */}
        <div className="form-group">
          <label>
            <FaImage className="input-icon" />
            <span>Screenshot (Optional)</span>
          </label>
          <div className="file-input-wrapper">
            <input
              type="file"
              name="screenshot"
              accept="image/*"
              onChange={handleChange}
              id="screenshot-input"
            />
            <label htmlFor="screenshot-input" className="file-input-label">
              {formData.screenshot ? formData.screenshot.name : 'Choose an image...'}
            </label>
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner"></span>
              Submitting...
            </>
          ) : (
            <>
              <FaPaperPlane /> Submit Feedback
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Feedback;
