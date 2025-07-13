// src/components/TasksTab.jsx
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

  // load existing tasks
  useEffect(() => {
    if (!lawyerId) return
    setLoading(true)
    api
      .get(`/lawyers/${lawyerId}/tasks`)
      .then(res => setTasks(res.data))
      .catch(err => toast.error('Failed to load tasks: ' + err.message))
      .finally(() => setLoading(false))
  }, [lawyerId])

  // submit new task
  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.description || !form.dueDate) return
    try {
      await api.post(`/lawyers/${lawyerId}/tasks`, form)
      toast.success(`Task “${form.title}” assigned!`)
      // clear form
      setForm({ title: '', description: '', dueDate: '' })
      // refresh list
      const { data } = await api.get(`/lawyers/${lawyerId}/tasks`)
      setTasks(data)
    } catch (err) {
      toast.error('Failed to assign task: ' + (err.response?.data?.error || err.message))
    }
  }

  if (loading) return <div>Loading tasks…</div>

  return (
    <div className="space-y-8">
      {/* New task form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-semibold mb-4">Assign New Task</h3>

        <label className="block mb-2">
          <span className="text-sm font-medium">Task Title</span>
          <input
            type="text"
            className="mt-1 block w-full border-gray-300 rounded"
            placeholder="Enter task title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            required
          />
        </label>

        <label className="block mb-2">
          <span className="text-sm font-medium">Description</span>
          <textarea
            className="mt-1 block w-full border-gray-300 rounded"
            rows={4}
            placeholder="Enter task description"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            required
          />
        </label>

        <label className="block mb-4">
          <span className="text-sm font-medium">Due Date</span>
          <input
            type="date"
            className="mt-1 block w-full border-gray-300 rounded"
            value={form.dueDate}
            onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
            required
          />
        </label>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Assign Task
        </button>
      </form>

      {/* Existing tasks */}
      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-semibold mb-4">Existing Tasks</h3>
        {tasks.length === 0 ? (
          <p className="text-gray-500">No tasks assigned yet.</p>
        ) : (
          <ul className="space-y-4">
            {tasks.map(task => (
              <li key={task._id} className="border rounded p-4">
                <div className="flex justify-between items-center">
                  <strong className="text-md">{task.title}</strong>
                  <span className="text-sm text-gray-500">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-gray-700">{task.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
