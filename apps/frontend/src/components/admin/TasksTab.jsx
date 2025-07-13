import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api from '../../services/legal/axios.js'

export default function TasksTab({ lawyerId }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: ''
  })

  useEffect(() => {
    if (!lawyerId) return
    setLoading(true)
    api
      .get(`/lawyers/${lawyerId}/tasks`)
      .then(res => setTasks(res.data))
      .catch(err => toast.error('Failed to load tasks: ' + err.message))
      .finally(() => setLoading(false))
  }, [lawyerId])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.description || !form.dueDate) return
    try {
      await api.post(`/lawyers/${lawyerId}/tasks`, form)
      toast.success(`Task “${form.title}” assigned!`)
      setForm({ title: '', description: '', dueDate: '' })
      const { data } = await api.get(`/lawyers/${lawyerId}/tasks`)
      setTasks(data)
    } catch (err) {
      toast.error('Failed to assign task: ' + (err.response?.data?.error || err.message))
    }
  }

  if (loading) return <div className="text-center py-8 text-lg text-gray-500">Loading tasks…</div>

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-12 items-center">
      {/* New task form */}
      <form onSubmit={handleSubmit} className="w-full bg-white p-8 rounded-xl shadow space-y-6">
        <h3 className="text-xl font-bold mb-2 text-center">Assign New Task</h3>
        <hr className="mb-4" />
        <div className="flex flex-col gap-4">
          <label className="block">
            <span className="text-sm font-medium">Task Title</span>
            <input
              type="text"
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-blue-200"
              placeholder="Enter task title"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Description</span>
            <textarea
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-blue-200"
              rows={4}
              placeholder="Enter task description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Due Date</span>
            <input
              type="date"
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-blue-200"
              value={form.dueDate}
              onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              required
            />
          </label>
        </div>
        <div className="flex justify-center pt-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Assign Task
          </button>
        </div>
      </form>

      {/* Existing tasks */}
      <div className="w-full bg-white p-8 rounded-xl shadow space-y-6">
        <h3 className="text-xl font-bold mb-2 text-center">Existing Tasks</h3>
        <hr className="mb-4" />
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center">No tasks assigned yet.</p>
        ) : (
          <ul className="space-y-4">
            {tasks.map(task => (
              <li key={task._id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-blue-900">{task.title}</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 text-sm mt-1">{task.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}