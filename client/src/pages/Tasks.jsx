import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, CheckCircle, Circle, Clock, CheckSquare } from 'lucide-react';
import api from '../services/api';

const TaskItem = React.memo(({ task, toggleStatus, openModal, handleDelete }) => {
  return (
    <div className={`bg-gray-800 border ${task.status === 'DONE' ? 'border-gray-700/50 opacity-75' : 'border-gray-700'} rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4 transition-all hover:border-gray-500`}>
      <div className="flex items-start gap-4 flex-1">
        <button 
          onClick={() => toggleStatus(task)}
          className={`mt-1 flex-shrink-0 transition-colors ${task.status === 'DONE' ? 'text-green-500' : 'text-gray-500 hover:text-brand-accent'}`}
        >
          {task.status === 'DONE' ? <CheckCircle className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
        </button>
        <div className="flex-1 min-w-0">
          <h3 className={`font-medium text-lg truncate ${task.status === 'DONE' ? 'line-through text-gray-500' : 'text-gray-100'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex items-center gap-4 mt-2">
            {task.dueDate && (
              <div className={`flex items-center gap-1 text-xs ${new Date(task.dueDate) < new Date() && task.status !== 'DONE' ? 'text-red-400' : 'text-gray-500'}`}>
                <Clock className="w-3.5 h-3.5" />
                {new Date(task.dueDate).toLocaleDateString()}
              </div>
            )}
            <div className={`text-xs px-2 py-0.5 rounded ${
              task.status === 'DONE' ? 'bg-green-500/10 text-green-400' : 
              task.status === 'IN_PROGRESS' ? 'bg-yellow-500/10 text-yellow-500' : 
              'bg-gray-700 text-gray-300'
            }`}>
              {task.status.replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 justify-end">
        <button onClick={() => openModal(task)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={() => handleDelete(task._id)} className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [dueDate, setDueDate] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      let url = `/tasks?limit=50`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await api.get(url);
      if (res.data.success) {
        setTasks(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    // Debounce search
    const delay = setTimeout(() => {
      fetchTasks();
    }, 300);
    return () => clearTimeout(delay);
  }, [fetchTasks]);

  const openModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    } else {
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setDueDate('');
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { title, description, status, dueDate: dueDate || undefined };
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      closeModal();
      fetchTasks();
    } catch (error) {
      console.error('Failed to save task', error);
      alert('Failed to save task');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-gray-400 mt-1">Manage your to-dos and action items.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 max-w-max"
        >
          <Plus className="w-5 h-5" /> Add Task
        </button>
      </header>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-brand-accent transition-colors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select 
          className="bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent w-full md:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <CheckSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">No tasks found</h3>
          <p className="text-gray-500 mt-2">Create a new task to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => (
            <TaskItem 
              key={task._id} 
              task={task} 
              toggleStatus={toggleStatus} 
              openModal={openModal} 
              handleDelete={handleDelete} 
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea 
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent min-h-[100px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional details..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                  <select 
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Due Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent [color-scheme:dark]"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
