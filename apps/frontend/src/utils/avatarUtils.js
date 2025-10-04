/**
 * Avatar utility functions for consistent image handling across the application
 */

/**
 * Get a consistent avatar URL with proper fallback handling
 * @param {Object} user - User object containing avatar information
 * @param {string} user.avatarUrl - User's avatar URL
 * @param {string} user.idProof - User's ID proof image filename
 * @param {string} user.firstName - User's first name
 * @param {string} user.lastName - User's last name
 * @param {string} user.name - User's full name
 * @returns {string|null} Avatar URL or null if no avatar available
 */
export const getAvatarUrl = (user) => {
  if (!user) return null;
  
  // Priority 1: Use avatarUrl if available
  if (user.avatarUrl) {
    return user.avatarUrl;
  }
  
  // Priority 2: Use idProof if available (for uploaded profile pictures)
  if (user.idProof) {
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';
    const cleanBaseUrl = baseUrl.replace('/api', ''); // Remove /api if present
    return `${cleanBaseUrl}/uploads/${user.idProof}`;
  }
  
  // No avatar available
  return null;
};

/**
 * Get user initials for fallback avatar display
 * @param {Object} user - User object
 * @param {string} user.firstName - User's first name
 * @param {string} user.lastName - User's last name
 * @param {string} user.name - User's full name
 * @returns {string} User initials
 */
export const getUserInitials = (user) => {
  if (!user) return '?';
  
  // Try to get initials from firstName and lastName
  if (user.firstName || user.lastName) {
    return (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  }
  
  // Fallback to name if available
  if (user.name) {
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  }
  
  return '?';
};

/**
 * Get a consistent fallback avatar URL
 * @returns {string} Default avatar URL
 */
export const getDefaultAvatarUrl = () => {
  return '/default-avatar.png';
};

/**
 * Create avatar component props with proper fallback handling
 * @param {Object} user - User object
 * @returns {Object} Avatar component props
 */
export const getAvatarProps = (user) => {
  const avatarUrl = getAvatarUrl(user);
  const initials = getUserInitials(user);
  
  return {
    src: avatarUrl || getDefaultAvatarUrl(),
    alt: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User Avatar',
    initials,
    hasImage: !!avatarUrl,
  };
};
