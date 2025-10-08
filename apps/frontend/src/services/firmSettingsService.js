import api from '../api/client/api';

const FIRM_SETTINGS_API = '/api/v1/lawfirms';

/**
 * Service for handling firm settings operations
 */
const firmSettingsService = {
  /**
   * Get firm profile by ID
   * @param {string} firmId - The ID of the firm
   * @returns {Promise} Promise with the firm data
   */
  getFirmProfile: async (firmId) => {
    return api.get(`${FIRM_SETTINGS_API}/${firmId}`);
  },

  /**
   * Update firm profile
   * @param {string} firmId - The ID of the firm
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} Promise with the updated firm data
   */
  updateFirmProfile: async (firmId, profileData) => {
    return api.put(`${FIRM_SETTINGS_API}/${firmId}`, profileData);
  },

  /**
   * Get firm team members
   * @param {string} firmId - The ID of the firm
   * @returns {Promise} Promise with the team members data
   */
  getTeamMembers: async (firmId) => {
    return api.get(`${FIRM_SETTINGS_API}/${firmId}/members`);
  },

  /**
   * Invite user to firm
   * @param {string} firmId - The ID of the firm
   * @param {Object} inviteData - Invitation data (email, role, etc.)
   * @returns {Promise} Promise with the invitation result
   */
  inviteUserToFirm: async (firmId, inviteData) => {
    return api.post(`${FIRM_SETTINGS_API}/${firmId}/invite`, inviteData);
  },

  /**
   * Remove user from firm
   * @param {string} firmId - The ID of the firm
   * @param {string} userId - The ID of the user to remove
   * @returns {Promise} Promise with the removal result
   */
  removeUserFromFirm: async (firmId, userId) => {
    return api.delete(`${FIRM_SETTINGS_API}/${firmId}/members/${userId}`);
  },

  /**
   * Get firm billing information
   * @param {string} firmId - The ID of the firm
   * @returns {Promise} Promise with the billing data
   */
  getBillingInfo: async (firmId) => {
    return api.get(`${FIRM_SETTINGS_API}/${firmId}/billing`);
  },

  /**
   * Update firm billing information
   * @param {string} firmId - The ID of the firm
   * @param {Object} billingData - Updated billing data
   * @returns {Promise} Promise with the updated billing data
   */
  updateBillingInfo: async (firmId, billingData) => {
    return api.put(`${FIRM_SETTINGS_API}/${firmId}/billing`, billingData);
  },

  /**
   * Get firm security settings
   * @param {string} firmId - The ID of the firm
   * @returns {Promise} Promise with the security settings
   */
  getSecuritySettings: async (firmId) => {
    return api.get(`${FIRM_SETTINGS_API}/${firmId}/security`);
  },

  /**
   * Update firm security settings
   * @param {string} firmId - The ID of the firm
   * @param {Object} securityData - Updated security settings
   * @returns {Promise} Promise with the updated security settings
   */
  updateSecuritySettings: async (firmId, securityData) => {
    return api.put(`${FIRM_SETTINGS_API}/${firmId}/security`, securityData);
  },

  /**
   * Get firm audit logs
   * @param {string} firmId - The ID of the firm
   * @param {Object} filters - Optional filters (date range, user, action)
   * @returns {Promise} Promise with the audit logs
   */
  getAuditLogs: async (firmId, filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`${FIRM_SETTINGS_API}/${firmId}/audit-logs?${params}`);
  },

  /**
   * Update firm subscription plan
   * @param {string} firmId - The ID of the firm
   * @param {Object} subscriptionData - New subscription data
   * @returns {Promise} Promise with the updated subscription
   */
  updateSubscription: async (firmId, subscriptionData) => {
    return api.put(`${FIRM_SETTINGS_API}/${firmId}/subscription`, subscriptionData);
  },

  /**
   * Get firm statistics
   * @param {string} firmId - The ID of the firm
   * @returns {Promise} Promise with the firm statistics
   */
  getFirmStats: async (firmId) => {
    return api.get(`${FIRM_SETTINGS_API}/${firmId}/stats`);
  }
};

export default firmSettingsService;
