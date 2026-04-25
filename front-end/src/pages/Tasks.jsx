import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Tasks.css';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objective_id: '',
    priority: 'medium',
    due_date: '',
  });

  useEffect(() => {
    fetchTasks();
    fetchObjectives();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/tasks');
      setTasks(response.data);
    } catch (error) {
      toast.error('Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  };

  const fetchObjectives = async () => {
    try {
      const response = await axios.get('/api/objectives');
      setObjectives(response.data);
    } catch (error) {
      console.error('Error fetching objectives:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tasks', formData);
      toast.success('Tarefa criada com sucesso!');
      setShowModal(false);
      setFormData({ title: '', description: '', objective_id: '', priority: 'medium', due_date: '' });
      fetchTasks();
    } catch (error) {
      toast.error('Erro ao criar tarefa');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      await axios.put(`/api/tasks/${task.id}`, { status: newStatus });
      toast.success(newStatus === 'completed' ? 'Tarefa concluída!' : 'Tarefa reaberta');
      fetchTasks();
    } catch (error) {
      toast.error('Erro ao atualizar tarefa');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) return;
    try {
      await axios.delete(`/api/tasks/${id}`);
      toast.success('Tarefa excluída!');
      fetchTasks();
    } catch (error) {
      toast.error('Erro ao excluir tarefa');
    }
  };

  if (loading) {
    return <div className="loading">Carregando tarefas...</div>;
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--error)';
      case 'medium': return 'var(--warning)';
      case 'low': return 'var(--success)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="tasks">
      <div className="page-header">
        <h1>Tarefas</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Nova Tarefa
        </button>
      </div>

      <div className="tasks-list">
        {tasks.map((task) => (
          <div key={task.id} className={`task-card ${task.status}`}>
            <div className="task-header">
              <div className="task-checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    onChange={() => handleToggleComplete(task)}
                    className="task-checkbox-input"
                  />
                  <span className="checkbox-custom">
                    {task.status === 'completed' && <span className="checkbox-x">✕</span>}
                  </span>
                </label>
                <h3 className={task.status === 'completed' ? 'completed' : ''}>
                  {task.title}
                </h3>
              </div>
              <div className="task-badges">
                <span
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(task.priority) }}
                >
                  {task.priority}
                </span>
                <button
                  className="btn-icon"
                  onClick={() => handleDelete(task.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}
            <div className="task-footer">
              {task.due_date && (
                <span className="task-date">
                  📅 {new Date(task.due_date).toLocaleDateString('pt-BR')}
                </span>
              )}
              {task.objective_id && (
                <span className="task-objective">
                  🎯 Objetivo #{task.objective_id}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Nova Tarefa</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label>Objetivo (opcional)</label>
                <select
                  value={formData.objective_id}
                  onChange={(e) => setFormData({ ...formData, objective_id: e.target.value })}
                >
                  <option value="">Nenhum</option>
                  {objectives.map((obj) => (
                    <option key={obj.id} value={obj.id}>
                      {obj.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Prioridade</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                </select>
              </div>
              <div className="form-group">
                <label>Data de Vencimento</label>
                <input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;

