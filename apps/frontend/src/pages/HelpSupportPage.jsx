import React, { useState } from 'react';
import {
  Phone,
  Mail,
  Clock,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  CreditCard,
  FileText,
  Settings,
  Lock,
  Users,
  Send,
  CheckCircle
} from 'lucide-react';

const HelpAndSupport = () => {
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const faqs = [
    {
      id: 1,
      question: "How do I reset my password?",
      answer: "Go to the login page and click 'Forgot Password'. Enter your email address and we'll send you a reset link. Follow the instructions in the email to create a new password.",
      category: "account"
    },
    {
      id: 2,
      question: "How can I find and connect with lawyers?",
      answer: "Navigate to the 'Find Lawyers' section from your dashboard. Use filters like location, specialization, and experience to find suitable lawyers. Click 'Connect' to send them a collaboration request.",
      category: "lawyers"
    },
    {
      id: 3,
      question: "How do I invite employees to my firm?",
      answer: "Go to 'Firm Management' > 'Team Members' and click 'Invite Employee'. Enter their email address and select their role. They'll receive an invitation email to join your firm.",
      category: "account"
    },
    {
      id: 4,
      question: "Where can I view and download my invoices?",
      answer: "Access your invoices through 'Billing' > 'Invoice History'. You can view, download, or print invoices for any billing period. All invoices are also emailed to your registered email address.",
      category: "billing"
    },
    {
      id: 5,
      question: "How do I manage my case files and documents?",
      answer: "Use the 'Cases' section to create, organize, and manage your case files. You can upload documents, set deadlines, assign tasks, and share files securely with team members or clients.",
      category: "cases"
    },
    {
      id: 6,
      question: "What should I do if I'm experiencing technical issues?",
      answer: "First, try refreshing your browser or clearing your cache. If the issue persists, check our status page for any ongoing issues. For urgent technical problems, contact our support team directly.",
      category: "technical"
    }
  ];

  const categories = [
    { id: 'all', name: 'All Topics', icon: FileText },
    { id: 'billing', name: 'Billing', icon: CreditCard },
    { id: 'account', name: 'Account', icon: Users },
    { id: 'lawyers', name: 'Lawyers', icon: Users },
    { id: 'cases', name: 'Cases', icon: FileText },
    { id: 'technical', name: 'Technical Support', icon: Settings }
  ];

  const filteredFaqs = activeCategory === 'all'
    ? faqs
    : faqs.filter(faq => faq.category === activeCategory);

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const handleFormChange = (e) => {
    setSupportForm({
      ...supportForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    console.log('Support request submitted:', supportForm);
    setIsSubmitted(true);

    // Reset form after 3 seconds
    setTimeout(() => {
      setIsSubmitted(false);
      setSupportForm({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  return (
    <div style={{ maxWidth: '48rem', margin: '0 auto', padding: '1.5rem', backgroundColor: '#f9fafb', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>Help & Support</h1>
        <p style={{ color: '#4b5563' }}>Get the help you need to make the most of RBFA platform</p>
      </div>

      {/* Contact Support Card */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e7eb', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
          <MessageCircle style={{ height: '1.5rem', width: '1.5rem', color: '#2563eb', marginRight: '0.75rem' }} />
          <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: '600', color: '#111827' }}>Contact Support</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Mail style={{ height: '1.25rem', width: '1.25rem', color: '#2563eb', marginTop: '0.25rem' }} />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>Email Support</p>
              <a href="mailto:support@advocateus.in" style={{ color: '#2563eb', textDecoration: 'none' }}>
                support@advocateus.in
              </a>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Phone style={{ height: '1.25rem', width: '1.25rem', color: '#2563eb', marginTop: '0.25rem' }} />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>Phone Support</p>
              <a href="tel:+919123456789" style={{ color: '#2563eb', textDecoration: 'none' }}>
                +91 xxxxx xxxxx
              </a>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Clock style={{ height: '1.25rem', width: '1.25rem', color: '#2563eb', marginTop: '0.25rem' }} />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>Support Hours</p>
              <p style={{ color: '#4b5563' }}>Mon–Fri, 10am–6pm IST</p>
            </div>
          </div>
        </div>
      </div>

      {/* Issue Categories */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e7eb', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
          <Settings style={{ height: '1.5rem', width: '1.5rem', color: '#2563eb', marginRight: '0.75rem' }} />
          <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: '600', color: '#111827' }}>Browse by Category</h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  border: `1px solid ${activeCategory === category.id ? '#bfdbfe' : '#e5e7eb'}`,
                  transition: 'background-color 0.15s ease-in-out, border-color 0.15s ease-in-out',
                  backgroundColor: activeCategory === category.id ? '#eff6ff' : '#f9fafb',
                  color: activeCategory === category.id ? '#1d4ed8' : '#374151',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  lineHeight: '1.25rem',
                  fontWeight: '500'
                }}
              >
                <IconComponent style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQs */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e7eb', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
          <FileText style={{ height: '1.5rem', width: '1.5rem', color: '#2563eb', marginRight: '0.75rem' }} />
          <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: '600', color: '#111827' }}>Frequently Asked Questions</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredFaqs.map((faq) => (
            <div key={faq.id} style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
              <button
                onClick={() => toggleFaq(faq.id)}
                style={{
                  width: '100%',
                  padding: '1rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease-in-out'
                }}
              >
                <span style={{ fontWeight: '500', color: '#111827' }}>{faq.question}</span>
                {expandedFaq === faq.id ? (
                  <ChevronUp style={{ height: '1.25rem', width: '1.25rem', color: '#6b7280' }} />
                ) : (
                  <ChevronDown style={{ height: '1.25rem', width: '1.25rem', color: '#6b7280' }} />
                )}
              </button>

              {expandedFaq === faq.id && (
                <div style={{ padding: '0 1rem 1rem 1rem', borderTop: '1px solid #f3f4f6' }}>
                  <p style={{ color: '#4b5563', marginTop: '0.75rem' }}>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredFaqs.length === 0 && (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem 0' }}>No FAQs found for this category.</p>
        )}
      </div>

      {/* Support Request Form */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e7eb', padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
          <Send style={{ height: '1.5rem', width: '1.5rem', color: '#2563eb', marginRight: '0.75rem' }} />
          <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: '600', color: '#111827' }}>Raise a Support Request</h2>
        </div>

        {isSubmitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <CheckCircle style={{ height: '3rem', width: '3rem', color: '#10b981', margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.125rem', lineHeight: '1.75rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>Request Submitted Successfully!</h3>
            <p style={{ color: '#4b5563' }}>We'll get back to you within 24 hours.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div>
                <label htmlFor="name" style={{ display: 'block', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={supportForm.name}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', outline: 'none', boxShadow: '0 0 0 0px #2563eb', transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out' }}
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" style={{ display: 'block', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={supportForm.email}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', outline: 'none', boxShadow: '0 0 0 0px #2563eb', transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out' }}
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" style={{ display: 'block', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Subject *
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                value={supportForm.subject}
                onChange={handleFormChange}
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', outline: 'none', boxShadow: '0 0 0 0px #2563eb', transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out' }}
                placeholder="Brief description of your issue"
              />
            </div>

            <div>
              <label htmlFor="message" style={{ display: 'block', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                value={supportForm.message}
                onChange={handleFormChange}
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', outline: 'none', boxShadow: '0 0 0 0px #2563eb', transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out' }}
                placeholder="Describe your issue in detail..."
              ></textarea>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={handleSubmit}
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  padding: '0.5rem 1.5rem',
                  borderRadius: '0.375rem',
                  fontWeight: '500',
                  transition: 'background-color 0.15s ease-in-out',
                  display: 'flex',
                  alignItems: 'center',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Send style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                Submit Request
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpAndSupport;
