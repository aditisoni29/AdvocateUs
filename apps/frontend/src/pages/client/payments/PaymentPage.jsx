import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaCreditCard, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { loadRazorpay } from '../../../utils/client/razorpay';
import { createOrder, verifyPayment, fetchAppointment } from '../../../services/client/payment';

const PaymentPage = () => {
  const navigate = useNavigate();
  const { appointmentId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [paid, setPaid] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchAppointment(appointmentId);
        setAppointment(data);
        setPaid(data.paid || false);
      } catch (err) {
        console.error("Error fetching appointment:", err);
        console.error("Full error details:", err.response?.data || err.message);
        setError(`Error: ${err.response?.data?.message || err.message || 'Appointment not found'}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [appointmentId]);

  useEffect(() => {
    if (paid) {
      setRedirecting(true);
      const timer = setTimeout(() => navigate('/'), 5000);
      return () => clearTimeout(timer);
    }
  }, [paid, navigate]);

  const handlePayment = async () => {
    setError('');
    setLoading(true);
    const razorpayLoaded = await loadRazorpay();
    if (!razorpayLoaded) {
      setError('Razorpay SDK failed to load.');
      setLoading(false);
      return;
    }
    try {
      const { orderId, razorpayKey, amount: orderAmount } = await createOrder(
        appointment.lawyer,
        appointment.fee || 1000,
        appointmentId
      );

      const options = {
        key: razorpayKey,
        amount: orderAmount * 100,
        currency: 'INR',
        name: 'AdvocateUs Payment',
        description: `Appointment Payment #${appointmentId}`,
        order_id: orderId,
        handler: async function (response) {
          try {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setPaid(true);
          } catch (err) {
            setError('Payment verification failed.');
          }
        },
        prefill: {
          name: appointment.clientName || "Client",
          email: appointment.clientEmail || "client@example.com",
          contact: appointment.clientPhone || "9999999999",
        },
        theme: { color: '#16a34a' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
      setError('Payment failed.');
    }
    setLoading(false);
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="loader mb-4"></div>
        <div className="text-xl font-semibold text-gray-700">Loading appointment...</div>
      </div>
    </div>
  );

  if (error) return <div className="p-10 text-center text-red-500 text-lg">{error}</div>;
  if (!appointment) return (
  <>
    <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
    <div className="p-10 text-center text-gray-500 text-lg">Appointment not found.</div>
  </>
  )


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-50 flex justify-center items-center p-6">
      <div className="bg-white shadow-2xl rounded-xl w-full max-w-3xl p-8 border border-blue-200">
        <div className="mb-8 border-b pb-6">
          <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
          <h2 className="text-3xl font-bold text-blue-700 text-center">Appointment Invoice</h2>
          <p className="text-center text-gray-600 mt-2">
            Please review your payment details carefully before proceeding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-x">
          <Item label="Prepared For:" value={appointment.clientName || "Client"} />
          <Item label="Lawyer ID:" value={appointment.lawyer} />
          <Item label="Date:" value={new Date(appointment.preferredDate).toLocaleDateString()} />
          <Item label="Time:" value={appointment.preferredTime} />
          <Item label="Consultation Fee:" value={`₹${appointment.fee || 1000}`} highlight />
        </div>

        <div className="mt-6">
          {paid ? (
            <div className="p-6 text-green-600 font-semibold text-center text-xl">
              <div>
                Payment Successful 🎉
                <br />
                Redirecting to home...
                {redirecting && (
                  <div className="flex justify-center items-center mt-4">
                    <div className="loader"></div>
                  </div>
                )}
              </div>

              <p className="text-sm text-gray-500 mt-4">
                🔒 Secure payment powered by Razorpay
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 mt-6">
              <button
                onClick={handlePayment}
                disabled={loading}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-md shadow hover:bg-blue-700 disabled:opacity-50"
              >
                <FaCreditCard className="mr-2" />
                Pay ₹{appointment.fee || 1000}
              </button>
              {error && <div className="text-red-500">{error}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
