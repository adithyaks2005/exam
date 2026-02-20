import { useEffect, useState } from 'react'
import './TodoDashboard.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function TodoDashboard() {
  const [todos, setTodos] = useState([])
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('ongoing')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/todos`)
      const data = await res.json()
      setTodos(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!description.trim()) return
    const payload = { description: description.trim(), status }
    try {
      const res = await fetch(`${API}/api/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const newTodo = await res.json()
      setTodos((s) => [newTodo, ...s])
      setDescription('')
      setStatus('ongoing')
    } catch (err) {
      console.error(err)
    }
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API}/api/todos/${id}`, { method: 'DELETE' })
      setTodos((s) => s.filter((t) => t._id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  async function toggleStatus(todo) {
    const updated = { status: todo.status === 'completed' ? 'ongoing' : 'completed' }
    try {
      const res = await fetch(`${API}/api/todos/${todo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      })
      const data = await res.json()
      setTodos((s) => s.map((t) => (t._id === data._id ? data : t)))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="dashboard">
      <header className="top">
        <h1>My ToDo Dashboard</h1>
        <p className="subtitle">Add, complete, and remove tasks with ease.</p>
      </header>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          className="desc"
          placeholder="Add a new task..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <button className="add-btn" type="submit">Add</button>
      </form>

      <section className="list">
        {loading ? (
          <p>Loading...</p>
        ) : todos.length === 0 ? (
          <p className="empty">No tasks yet. Add your first task!</p>
        ) : (
          todos.map((todo) => (
            <div key={todo._id} className="todo-row">
              <label className={`todo-label ${todo.status === 'completed' ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  checked={todo.status === 'completed'}
                  onChange={() => toggleStatus(todo)}
                />
                <span className="desc-text">{todo.description}</span>
              </label>
              <div className="actions">
                <button className="delete" onClick={() => handleDelete(todo._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
