// frontend/src/api/client/payment.js
import api from '../../config/api';

// Create order API
export const createOrder = async (lawyerId, amount, caseId, clientId, paymentMonth) => {
  const response = await api.post(
    '/v1/payment/create-order',
    {
      lawyerId,
      caseId, // backend maps caseId -> appointmentId
      clientId,
      amount,
      paymentMonth,
    }
  );
  return response.data;
};

// Verify payment API
export const verifyPayment = async (verificationData) => {
  const response = await api.post('/v1/payment/verify', verificationData);
  return response.data;
};
