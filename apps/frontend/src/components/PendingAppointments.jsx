import React, { useEffect, useState } from 'react';
import axios from 'axios';

const PendingAppointments = () => {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    axios.get('/api/appointments/pending')
      .then(res => setAppointments(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Pending Appointment Requests</h2>
      {appointments.map((appt, idx) => (
        <div key={idx} className="border p-3 mb-2 rounded shadow">
          <p><strong>Client:</strong> {appt.clientName}</p>
          <p><strong>Time:</strong> {new Date(appt.start_datetime).toLocaleString()}</p>
          <p><strong>Type:</strong> {appt.type}</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => handleAccept(appt._id)}
              className="bg-green-500 text-white px-3 py-1 rounded"
            >Accept</button>
            <button
              onClick={() => handleDecline(appt._id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >Decline</button>
          </div>
        </div>
      ))}
    </div>
  );

  function handleAccept(id) {
    axios.post(`/api/appointments/${id}/accept`)
      .then(() => window.location.reload())
      .catch(console.error);
  }

  function handleDecline(id) {
    axios.post(`/api/appointments/${id}/decline`)
      .then(() => window.location.reload())
      .catch(console.error);
  }
};

export default PendingAppointments;
