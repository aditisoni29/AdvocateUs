import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  withCredentials: true,
});
export const fetchAppointment = async (appointmentId) => {
  const response = await api.get(`/appointments/${appointmentId}`);
  return response.data;
};


export const createOrder = async (lawyerId, amount, caseId, clientId) => {
  const response = await api.post("/payment/create-order", {
    lawyerId,
    amount,
    caseId,
    clientId,
  });
  return response.data;
};

export const verifyPayment = async (verificationData) => {
  const response = await api.post("/payment/verify", verificationData);
  return response.data;
};
