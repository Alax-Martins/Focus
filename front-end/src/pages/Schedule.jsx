import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Schedule.css';

const Schedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('week'); // 'list' or 'week'
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objective_id: '',
    start_time: '',
    end_time: '',
    day_of_week: '',
    is_recurring: false,
  });
  const [generateData, setGenerateData] = useState({
    objective_id: '',
    document_id: '',
    start_date: '',
    end_date: '',
    study_hours_per_day: 4,
    start_hour: 8,
    end_hour: 22,
    days_per_week: 5,
  });

  useEffect(() => {
    fetchSchedules();
    fetchObjectives();
    fetchDocuments();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await axios.get('/api/schedules');
      setSchedules(response.data);
    } catch (error) {
      toast.error('Erro ao carregar cronograma');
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

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('/api/documents');
      setDocuments(response.data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/schedules', formData);
      toast.success('Evento adicionado ao cronograma!');
      setShowModal(false);
      setFormData({
        title: '',
        description: '',
        objective_id: '',
        start_time: '',
        end_time: '',
        day_of_week: '',
        is_recurring: false,
      });
      fetchSchedules();
    } catch (error) {
      toast.error('Erro ao criar evento');
    }
  };

  const handleGenerateAuto = async () => {
    if (!generateData.objective_id) {
      toast.error('Selecione um objetivo');
      return;
    }
    try {
      await axios.post('/api/schedules/generate', {
        objective_id: generateData.objective_id,
        preferences: {
          study_hours_per_day: generateData.study_hours_per_day || 4,
          start_hour: generateData.start_hour || 8,
          end_hour: generateData.end_hour || 22,
        },
      });
      toast.success('Cronograma gerado automaticamente!');
      setShowGenerateModal(false);
      setGenerateData({ 
        objective_id: '', 
        document_id: '',
        start_date: '',
        end_date: '',
        study_hours_per_day: 4,
        start_hour: 8,
        end_hour: 22,
        days_per_week: 5,
      });
      fetchSchedules();
    } catch (error) {
      toast.error('Erro ao gerar cronograma');
    }
  };

  const handleGenerateFromDocument = async () => {
    if (!generateData.objective_id) {
      toast.error('Selecione um objetivo');
      return;
    }
    if (!generateData.document_id) {
      toast.error('Selecione um documento');
      return;
    }
    try {
      const response = await axios.post('/api/schedules/generate-from-document', {
        document_id: generateData.document_id,
        objective_id: generateData.objective_id,
        preferences: {
          study_hours_per_day: generateData.study_hours_per_day,
          start_hour: generateData.start_hour,
          end_hour: generateData.end_hour,
          days_per_week: generateData.days_per_week,
          start_date: generateData.start_date || new Date().toISOString(),
          end_date: generateData.end_date || null,
        },
      });
      toast.success(`Cronograma gerado! ${response.data.totalTasks} tarefas de ${response.data.subjects.length} matérias.`);
      setShowDocumentModal(false);
      setGenerateData({ 
        objective_id: '', 
        document_id: '',
        start_date: '',
        end_date: '',
        study_hours_per_day: 4,
        start_hour: 8,
        end_hour: 22,
        days_per_week: 5,
      });
      fetchSchedules();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao gerar cronograma do documento');
    }
  };

  const handleEditSchedule = (schedule) => {
    setEditingSchedule(schedule);
    const startDate = new Date(schedule.start_time);
    const endDate = new Date(schedule.end_time);
    
    setFormData({
      title: schedule.title,
      description: schedule.description || '',
      objective_id: schedule.objective_id || '',
      start_time: startDate.toISOString().slice(0, 16),
      end_time: endDate.toISOString().slice(0, 16),
      day_of_week: schedule.day_of_week !== null ? schedule.day_of_week : '',
      is_recurring: schedule.is_recurring,
    });
    setShowEditModal(true);
  };

  const handleUpdateSchedule = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/schedules/${editingSchedule.id}`, formData);
      toast.success('Evento atualizado!');
      setShowEditModal(false);
      setEditingSchedule(null);
      setFormData({
        title: '',
        description: '',
        objective_id: '',
        start_time: '',
        end_time: '',
        day_of_week: '',
        is_recurring: false,
      });
      fetchSchedules();
    } catch (error) {
      toast.error('Erro ao atualizar evento');
    }
  };

  const handleDeleteSchedule = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este evento?')) return;
    try {
      await axios.delete(`/api/schedules/${id}`);
      toast.success('Evento excluído!');
      fetchSchedules();
    } catch (error) {
      toast.error('Erro ao excluir evento');
    }
  };

  const getWeekDays = () => {
    const start = new Date(currentWeek);
    start.setDate(start.getDate() - start.getDay() + 1); // Monday
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getSchedulesForDay = (day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    
    return schedules.filter(schedule => {
      const scheduleStart = new Date(schedule.start_time);
      return scheduleStart >= dayStart && scheduleStart <= dayEnd;
    }).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  };

  const getSubjectFromTitle = (title) => {
    const match = title.match(/^([^:]+):/);
    return match ? match[1] : 'Geral';
  };

  const getSubjectColor = (subject) => {
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ];
    const hash = subject.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  if (loading) {
    return <div className="loading">Carregando cronograma...</div>;
  }

  const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  return (
    <div className="schedule">
      <div className="page-header">
        <h1>Cronograma de Estudos</h1>
        <div className="header-actions">
          <div className="view-toggle">
            <button 
              className={viewMode === 'list' ? 'btn-secondary active' : 'btn-secondary'}
              onClick={() => setViewMode('list')}
            >
              📋 Lista
            </button>
            <button 
              className={viewMode === 'week' ? 'btn-secondary active' : 'btn-secondary'}
              onClick={() => setViewMode('week')}
            >
              📅 Semana
            </button>
          </div>
          <button className="btn-secondary" onClick={() => setShowDocumentModal(true)}>
            📄 Gerar do Documento
          </button>
          <button className="btn-secondary" onClick={() => setShowGenerateModal(true)}>
            🔄 Gerar Automático
          </button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            + Novo Evento
          </button>
        </div>
      </div>

      {viewMode === 'week' ? (
        <div className="schedule-week-view">
          <div className="week-header">
            <button 
              className="btn-icon"
              onClick={() => {
                const prev = new Date(currentWeek);
                prev.setDate(prev.getDate() - 7);
                setCurrentWeek(prev);
              }}
            >
              ←
            </button>
            <h2>
              {getWeekDays()[0].toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })} - 
              {getWeekDays()[6].toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
            <button 
              className="btn-icon"
              onClick={() => {
                const next = new Date(currentWeek);
                next.setDate(next.getDate() + 7);
                setCurrentWeek(next);
              }}
            >
              →
            </button>
            <button 
              className="btn-secondary"
              onClick={() => setCurrentWeek(new Date())}
            >
              Hoje
            </button>
          </div>
          <div className="week-grid">
            {getWeekDays().map((day, index) => {
              const daySchedules = getSchedulesForDay(day);
              return (
                <div key={index} className="week-day">
                  <div className="week-day-header">
                    <div className="week-day-name">
                      {day.toLocaleDateString('pt-BR', { weekday: 'short' })}
                    </div>
                    <div className="week-day-number">
                      {day.toLocaleDateString('pt-BR', { day: 'numeric' })}
                    </div>
                  </div>
                  <div className="week-day-schedules">
                    {daySchedules.map((schedule) => {
                      const subject = getSubjectFromTitle(schedule.title);
                      const color = getSubjectColor(subject);
                      const start = new Date(schedule.start_time);
                      const end = new Date(schedule.end_time);
                      const duration = (end - start) / (1000 * 60); // minutes
                      
                      return (
                        <div
                          key={schedule.id}
                          className="week-schedule-item"
                          style={{ 
                            borderLeftColor: color,
                            backgroundColor: `${color}15`
                          }}
                          onClick={() => handleEditSchedule(schedule)}
                        >
                          <div className="week-schedule-time">
                            {start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="week-schedule-title">{schedule.title}</div>
                          <div className="week-schedule-duration">{Math.round(duration)}min</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="schedule-list">
          {schedules.map((schedule) => {
            const subject = getSubjectFromTitle(schedule.title);
            const color = getSubjectColor(subject);
            return (
              <div key={schedule.id} className="schedule-card" style={{ borderLeft: `4px solid ${color}` }}>
                <div className="schedule-header">
                  <div>
                    <span className="subject-badge" style={{ backgroundColor: color }}>
                      {subject}
                    </span>
                    <h3>{schedule.title.replace(/^[^:]+:\s*/, '')}</h3>
                  </div>
                  <div className="schedule-actions">
                    <button 
                      className="btn-icon"
                      onClick={() => handleEditSchedule(schedule)}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button 
                      className="btn-icon"
                      onClick={() => handleDeleteSchedule(schedule.id)}
                      title="Excluir"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                {schedule.description && (
                  <p className="schedule-description">{schedule.description}</p>
                )}
                <div className="schedule-time">
                  <span>🕐 {new Date(schedule.start_time).toLocaleString('pt-BR')}</span>
                  <span>→</span>
                  <span>{new Date(schedule.end_time).toLocaleString('pt-BR')}</span>
                </div>
                {schedule.is_recurring && (
                  <div className="schedule-day">
                    🔄 Evento Recorrente
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Novo Evento</h2>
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
                <label>Data/Hora Início</label>
                <input
                  type="datetime-local"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Data/Hora Fim</label>
                <input
                  type="datetime-local"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Dia da Semana (opcional)</label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value })}
                >
                  <option value="">Nenhum</option>
                  {daysOfWeek.map((day, index) => (
                    <option key={index} value={index}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.is_recurring}
                    onChange={(e) => setFormData({ ...formData, is_recurring: e.target.checked })}
                  />
                  {' '}Evento Recorrente
                </label>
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

      {showGenerateModal && (
        <div className="modal-overlay" onClick={() => setShowGenerateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Gerar Cronograma Automático</h2>
            <div className="form-group">
              <label>Objetivo *</label>
              <select
                value={generateData.objective_id}
                onChange={(e) => setGenerateData({ ...generateData, objective_id: e.target.value })}
                required
              >
                <option value="">Selecione um objetivo</option>
                {objectives.map((obj) => (
                  <option key={obj.id} value={obj.id}>
                    {obj.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowGenerateModal(false)}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" onClick={handleGenerateAuto}>
                Gerar
              </button>
            </div>
          </div>
        </div>
      )}

      {showDocumentModal && (
        <div className="modal-overlay" onClick={() => setShowDocumentModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>Gerar Cronograma do Documento</h2>
            <div className="form-group">
              <label>Objetivo *</label>
              <select
                value={generateData.objective_id}
                onChange={(e) => setGenerateData({ ...generateData, objective_id: e.target.value })}
                required
              >
                <option value="">Selecione um objetivo</option>
                {objectives.map((obj) => (
                  <option key={obj.id} value={obj.id}>
                    {obj.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Documento (Edital) *</label>
              <select
                value={generateData.document_id}
                onChange={(e) => setGenerateData({ ...generateData, document_id: e.target.value })}
                required
              >
                <option value="">Selecione um documento</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.original_filename}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Data Início</label>
                <input
                  type="date"
                  value={generateData.start_date}
                  onChange={(e) => setGenerateData({ ...generateData, start_date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Data Fim (opcional)</label>
                <input
                  type="date"
                  value={generateData.end_date}
                  onChange={(e) => setGenerateData({ ...generateData, end_date: e.target.value })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Horas de Estudo por Dia</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={generateData.study_hours_per_day}
                  onChange={(e) => setGenerateData({ ...generateData, study_hours_per_day: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Dias por Semana</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={generateData.days_per_week}
                  onChange={(e) => setGenerateData({ ...generateData, days_per_week: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Horário Início</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={generateData.start_hour}
                  onChange={(e) => setGenerateData({ ...generateData, start_hour: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Horário Fim</label>
                <input
                  type="number"
                  min="1"
                  max="23"
                  value={generateData.end_hour}
                  onChange={(e) => setGenerateData({ ...generateData, end_hour: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowDocumentModal(false)}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" onClick={handleGenerateFromDocument}>
                Gerar Cronograma
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay" onClick={() => {
          setShowEditModal(false);
          setEditingSchedule(null);
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Editar Evento</h2>
            <form onSubmit={handleUpdateSchedule}>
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
                <label>Data/Hora Início</label>
                <input
                  type="datetime-local"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Data/Hora Fim</label>
                <input
                  type="datetime-local"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => {
                  setShowEditModal(false);
                  setEditingSchedule(null);
                }}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;

