import React from 'react';
import { GoogleLogin as GoogleOAuthLogin } from '@react-oauth/google';

const GoogleLogin = ({
  onSuccess,
  onError,
  isLoading,
  setIsLoading,
  width = 240,
  text = 'signup_with',
  size = 'large',
}) => {
  return (
    <div style={{ width }}>
      <GoogleOAuthLogin
        onSuccess={onSuccess}
        onError={onError}
        disabled={isLoading}
        size={size}
        text={text}
        theme="outline"
        width={width}
      />
    </div>
  );
};

export default GoogleLogin;
