import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Filter, Download, Mail, Edit, Trash2,
  Check, Clock, AlertCircle, CreditCard, Save, X
} from 'lucide-react';
import api from '../../api/invoiceApi';
import generatePDF from '../../utils/legal/generatePDF';

const InvoiceBillingSystem = () => {
  const [invoices, setInvoices] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [notifications, setNotifications] = useState([]);

  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    lawyerName: '',
    lawyerEmail: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    services: [{ description: '', quantity: 1, price: 0 }]
  });

useEffect(() => {
  const token = localStorage.getItem('token');
  if (!token) return;

  // Fallback from cache
  const saved = localStorage.getItem('invoices');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setInvoices(parsed);
      }
    } catch (e) {
      console.warn("Failed to parse saved invoices", e);
    }
  }

  // Re-fetch from backend
  fetchInvoices();
}, []);



const fetchInvoices = async () => {
  try {
    const res = await api.get('/');
    if (!res.data || !Array.isArray(res.data)) {
      throw new Error("Invalid API response");
    }

    if (res.data.length === 0) {
      console.warn("No invoices found for user");
      return;
    }

    const formatted = res.data.map((invoice) => ({

  // Fallback from cache
  const saved = localStorage.getItem('invoices');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setInvoices(parsed);
      }
    } catch (e) {
      console.warn("Failed to parse saved invoices", e);
    }
  }

  // Re-fetch from backend
  fetchInvoices();
}, []);



const fetchInvoices = async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    addNotification("You are not logged in", "error");
    return;
  }

  try {
    const res = await api.get('/', {
      headers: {
        Authorization: `Bearer ${token}` // ✅ Ensure token is passed on reload too
      }
    });

    if (!res.data || !Array.isArray(res.data)) {
      throw new Error("Invalid data from API");
    }

    if (res.data.length === 0) {
      console.warn("API returned empty array — skipping overwrite");
      return;
    }

    const converted = res.data.map((invoice) => ({
      id: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.clientName,
      clientEmail: invoice.clientEmail,
      lawyerName: invoice.lawyerName,
      lawyerEmail: invoice.lawyerEmail,
      totalAmount: invoice.totalAmount,
      dateIssued: invoice.dateIssued?.split('T')[0] || '',
      status: invoice.status,
      services: invoice.services
    }));

    setInvoices(formatted);
    localStorage.setItem('invoices', JSON.stringify(formatted));
  } catch (err) {
    console.error("Failed to load invoices", err);
    const fallback = localStorage.getItem('invoices');
    if (fallback) {
      try {
        const parsed = JSON.parse(fallback);
        setInvoices(parsed);
      } catch (e) {
        console.warn("Fallback parse failed", e);
      services: invoice.services.map((s) => ({
        description: s.description,
        quantity: s.quantity,
        price: s.price
      }))
    }));

    setInvoices(converted);
    localStorage.setItem('invoices', JSON.stringify(converted));
  } catch (err) {
    console.error("API failed:", err);
    addNotification("Could not refresh invoices — showing cached data", "error");

    const cached = localStorage.getItem('invoices');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setInvoices(parsed);
        }
      } catch (e) {
        console.warn("Failed to parse fallback cache", e);
      }
    }
  }
};




  const addNotification = (message, type = 'success') => {
    const notification = { id: Date.now(), message, type };
    setNotifications(prev => [...prev, notification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 3000);
  };

  const calculateTotal = () => {
    return formData.services.reduce((total, service) =>
      total + (service.quantity * service.price), 0);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !formData.clientName.trim() ||
    !formData.invoiceNumber.trim() ||
    !formData.lawyerName.trim() ||
    !formData.lawyerEmail.trim() ||
    !formData.clientEmail.trim()
  ) {
    addNotification('Please fill in all required fields', 'error');
    return;
  }

  const invoicePayload = {
    invoiceNumber: formData.invoiceNumber,
    clientName: formData.clientName,
    clientEmail: formData.clientEmail,
    lawyerName: formData.lawyerName,
    lawyerEmail: formData.lawyerEmail,
    totalAmount: calculateTotal(),
    dateIssued: formData.invoiceDate,
    status: 'Pending',
    services: formData.services.map(service => ({
      description: service.description,
      quantity: service.quantity,
      price: service.price
    }))
  };

  const token = localStorage.getItem('token');
  if (!token) {
    addNotification('You are not logged in', 'error');
    return;
  }

  try {
    const res = await api.post('/', invoicePayload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // ✅ Add newly created invoice to state and localStorage
    const newInvoice = {
      id: res.data._id,
      ...invoicePayload
    };

    const updatedInvoices = [...invoices, newInvoice];
    setInvoices(updatedInvoices);
    localStorage.setItem('invoices', JSON.stringify(updatedInvoices));

    addNotification("Invoice created successfully");
    setShowCreateForm(false);
    resetForm();
  } catch (err) {
    console.error(err);
    addNotification("Failed to create invoice", 'error');
  }
};


  const resetForm = () => {
    setFormData({
      clientName: '',
      clientEmail: '',
      lawyerName: '',
      lawyerEmail: '',
      invoiceNumber: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      services: [{ description: '', quantity: 1, price: 0 }]
    });
  };

  const markAsPaid = async (invoiceId) => {
    try {
      const invoiceToUpdate = invoices.find(inv => inv.id === invoiceId);
      if (!invoiceToUpdate) return;
      await api.put(`/${invoiceId}`, { ...invoiceToUpdate, status: 'Paid' });
      addNotification("Invoice marked as paid");
      fetchInvoices();
    } catch (err) {
      console.error(err);
      addNotification("Failed to mark as paid", 'error');
    }
  };

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      services: [...prev.services, { description: '', quantity: 1, price: 0 }]
    }));
  };

  const updateService = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.map((service, i) =>
        i === index ? { ...service, [field]: value } : service
      )
    }));
  };

  const removeService = (index) => {
    if (formData.services.length > 1) {
      setFormData(prev => ({
        ...prev,
        services: prev.services.filter((_, i) => i !== index)
      }));
    }
  };

  const initiatePayment = (invoice) => {
    addNotification(`Payment initiated for ${invoice.invoiceNumber}`);
  };

  const downloadPDF = (invoice) => {
    try {
      generatePDF(invoice);
      addNotification("PDF downloaded successfully");
    } catch (err) {
      console.error(err);
      addNotification("Failed to download PDF", "error");
    }
  };

  const sendEmail = (invoice) => {
    try {
      generatePDF(invoice);
      const clientEmail = invoice.clientEmail || "";
      const subject = `Invoice #${invoice.invoiceNumber}`;
      const body = `
Dear ${invoice.clientName},

Please find attached your invoice.

Invoice Number: ${invoice.invoiceNumber}
Total Amount: ₹${invoice.totalAmount.toFixed(2)}

Regards,
AdvocateUs`.trim();
      const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(clientEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(gmailLink, "_blank");
    } catch (err) {
      console.error(err);
      addNotification("Failed to generate PDF or open Gmail", "error");
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'invoice-status-paid';
      case 'Pending': return 'invoice-status-pending';
      case 'Overdue': return 'invoice-status-overdue';
      default: return 'invoice-status-default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Paid': return <Check className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Overdue': return <AlertCircle className="w-4 h-4" />;
      default: return null;
    }
  };
 

  return (
    <div className="invoice-billing-system">
      {/* Header */}
      <header className="invoice-header">
        <div className="invoice-header-content">
          <div className="invoice-logo-section">
            <h1 className="invoice-logo-title">AdvocateUs</h1>
            <span className="invoice-separator">|</span>
            <span className="invoice-subtitle">Invoice Billing</span>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="invoice-create-btn"
          >
            <Plus className="w-5 h-5" />
            <span>Create Invoice</span>
          </button>
        </div>
      </header>

      {/* Notifications */}
      <div className="invoice-notifications-container">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`invoice-notification ${
              notification.type === 'error'
                ? 'invoice-notification-error'
                : 'invoice-notification-success'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <Check className="w-5 h-5" />
            )}
            <span>{notification.message}</span>
          </div>
        ))}
      </div>

      <div className="invoice-main-content-wrapper">
        {/* Create Invoice Modal */}
        {showCreateForm && (
          <div className="invoice-modal-overlay">
            <div className="invoice-modal-content">
              <div className="invoice-modal-header">
                <h2 className="invoice-modal-title">Create New Invoice</h2>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="invoice-modal-close-btn"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="invoice-form">
                <div className="invoice-form-grid">
  <div>
    <label className="invoice-form-label">Client Name *</label>
    <input
      type="text"
      value={formData.clientName}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, clientName: e.target.value }))
      }
      className="invoice-form-input"
      required
    />
  </div>
  <div>
    <label className="invoice-form-label">Invoice Number *</label>
    <input
      type="text"
      value={formData.invoiceNumber}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, invoiceNumber: e.target.value }))
      }
      className="invoice-form-input"
      required
    />
  </div>
</div>

<div className="invoice-form-grid">
  <div>
    <label className="invoice-form-label">Client Email *</label>
    <input
      type="email"
      value={formData.clientEmail}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, clientEmail: e.target.value }))
      }
      className="invoice-form-input"
      required
    />
  </div>
  <div>
    <label className="invoice-form-label">Invoice Date</label>
    <input
      type="date"
      value={formData.invoiceDate}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, invoiceDate: e.target.value }))
      }
      className="invoice-form-input"
    />
  </div>
</div>

<div className="invoice-form-grid">
  <div>
    <label className="invoice-form-label">Lawyer Name *</label>
    <input
      type="text"
      value={formData.lawyerName}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, lawyerName: e.target.value }))
      }
      className="invoice-form-input"
      required
    />
  </div>
  <div>
    <label className="invoice-form-label">Lawyer Email *</label>
    <input
      type="email"
      value={formData.lawyerEmail}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, lawyerEmail: e.target.value }))
      }
      className="invoice-form-input"
      required
    />
  </div>
</div>

                <div>
  <label className="invoice-form-label">Client Email *</label>
  <input
    type="email"
    value={formData.clientEmail}
    onChange={(e) =>
      setFormData((prev) => ({ ...prev, clientEmail: e.target.value }))
    }
    className="invoice-form-input"
    required
  />
</div>


                <div>
                  <label className="invoice-form-label">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={formData.invoiceDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, invoiceDate: e.target.value }))}
                    className="invoice-form-input"
                  />
                </div>
                

                <div>
                  <div className="invoice-form-section-header">
                    <h3 className="invoice-form-section-title">Services</h3>
                    <button
                      type="button"
                      onClick={addService}
                      className="invoice-add-service-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Service</span>
                    </button>
                  </div>

                  <div className="invoice-services-list">
                    {formData.services.map((service, index) => (
                      <div key={index} className="invoice-service-item">
                        <div className="invoice-service-field">
                          <label className="invoice-form-label">
                            Service Description
                          </label>
                          <input
                            type="text"
                            value={service.description}
                            onChange={(e) => updateService(index, 'description', e.target.value)}
                            className="invoice-form-input"
                            placeholder="e.g., Legal Consultation"
                          />
                        </div>
                        <div className="invoice-service-field">
                          <label className="invoice-form-label">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={service.quantity}
                            onChange={(e) => updateService(index, 'quantity', parseInt(e.target.value) || 1)}
                            className="invoice-form-input"
                          />
                        </div>
                        <div className="invoice-service-field">
                          <label className="invoice-form-label">
                            Price (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
  placeholder="Enter price"
  value={service.price === 0 ? '' : service.price}
  onChange={(e) => {
    let input = e.target.value;
    input = input.replace(/^0+(?!\.)/, '');
    const price = input === '' ? 0 : parseFloat(input);
    updateService(index, 'price', price);
  }}
  className="invoice-form-input"
                          />
                        </div>
                        <div className="invoice-service-total-section">
                          <div className="invoice-service-total-label">
                            Total
                          </div>
                          <div className="invoice-service-total-amount">
                            ₹{(service.quantity * service.price).toFixed(2)}
                          </div>
                          {formData.services.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeService(index)}
                              className="invoice-remove-service-btn"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="invoice-total-amount-display">
                    <div className="invoice-total-amount-label">Total Amount:</div>
                    <div className="invoice-total-amount-value">₹{calculateTotal().toFixed(2)}</div>
                  </div>
                </div>

                <div className="invoice-form-actions">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="invoice-cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="invoice-submit-btn"
                  >
                    <Save className="w-4 h-4" />
                    <span>Create Invoice</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Invoice Detail Modal */}
        {selectedInvoice && (
          <div className="invoice-modal-overlay">
            <div className="invoice-modal-content">
              <div className="invoice-modal-header">
                <h2 className="invoice-modal-title">Invoice Details</h2>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="invoice-modal-close-btn"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="invoice-detail-grid">
                <div>
                  <h3 className="invoice-detail-section-title">Invoice Information</h3>
                  <div className="invoice-detail-info-list">
                    <p><span className="invoice-detail-label">Invoice Number:</span> {selectedInvoice.invoiceNumber}</p>
                    <p><span className="invoice-detail-label">Client:</span> {selectedInvoice.clientName}</p>
                    <p><span className="invoice-detail-label">Date:</span> {selectedInvoice.dateIssued}</p>
                    <div className="invoice-detail-status">
                      <span className="invoice-detail-label">Status:</span>
                      <span className={`invoice-status-badge ${getStatusColor(selectedInvoice.status)}`}>
                        {getStatusIcon(selectedInvoice.status)}
                        <span>{selectedInvoice.status}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="invoice-detail-section-title">Amount</h3>
                  <p className="invoice-detail-total-amount">₹{selectedInvoice.totalAmount.toFixed(2)}</p>
                </div>
              </div>

              <div className="invoice-detail-services-section">
                <h3 className="invoice-detail-section-title">Services</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2 text-left font-bold">Description</th>
                        <th className="border p-2 text-center font-bold">Quantity</th>
                        <th className="border p-2 text-right font-bold">Unit Price</th>
                        <th className="border p-2 text-right font-bold">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.services.map((service, idx) => (
                        <tr key={idx}>
                          <td className="border p-2">{service.description}</td>
                          <td className="border p-2 text-center">{service.quantity}</td>
                          <td className="border p-2 text-right">
                            ₹{service.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="border p-2 text-right">
                            ₹{(service.quantity * service.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {/* Subtotal, Tax, Total rows */}
                  <div className="flex flex-col items-end mt-4 space-y-1">
                    {/* Subtotal */}
                    <div className="flex w-full max-w-md justify-between">
                      <span className="font-medium">Subtotal</span>
                      <span>
                        ₹{selectedInvoice.services.reduce((sum, s) => sum + s.quantity * s.price, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {/* Tax (10%) */}
                    <div className="flex w-full max-w-md justify-between">
                      <span className="font-medium">Tax (10%)</span>
                      <span>
                        ₹{(selectedInvoice.services.reduce((sum, s) => sum + s.quantity * s.price, 0) * 0.10).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {/* Total */}
                    <div className="flex w-full max-w-md justify-between border-t border-gray-300 pt-2 mt-2">
                      <span className="font-bold text-lg">Total</span>
                      <span className="font-bold text-lg">
                        ₹{(selectedInvoice.services.reduce((sum, s) => sum + s.quantity * s.price, 0) * 1.10).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="invoice-detail-actions">
                <button
                  onClick={() => downloadPDF(selectedInvoice)}
                  className="invoice-action-button-secondary"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => sendEmail(selectedInvoice)}
                  className="invoice-action-button-primary"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Email</span>
                </button>
                {selectedInvoice.status !== 'Paid' && (
                  <>
                    <button
                      onClick={() => initiatePayment(selectedInvoice)}
                      className="invoice-action-button-success"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Accept Payment</span>
                    </button>
                    <button
                      onClick={() => markAsPaid(selectedInvoice.id)}
                      className="invoice-action-button-paid"
                    >
                      <Check className="w-4 h-4" />
                      <span>Mark as Paid</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="invoice-content-area">
          {/* Search and Filter Bar */}
          <div className="invoice-filter-bar">
            <div className="invoice-filter-controls">
              <div className="invoice-search-input-wrapper">
                <Search className="invoice-search-icon" />
                <input
                  type="text"
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="invoice-search-input"
                />
              </div>
              <div className="invoice-status-filter-wrapper">
                <Filter className="invoice-filter-icon" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="invoice-status-select"
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>
            <div className="invoice-count-display">
              {filteredInvoices.length} of {invoices.length} invoices
            </div>
          </div>

          {/* Invoice Table */}
          <div className="invoice-table-responsive">
            <table className="invoice-list-table">
              <thead>
                <tr className="invoice-table-header-row">
                  <th className="invoice-table-header">
                    Invoice Number
                  </th>
                  <th className="invoice-table-header">
                    Client Name
                  </th>
                  <th className="invoice-table-header">
                    Total Amount
                  </th>
                  <th className="invoice-table-header">
                    Date Issued
                  </th>
                  <th className="invoice-table-header">
                    Status
                  </th>
                  <th className="invoice-table-header">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="invoice-table-body">
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="invoice-table-row" onClick={() => setSelectedInvoice(invoice)}>
                    <td className="invoice-table-cell">
                      <div className="invoice-cell-text-bold">{invoice.invoiceNumber}</div>
                    </td>
                    <td className="invoice-table-cell">
                      <div className="invoice-cell-text">{invoice.clientName}</div>
                    </td>
                    <td className="invoice-table-cell">
                      <div className="invoice-cell-text-bold">₹{invoice.totalAmount.toFixed(2)}</div>
                    </td>
                    <td className="invoice-table-cell">
                      <div className="invoice-cell-text">{invoice.dateIssued}</div>
                    </td>
                    <td className="invoice-table-cell">
                      <span className={`invoice-status-badge ${getStatusColor(invoice.status)}`}>
                        {getStatusIcon(invoice.status)}
                        <span>{invoice.status}</span>
                      </span>
                    </td>
                    <td className="invoice-table-cell">
                      <div className="invoice-actions-cell">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedInvoice(invoice); }}
                          className="invoice-icon-button"
                          title="View Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); downloadPDF(invoice); }}
                          className="invoice-icon-button"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); sendEmail(invoice); }}
                          className="invoice-icon-button-green"
                          title="Send Email"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInvoices.length === 0 && (
            <div className="invoice-no-results">
              <div className="invoice-no-results-text">No invoices found</div>
              <p className="invoice-no-results-subtext">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="invoice-summary-stats">
          <div className="invoice-stat-card">
            <div className="invoice-stat-content">
              <p className="invoice-stat-label">Total Invoices</p>
              <p className="invoice-stat-value">{invoices.length}</p>
            </div>
          </div>
          <div className="invoice-stat-card">
            <div className="invoice-stat-content">
              <p className="invoice-stat-label">Paid</p>
              <p className="invoice-stat-value invoice-stat-value-green">
                {invoices.filter(i => i.status === 'Paid').length}
              </p>
            </div>
          </div>
          <div className="invoice-stat-card">
            <div className="invoice-stat-content">
              <p className="invoice-stat-label">Pending</p>
              <p className="invoice-stat-value invoice-stat-value-yellow">
                {invoices.filter(i => i.status === 'Pending').length}
              </p>
            </div>
          </div>
          <div className="invoice-stat-card">
            <div className="invoice-stat-content">
              <p className="invoice-stat-label">Total Revenue</p>
              <p className="invoice-stat-value invoice-stat-value-blue">
                ₹{invoices.filter(i => i.status === 'Paid').reduce((sum, invoice) => sum + invoice.totalAmount, 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceBillingSystem;