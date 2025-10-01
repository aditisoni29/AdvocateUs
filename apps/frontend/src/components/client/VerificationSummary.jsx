import React, { useEffect, useState } from 'react';

const VerificationSummary = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetch('/api/payments/verification-summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error(err));
  }, []);

  if (!summary) {
    return <div className="p-4 text-gray-500">Loading verification status...</div>;
  }

  return (
    <div className="p-4 border rounded-xl mt-6 bg-gray-50">
      <h3 className="text-lg font-semibold mb-2">Razorpay Verification</h3>
      <div className="mb-3 text-sm text-gray-600">
        {summary.completed} of {summary.total} verifications completed
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
        <div
          className="bg-green-500 h-2 rounded-full"
          style={{ width: `${(summary.completed / summary.total) * 100}%` }}
        />
      </div>

      <ul className="text-sm">
        {summary.items.map(it => (
          <li key={it.key} className="mb-1">
            <span className={it.status === 'done' ? 'text-green-600' : 'text-red-500'}>
              {it.label} — {it.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default VerificationSummary;
