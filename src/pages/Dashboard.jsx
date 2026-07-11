import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import axios from 'axios';
import { LogOut, Plus, Trash2, ClipboardList, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

const Dashboard = () => {
  const { logout, user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/todos`);
      // The API returns { todos: [...] }
      setTodos(response.data.todos || []);
    } catch (err) {
      setError('Failed to fetch todos. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    try {
      setActionLoading(true);
      setError('');
      const response = await axios.post(`${API_URL}/todo`, { title, description });
      if (response.data.todo) {
        setTodos((prev) => [response.data.todo, ...prev]);
        setTitle('');
        setDescription('');
      }
    } catch (err) {
      setError('Failed to add todo. Please try again.');
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      setError('');
      await axios.delete(`${API_URL}/todo/${id}`);
      setTodos((prev) => prev.filter((todo) => todo._id !== id));
    } catch (err) {
      setError('Failed to delete todo. Please try again.');
      console.error(err);
    }
  };

  return (
    <div className="glass-panel dashboard-panel">
      <div className="dashboard-header">
        <div>
          <h1>Todo Dashboard</h1>
          {user && <span className="user-tag">{user.email || 'Authenticated User'}</span>}
        </div>
        <button onClick={logout} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LogOut size={16} />
          Log Out
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Add Todo Form */}
      <form onSubmit={handleAddTodo} className="todo-creator">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="todo-title">Title</label>
          <div className="input-wrapper">
            <ClipboardList className="input-icon" />
            <input
              id="todo-title"
              type="text"
              className="form-input"
              placeholder="E.g., Complete project"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="todo-desc">Description</label>
          <div className="input-wrapper">
            <FileText className="input-icon" />
            <input
              id="todo-desc"
              type="text"
              className="form-input"
              placeholder="E.g., Finish authentication integration"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary" style={{ height: '46px', width: 'auto', padding: '0 1.5rem' }} disabled={actionLoading}>
          <Plus size={18} />
          Add
        </button>
      </form>

      {/* Todo List */}
      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
        </div>
      ) : todos.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 className="empty-icon" size={48} />
          <p>All caught up! No tasks found.</p>
        </div>
      ) : (
        <div className="todo-list">
          {todos.map((todo) => (
            <div key={todo._id} className="todo-card">
              <div className="todo-content">
                <h3 className="todo-title">{todo.title}</h3>
                <p className="todo-desc">{todo.description}</p>
              </div>
              <button onClick={() => handleDeleteTodo(todo._id)} className="btn-icon-danger" title="Delete Todo">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
