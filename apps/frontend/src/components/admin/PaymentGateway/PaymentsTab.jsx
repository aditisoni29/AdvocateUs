// src/components/PaymentTab.jsx
import { useState } from "react";
import styled from "styled-components";
import { createOrder, verifyPayment } from "../../../services/legal/payment";
import { loadRazorpay } from "../../../utils/legal/razorpay";

const Form   = styled.form`padding:1.5rem;`;
const Field  = styled.div`margin-bottom:1rem;`;
const Label  = styled.label`display:block; font-weight:600; margin-bottom:.5rem;`;
const Input  = styled.input`
  width:100%; padding:.75rem; border:1px solid #ddd; border-radius:4px;
`;
const Button = styled.button`
  padding:.75rem 1.5rem;
  background:#1a365d; color:#fff; border:none; border-radius:4px;
  cursor:pointer; &[disabled]{opacity:.6;cursor:not-allowed;}
`;

export default function PaymentTab({ lawyerId, clientId }) {
  const [month, setMonth]     = useState("");
  const [amount, setAmount]   = useState("");
  const [loading, setLoading] = useState(false);

  const handlePay = async e => {
    e.preventDefault();
    if (!month) {
      alert("Please enter a payment month");
      return;
    }
    if (!amount) {
      alert("Please enter an amount");
      return;
    }

    setLoading(true);
    try {
      // 1) Create order on your backend, now passing month
      const { orderId, amount: amt, razorpayKey } =
        await createOrder(lawyerId, Number(amount), month, clientId);

      // 2) Load Razorpay's script
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Razorpay SDK failed to load");

      // 3) Open the checkout widget
      const options = {
        key: razorpayKey,
        amount: amt * 100,
        currency: "INR",
        name: "Your Firm Name",
        description: `Salary payout for ${month}`,
        order_id: orderId,
        handler: async resp => {
          try {
            // include paymentMonth here for verification
            await verifyPayment({
              razorpayOrderId:   orderId,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
              paymentMonth:      month
            });
            alert("Payment successful!");
          } catch (err) {
            console.error(err);
            alert("Payment verification failed");
          }
        },
        theme: { color: "#1a365d" }
      };
      new window.Razorpay(options).open();

    } catch (err) {
      console.error(err);
      alert(err.message || "Could not initiate payment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handlePay}>
      <Field>
        <Label>Payment Month</Label>
        <Input
          type="text"
          placeholder="e.g. June 2025"
          value={month}
          onChange={e => setMonth(e.target.value)}
          required
        />
      </Field>

      <Field>
        <Label>Amount (INR)</Label>
        <Input
          type="number"
          value={amount}
          placeholder="e.g. 12000"
          onChange={e => setAmount(e.target.value)}
        />
      </Field>

      <Button type="submit" disabled={loading}>
        {loading ? "Processing…" : "Add Payment"}
      </Button>
    </Form>
  );
}
