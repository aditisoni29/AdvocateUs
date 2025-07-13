// src/components/NotificationsTab.jsx
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import axios from '../../api/axios'; // or '../../../api/axios' if needed

export default function NotificationsTab({ lawyerId }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading]               = useState(true)
  const [form, setForm]                     = useState({
    title: '',
    message: '',
    isUrgent: false
  })

  useEffect(() => {
    if (!lawyerId) return

    let socket
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await axios.get(`/lawyers/${lawyerId}/notifications`)
        setNotifications(data)
      } catch (err) {
        toast.error('Failed to load notifications: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    load()

    // --- SOCKET.IO SETUP ---
    socket = io(process.env.REACT_APP_API_URL, {
      path: '/api/v1/socket.io',
      withCredentials: true
    })

    socket.on('connect', () => {
      socket.emit('joinLawyerRoom', lawyerId)
    })

    socket.on('newNotification', (notif) => {
      // prepend to list
      setNotifications(n => [notif, ...n])
      toast.info(`New notification: ${notif.title}`)
    })

    return () => {
      socket?.emit('leaveLawyerRoom', lawyerId)
      socket?.disconnect()
    }
  }, [lawyerId])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.message) return

    try {
      await axios.post(`/lawyers/${lawyerId}/notifications`, form)
      toast.success(`Notification “${form.title}” sent!`)

      // clear & reload
      setForm({ title: '', message: '', isUrgent: false })
      const { data } = await axios.get(`/lawyers/${lawyerId}/notifications`)
      setNotifications(data)
    } catch (err) {
      toast.error('Failed to send notification: ' +
        (err.response?.data?.error || err.message))
    }
  }

  if (loading) return <div>Loading notifications…</div>

  return (
    <div className="space-y-8">
      {/* New notification form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-semibold mb-4">Send Notification</h3>
        <label className="block mb-2">
          <span className="text-sm font-medium">Title</span>
          <input
            type="text"
            className="mt-1 block w-full border-gray-300 rounded"
            placeholder="Enter notification title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            required
          />
        </label>
        <label className="block mb-2">
          <span className="text-sm font-medium">Message</span>
          <textarea
            className="mt-1 block w-full border-gray-300 rounded"
            rows={4}
            placeholder="Enter your message"
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            required
          />
        </label>
        <label className="inline-flex items-center mb-4">
          <input
            type="checkbox"
            className="form-checkbox h-5 w-5 text-red-600"
            checked={form.isUrgent}
            onChange={e => setForm(f => ({ ...f, isUrgent: e.target.checked }))}
          />
          <span className="ml-2 text-sm">Mark as urgent</span>
        </label>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Send Notification
        </button>
      </form>

      {/* Existing notifications */}
      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-semibold mb-4">Existing Notifications</h3>
        {notifications.length === 0 ? (
          <p className="text-gray-500">No notifications sent yet.</p>
        ) : (
          <ul className="space-y-4">
            {notifications.map(n => (
              <li key={n._id} className="border rounded p-4">
                <div className="flex justify-between items-center">
                  <strong className="text-md">{n.title}</strong>
                  {n.isUrgent && (
                    <span className="text-xs font-semibold text-red-700 bg-red-100 px-2 py-1 rounded">
                      URGENT
                    </span>
                  )}
                </div>
                <p className="mt-2 text-gray-700">{n.message}</p>
                <p className="mt-1 text-sm text-gray-500">
                  Sent on {new Date(n.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
