// utils/emailTemplates.js
// Email templates for various notifications

/**
 * Generate HTML email template with consistent styling
 */
const getBaseTemplate = (content) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f5f5f5;
        }
        .container {
          background-color: #ffffff;
          border-radius: 8px;
          padding: 30px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          border-bottom: 3px solid #2563eb;
          padding-bottom: 15px;
          margin-bottom: 25px;
        }
        .header h1 {
          color: #2563eb;
          margin: 0;
          font-size: 24px;
        }
        .content {
          color: #374151;
          margin-bottom: 25px;
        }
        .info-box {
          background-color: #f9fafb;
          border-left: 4px solid #2563eb;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .info-box p {
          margin: 5px 0;
          color: #374151;
        }
        .info-box strong {
          color: #111827;
        }
        .button {
          display: inline-block;
          padding: 12px 24px;
          background-color: #2563eb;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
          margin: 20px 0;
          font-weight: 600;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 12px;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          margin-left: 8px;
        }
        .status-pending {
          background-color: #fef3c7;
          color: #92400e;
        }
        .status-accepted {
          background-color: #d1fae5;
          color: #065f46;
        }
        .status-rejected {
          background-color: #fee2e2;
          color: #991b1b;
        }
      </style>
    </head>
    <body>
      <div class="container">
        ${content}
        <div class="footer">
          <p>This is an automated email from AdvocateUs. Please do not reply to this message.</p>
          <p>If you have any questions, please contact our support team.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Appointment Request Created - Email to Lawyer
 */
export const appointmentRequestCreatedToLawyer = (clientName, clientEmail, requestType, requestTime) => {
  const content = `
    <div class="header">
      <h1>New Appointment Request</h1>
    </div>
    <div class="content">
      <p>Dear Lawyer,</p>
      <p>You have received a new appointment request from a client.</p>
      
      <div class="info-box">
        <p><strong>Client Name:</strong> ${clientName || 'N/A'}</p>
        <p><strong>Client Email:</strong> ${clientEmail || 'N/A'}</p>
        <p><strong>Request Type:</strong> ${requestType || 'Consultation'}</p>
        <p><strong>Requested Time:</strong> ${requestTime ? new Date(requestTime).toLocaleString() : 'To be scheduled'}</p>
        <p><strong>Status:</strong> <span class="status-badge status-pending">Pending</span></p>
      </div>
      
      <p>Please log in to your AdvocateUs account to review and respond to this request.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Appointment Request Created - Email to Client
 */
export const appointmentRequestCreatedToClient = (lawyerName, requestType, requestTime) => {
  const content = `
    <div class="header">
      <h1>Appointment Request Sent</h1>
    </div>
    <div class="content">
      <p>Dear Client,</p>
      <p>Your appointment request has been successfully sent to ${lawyerName || 'the lawyer'}.</p>
      
      <div class="info-box">
        <p><strong>Lawyer:</strong> ${lawyerName || 'N/A'}</p>
        <p><strong>Request Type:</strong> ${requestType || 'Consultation'}</p>
        <p><strong>Requested Time:</strong> ${requestTime ? new Date(requestTime).toLocaleString() : 'To be scheduled'}</p>
        <p><strong>Status:</strong> <span class="status-badge status-pending">Pending</span></p>
      </div>
      
      <p>You will receive an email notification once the lawyer responds to your request.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Appointment Request Accepted - Email to Client
 */
export const appointmentRequestAcceptedToClient = (lawyerName, requestType, requestTime) => {
  const content = `
    <div class="header">
      <h1>Appointment Request Accepted</h1>
    </div>
    <div class="content">
      <p>Dear Client,</p>
      <p>Great news! Your appointment request has been accepted by ${lawyerName || 'the lawyer'}.</p>
      
      <div class="info-box">
        <p><strong>Lawyer:</strong> ${lawyerName || 'N/A'}</p>
        <p><strong>Request Type:</strong> ${requestType || 'Consultation'}</p>
        <p><strong>Requested Time:</strong> ${requestTime ? new Date(requestTime).toLocaleString() : 'To be scheduled'}</p>
        <p><strong>Status:</strong> <span class="status-badge status-accepted">Accepted</span></p>
      </div>
      
      <p>Please log in to your AdvocateUs account to view the appointment details and prepare for your consultation.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Appointment Request Rejected - Email to Client
 */
export const appointmentRequestRejectedToClient = (lawyerName, requestType, requestTime) => {
  const content = `
    <div class="header">
      <h1>Appointment Request Update</h1>
    </div>
    <div class="content">
      <p>Dear Client,</p>
      <p>We regret to inform you that your appointment request has been declined by ${lawyerName || 'the lawyer'}.</p>
      
      <div class="info-box">
        <p><strong>Lawyer:</strong> ${lawyerName || 'N/A'}</p>
        <p><strong>Request Type:</strong> ${requestType || 'Consultation'}</p>
        <p><strong>Requested Time:</strong> ${requestTime ? new Date(requestTime).toLocaleString() : 'To be scheduled'}</p>
        <p><strong>Status:</strong> <span class="status-badge status-rejected">Rejected</span></p>
      </div>
      
      <p>You can submit a new appointment request or contact the lawyer directly for alternative arrangements.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Employee Invite - Email to Employee
 */
export const employeeInviteEmail = (firmName, message, inviteLink = null) => {
  const content = `
    <div class="header">
      <h1>You've Been Invited to Join as an Employee</h1>
    </div>
    <div class="content">
      <p>Dear Employee,</p>
      <p>You have been invited to join <strong>${firmName || 'a law firm'}</strong> as an employee on AdvocateUs.</p>
      
      ${message ? `
        <div class="info-box">
          <p><strong>Message from the firm:</strong></p>
          <p>${message}</p>
        </div>
      ` : ''}
      
      <p>Please log in to your AdvocateUs account to view and respond to this invitation.</p>
      
      ${inviteLink ? `
        <p style="text-align: center;">
          <a href="${inviteLink}" class="button">View Invitation</a>
        </p>
      ` : ''}
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Case Created - Email to Client/Lawyer
 */
export const caseCreatedEmail = (caseDetails, recipientName, recipientRole) => {
  const content = `
    <div class="header">
      <h1>New Case Created</h1>
    </div>
    <div class="content">
      <p>Dear ${recipientName || 'User'},</p>
      <p>A new case has been created and ${recipientRole === 'client' ? 'assigned to you' : 'you have been assigned to'}.</p>
      
      <div class="info-box">
        <p><strong>Case Number:</strong> ${caseDetails.caseNumber || 'N/A'}</p>
        <p><strong>Case Title:</strong> ${caseDetails.title || 'N/A'}</p>
        <p><strong>Case Type:</strong> ${caseDetails.caseType || 'N/A'}</p>
        <p><strong>Status:</strong> ${caseDetails.status || 'open'}</p>
        ${caseDetails.petitioner ? `<p><strong>Petitioner:</strong> ${caseDetails.petitioner}</p>` : ''}
        ${caseDetails.respondent ? `<p><strong>Respondent:</strong> ${caseDetails.respondent}</p>` : ''}
        ${caseDetails.courtName ? `<p><strong>Court:</strong> ${caseDetails.courtName}</p>` : ''}
        ${caseDetails.filingDate ? `<p><strong>Filing Date:</strong> ${new Date(caseDetails.filingDate).toLocaleDateString()}</p>` : ''}
        ${caseDetails.nextHearingDate ? `<p><strong>Next Hearing:</strong> ${new Date(caseDetails.nextHearingDate).toLocaleDateString()}</p>` : ''}
      </div>
      
      <p>Please log in to your AdvocateUs account to view the complete case details and manage the case.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Case Updated - Email to Client/Lawyer
 */
export const caseUpdatedEmail = (caseDetails, recipientName, recipientRole, changes = []) => {
  const content = `
    <div class="header">
      <h1>Case Updated</h1>
    </div>
    <div class="content">
      <p>Dear ${recipientName || 'User'},</p>
      <p>The following case has been updated:</p>
      
      <div class="info-box">
        <p><strong>Case Number:</strong> ${caseDetails.caseNumber || 'N/A'}</p>
        <p><strong>Case Title:</strong> ${caseDetails.title || 'N/A'}</p>
        <p><strong>Status:</strong> ${caseDetails.status || 'open'}</p>
        ${caseDetails.nextHearingDate ? `<p><strong>Next Hearing:</strong> ${new Date(caseDetails.nextHearingDate).toLocaleDateString()}</p>` : ''}
        ${caseDetails.courtName ? `<p><strong>Court:</strong> ${caseDetails.courtName}</p>` : ''}
      </div>
      
      ${changes.length > 0 ? `
        <div class="info-box" style="border-left-color: #f59e0b;">
          <p><strong>Recent Changes:</strong></p>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${changes.map(change => `<li>${change}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
      
      <p>Please log in to your AdvocateUs account to view the updated case details.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Appointment Booked - Email to Client
 */
export const appointmentBookedToClient = (lawyerName, appointmentDate, appointmentTime, mode, notes, meetingLink = null) => {
  const content = `
    <div class="header">
      <h1>Appointment Confirmed</h1>
    </div>
    <div class="content">
      <p>Dear Client,</p>
      <p>Your appointment has been successfully booked!</p>
      
      <div class="info-box">
        <p><strong>Lawyer:</strong> ${lawyerName || 'N/A'}</p>
        <p><strong>Date:</strong> ${appointmentDate ? new Date(appointmentDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
        <p><strong>Time:</strong> ${appointmentTime || 'N/A'}</p>
        <p><strong>Mode:</strong> ${mode === 'video' ? 'Video Call' : mode === 'call' ? 'Phone Call' : 'In-Person'}</p>
        ${meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>` : ''}
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
        <p><strong>Status:</strong> <span class="status-badge status-accepted">Confirmed</span></p>
      </div>
      
      <p>Please mark this date and time in your calendar. You will receive a reminder before your appointment.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

/**
 * Appointment Booked - Email to Lawyer
 */
export const appointmentBookedToLawyer = (clientName, clientEmail, appointmentDate, appointmentTime, mode, notes) => {
  const content = `
    <div class="header">
      <h1>New Appointment Booked</h1>
    </div>
    <div class="content">
      <p>Dear Lawyer,</p>
      <p>A new appointment has been booked with you.</p>
      
      <div class="info-box">
        <p><strong>Client Name:</strong> ${clientName || 'N/A'}</p>
        <p><strong>Client Email:</strong> ${clientEmail || 'N/A'}</p>
        <p><strong>Date:</strong> ${appointmentDate ? new Date(appointmentDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
        <p><strong>Time:</strong> ${appointmentTime || 'N/A'}</p>
        <p><strong>Mode:</strong> ${mode === 'video' ? 'Video Call' : mode === 'call' ? 'Phone Call' : 'In-Person'}</p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
        <p><strong>Status:</strong> <span class="status-badge status-accepted">Confirmed</span></p>
      </div>
      
      <p>Please prepare for this appointment and ensure your calendar is updated.</p>
    </div>
  `;
  return getBaseTemplate(content);
};

