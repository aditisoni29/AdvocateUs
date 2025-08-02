import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const sendVerificationCode = async (phoneNumber) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/phone/send-verification-code`, {
      phoneNumber
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const verifyCode = async (phoneNumber, code) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/phone/verify-code`, {
      phoneNumber,
      code
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {  
  sendVerificationCode,
  verifyCode
};