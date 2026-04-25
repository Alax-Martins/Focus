import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Objectives.css';

const Objectives = () => {
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'study',
    target_date: '',
  });

  useEffect(() => {
    fetchObjectives();
  }, []);

  const fetchObjectives = async () => {
    try {
      const response = await axios.get('/api/objectives');
      setObjectives(response.data);
    } catch (error) {
      toast.error('Erro ao carregar objetivos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/objectives', formData);
      toast.success('Objetivo criado com sucesso!');
      setShowModal(false);
      setFormData({ title: '', description: '', type: 'study', target_date: '' });
      fetchObjectives();
    } catch (error) {
      toast.error('Erro ao criar objetivo');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este objetivo?')) return;
    try {
      await axios.delete(`/api/objectives/${id}`);
      toast.success('Objetivo excluído!');
      fetchObjectives();
    } catch (error) {
      toast.error('Erro ao excluir objetivo');
    }
  };

  if (loading) {
    return <div className="loading">Carregando objetivos...</div>;
  }

  return (
    <div className="objectives">
      <div className="page-header">
        <h1>Objetivos</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Novo Objetivo
        </button>
      </div>

      <div className="objectives-grid">
        {objectives.map((objective) => (
          <div key={objective.id} className="objective-card">
            <div className="objective-header">
              <h3>{objective.title}</h3>
              <span className={`status-badge ${objective.status}`}>
                {objective.status}
              </span>
            </div>
            <p className="objective-description">{objective.description}</p>
            <div className="objective-meta">
              <span className="objective-type">{objective.type}</span>
              {objective.target_date && (
                <span className="objective-date">
                  📅 {new Date(objective.target_date).toLocaleDateString('pt-BR')}
                </span>
              )}
            </div>
            <div className="objective-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${objective.progress}%` }}
                />
              </div>
              <span className="progress-text">{objective.progress}%</span>
            </div>
            <div className="objective-actions">
              <button
                className="btn-danger"
                onClick={() => handleDelete(objective.id)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Novo Objetivo</h2>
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
                <label>Tipo</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="study">Estudo</option>
                  <option value="work">Trabalho</option>
                  <option value="skill">Habilidade</option>
                  <option value="other">Outro</option>
                </select>
              </div>
              <div className="form-group">
                <label>Data Alvo</label>
                <input
                  type="date"
                  value={formData.target_date}
                  onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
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

export default Objectives;

