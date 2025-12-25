/**
 * Utility function to get the correct RCS chat route based on user role
 * @param {string} role - User role (admin, firm, lawyer, attorney, employee, client)
 * @returns {string} - The appropriate RCS chat route
 */
export const getRcsChatRoute = (role) => {
  // Admin and Firm users go to admin RCS chat
  if (role === 'admin' || role === 'firm') {
    return '/admin/rcs-chat';
  }
  // Lawyers, attorneys, and employees go to attorney RCS chat
  if (role === 'lawyer' || role === 'attorney' || role === 'employee') {
    return '/attorney/rcs';
  }
  // Default fallback (clients might have their own route in the future)
  return '/attorney/rcs';
};
