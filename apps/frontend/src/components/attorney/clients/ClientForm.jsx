import React from 'react';

const ClientForm = ({
  formData, onChange, onSubmit, onCancel,
  isEdit, loading, tags, setTags,
  documents, setDocuments, availableTags
}) => {
  const handleTagAdd = (e) => {
    const value = e.target.value;
    if (!tags.includes(value)) {
      setTags([...tags, value]);
    }
  };

  const handleTagRemove = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fakeURL = URL.createObjectURL(file);
    setDocuments([...documents, { name: file.name, url: fakeURL }]);
  };

  return (
    <form onSubmit={onSubmit} className="client-management-form" style={{ maxWidth: '700px', margin: '0 auto', background: '#fff', borderRadius: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {["name", "email", "phone", "company", "address", "pan_or_aadhar", "notes"].map(field => (
        <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <label style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.2rem' }}>{field.replace(/_/g, ' ')}</label>
          <input
            type={field === "email" ? "email" : "text"}
            name={field}
            value={formData[field]}
            onChange={onChange}
            required={["name", "email"].includes(field)}
            style={{ fontWeight: 700, fontSize: '1rem', padding: '0.7rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: '#f9fafb' }}
          />
        </div>
      ))}

      <label style={{ fontWeight: 700, color: '#1f2937' }}>Status</label>
      <select name="status" value={formData.status} onChange={onChange} style={{ fontWeight: 700, fontSize: '1rem', padding: '0.7rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: '#f9fafb' }}>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="inactive">Inactive</option>
      </select>

      <label style={{ fontWeight: 700, color: '#1f2937' }}>Type</label>
      <select name="type" value={formData.type} onChange={onChange} style={{ fontWeight: 700, fontSize: '1rem', padding: '0.7rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: '#f9fafb' }}>
        <option value="individual">Individual</option>
        <option value="organization">Organization</option>
      </select>

      <label style={{ fontWeight: 700, color: '#1f2937' }}>Tags</label>
      <div className="tag-container" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
        {tags.map(tag => (
          <span className="tag-chip" key={tag} style={{ fontWeight: 600 }}>{tag} <span onClick={() => handleTagRemove(tag)} style={{ cursor: 'pointer', marginLeft: '0.3rem' }}>×</span></span>
        ))}
        <select onChange={handleTagAdd} defaultValue="" style={{ fontWeight: 600, padding: '0.4rem 0.8rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: '#f9fafb' }}>
          <option value="" disabled>Add Tag</option>
          {availableTags.filter(tag => !tags.includes(tag)).map(tag => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>
      </div>

      <label style={{ fontWeight: 700, color: '#1f2937' }}>Upload Documents</label>
      <input type="file" onChange={handleFileChange} style={{ fontWeight: 600, padding: '0.4rem 0.8rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: '#f9fafb' }} />
      <ul style={{ margin: '0.5rem 0 1rem 0', padding: 0, listStyle: 'none' }}>
        {documents.map(doc => (
          <li key={doc.name} style={{ fontWeight: 600 }}>{doc.name}</li>
        ))}
      </ul>

      <div className="form-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ background: '#e5e7eb', color: '#374151', fontWeight: 700, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem', border: 'none' }}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ background: '#3b82f6', color: '#fff', fontWeight: 700, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem', border: 'none' }}>
          {isEdit ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;
