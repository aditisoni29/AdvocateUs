// Custom error class for application errors
export class AppError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = 'AppError';
  }
}

// Centralized error handling for API errors
export const handleApiError = (error) => {
  if (error instanceof AppError) {
    return error;
  }
  
  const status = error.response?.status;
  const message = error.response?.data?.message || 'An unexpected error occurred';
  
  switch (status) {
    case 400: return new AppError(message, 'VALIDATION_ERROR', 400);
    case 401: return new AppError('Authentication required', 'UNAUTHORIZED', 401);
    case 403: return new AppError('Access denied', 'FORBIDDEN', 403);
    case 404: return new AppError('Resource not found', 'NOT_FOUND', 404);
    case 409: return new AppError(message, 'CONFLICT', 409);
    case 500: return new AppError('Internal server error', 'SERVER_ERROR', 500);
    default: return new AppError(message, 'UNKNOWN_ERROR', status || 500);
  }
};

// User-friendly error messages
export const getUserFriendlyMessage = (error) => {
  const messageMap = {
    VALIDATION_ERROR: 'Please check your input and try again',
    UNAUTHORIZED: 'Please log in to continue',
    FORBIDDEN: 'You don\'t have permission to perform this action',
    NOT_FOUND: 'The requested resource was not found',
    CONFLICT: 'This action cannot be completed due to a conflict',
    SERVER_ERROR: 'Something went wrong. Please try again later',
    NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection',
    UNKNOWN_ERROR: 'An unexpected error occurred. Please try again'
  };
  
  return messageMap[error.code] || messageMap.UNKNOWN_ERROR;
};

// Error logging utility
export const logError = (error, context = '') => {
  const timestamp = new Date().toISOString();
  const errorLog = {
    timestamp,
    context,
    error: {
      name: error.name,
      message: error.message,
      code: error.code,
      status: error.status,
      stack: error.stack
    }
  };
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error Log:', errorLog);
  }
  
  // TODO: Implement error reporting service integration
  // Example: Sentry.captureException(error, { extra: errorLog });
}; 