// Audit logging utility for password reset activities
import User from '../models/user.js';

/**
 * Log password reset audit events
 * @param {string} email - User email
 * @param {string} action - Action type (otp_requested, otp_verified, password_reset, otp_failed, reset_failed)
 * @param {boolean} success - Whether the action was successful
 * @param {object} req - Express request object
 * @param {string} details - Additional details about the action
 */
export const logPasswordResetAudit = async (email, action, success, req, details = '') => {
  try {
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`[Audit] User not found for email: ${email}`);
      return;
    }

    const auditEntry = {
      action,
      timestamp: new Date(),
      ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      success,
      details
    };

    // Add audit entry to user's password reset audit log
    user.passwordResetAuditLog.push(auditEntry);
    
    // Keep only last 50 audit entries to prevent unbounded growth
    if (user.passwordResetAuditLog.length > 50) {
      user.passwordResetAuditLog = user.passwordResetAuditLog.slice(-50);
    }
    
    await user.save();
    
    console.log(`[Audit] Password reset audit logged:`, {
      email,
      action,
      success,
      ipAddress: auditEntry.ipAddress,
      timestamp: auditEntry.timestamp
    });
  } catch (error) {
    console.error('[Audit] Error logging password reset audit:', error);
  }
};

/**
 * Get password reset audit log for a user
 * @param {string} email - User email
 * @returns {Array} Audit log entries
 */
export const getPasswordResetAuditLog = async (email) => {
  try {
    const user = await User.findOne({ email }).select('passwordResetAuditLog');
    return user ? user.passwordResetAuditLog : [];
  } catch (error) {
    console.error('[Audit] Error getting password reset audit log:', error);
    return [];
  }
};

/**
 * Get recent password reset audit logs (admin function)
 * @param {number} limit - Number of recent entries to return
 * @returns {Array} Recent audit log entries
 */
export const getRecentPasswordResetAudits = async (limit = 100) => {
  try {
    const users = await User.find({
      'passwordResetAuditLog.0': { $exists: true }
    }).select('email passwordResetAuditLog');
    
    const allAudits = [];
    users.forEach(user => {
      user.passwordResetAuditLog.forEach(audit => {
        allAudits.push({
          email: user.email,
          ...audit.toObject()
        });
      });
    });
    
    // Sort by timestamp descending and limit
    return allAudits
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  } catch (error) {
    console.error('[Audit] Error getting recent password reset audits:', error);
    return [];
  }
}; 