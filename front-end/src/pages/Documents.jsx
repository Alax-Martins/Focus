import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Documents.css';

const Documents = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [viewingDocument, setViewingDocument] = useState(null);
  const [scheduleData, setScheduleData] = useState({
    objective_id: '',
    start_date: '',
    end_date: '',
    study_hours_per_day: 4,
    start_hour: 8,
    end_hour: 22,
    days_per_week: 5,
  });

  useEffect(() => {
    fetchDocuments();
    fetchObjectives();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('/api/documents');
      setDocuments(response.data);
    } catch (error) {
      toast.error('Erro ao carregar documentos');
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

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('objective_id', '');

    try {
      await axios.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Documento enviado e analisado com sucesso!');
      fetchDocuments();
    } catch (error) {
      toast.error('Erro ao enviar documento');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (documentId) => {
    try {
      const response = await axios.post(`/api/documents/${documentId}/analyze`);
      toast.success('Documento analisado com sucesso!');
      fetchDocuments();
    } catch (error) {
      toast.error('Erro ao analisar documento');
    }
  };

  const handleGenerateSchedule = async () => {
    if (!scheduleData.objective_id) {
      toast.error('Selecione um objetivo');
      return;
    }
    if (!selectedDocument) {
      toast.error('Selecione um documento');
      return;
    }
    try {
      const response = await axios.post('/api/schedules/generate-from-document', {
        document_id: selectedDocument.id,
        objective_id: scheduleData.objective_id,
        preferences: {
          study_hours_per_day: scheduleData.study_hours_per_day,
          start_hour: scheduleData.start_hour,
          end_hour: scheduleData.end_hour,
          days_per_week: scheduleData.days_per_week,
          start_date: scheduleData.start_date || new Date().toISOString(),
          end_date: scheduleData.end_date || null,
        },
      });
      toast.success(`Cronograma gerado! ${response.data.totalTasks} tarefas de ${response.data.subjects.length} matérias.`);
      setShowScheduleModal(false);
      setSelectedDocument(null);
      setScheduleData({
        objective_id: '',
        start_date: '',
        end_date: '',
        study_hours_per_day: 4,
        start_hour: 8,
        end_hour: 22,
        days_per_week: 5,
      });
      // Redirecionar para a página de cronograma após 1 segundo
      setTimeout(() => {
        navigate('/schedule');
      }, 1000);
    } catch (error) {
      console.error('Erro ao gerar cronograma:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao gerar cronograma. Verifique se o documento foi analisado corretamente.';
      toast.error(errorMessage);
    }
  };

  const getSubjectColor = (subject) => {
    // Check localStorage for custom colors
    const customColors = JSON.parse(localStorage.getItem('subjectColors') || '{}');
    if (customColors[subject]) {
      return customColors[subject];
    }
    
    // Default colors for common subjects
    const defaultColors = {
      'PORTUGUÊS': '#3B82F6', // Azul
      'MATEMÁTICA': '#10B981', // Verde
      'INGLÊS': '#EF4444', // Vermelho
      'HISTÓRIA': '#F59E0B', // Laranja
      'GEOGRAFIA': '#8B5CF6', // Roxo
      'FÍSICA': '#06B6D4', // Ciano
      'QUÍMICA': '#EC4899', // Rosa
      'BIOLOGIA': '#84CC16', // Verde claro
      'DIREITO': '#6366F1', // Índigo
    };
    
    const upperName = subject.toUpperCase();
    for (const [key, value] of Object.entries(defaultColors)) {
      if (upperName.includes(key)) {
        return value;
      }
    }
    
    // Fallback to hash-based color
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ];
    const hash = subject.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este documento?')) return;
    try {
      await axios.delete(`/api/documents/${id}`);
      toast.success('Documento excluído!');
      fetchDocuments();
    } catch (error) {
      toast.error('Erro ao excluir documento');
    }
  };

  if (loading) {
    return <div className="loading">Carregando documentos...</div>;
  }

  return (
    <div className="documents">
      <div className="page-header">
        <h1>Documentos</h1>
        <label className="btn-primary" style={{ cursor: 'pointer' }}>
          {uploading ? 'Enviando...' : '+ Enviar Documento'}
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            disabled={uploading}
          />
        </label>
      </div>

      <div className="documents-grid">
        {documents.map((document) => {
          let extractedData = { subjects: [], tasks: [] };
          try {
            if (document.extracted_tasks) {
              extractedData = JSON.parse(document.extracted_tasks);
              // Backward compatibility: if it's an array, convert to new format
              if (Array.isArray(extractedData)) {
                extractedData = {
                  subjects: [{ name: 'Geral', tasks: extractedData }],
                  tasks: extractedData
                };
              }
            }
          } catch (e) {
            console.error('Error parsing extracted_tasks:', e);
          }

          const hasSubjects = extractedData.subjects && extractedData.subjects.length > 0;
          const totalTasks = extractedData.tasks?.length || extractedData.subjects?.reduce((sum, s) => sum + (s.tasks?.length || 0), 0) || 0;

          return (
            <div key={document.id} className="document-card">
              <div className="document-header">
                <h3>{document.original_filename}</h3>
                <button
                  className="btn-icon"
                  onClick={() => handleDelete(document.id)}
                >
                  🗑️
                </button>
              </div>
              <div className="document-meta">
                <span className="document-type">{document.file_type}</span>
                <span className="document-date">
                  {new Date(document.created_at).toLocaleDateString('pt-BR')}
                </span>
              </div>
              
              {hasSubjects ? (
                <div className="document-subjects">
                  {extractedData.summary && (
                    <div className="document-summary">
                      <strong>📊 Resumo:</strong> {extractedData.summary.totalSubjects} matérias • {extractedData.summary.totalTopics} tópicos
                    </div>
                  )}
                  <h4>📚 Matérias Identificadas ({extractedData.subjects.length}):</h4>
                  <div className="subjects-list">
                    {extractedData.subjects.map((subject, index) => {
                      const color = subject.color || getSubjectColor(subject.name);
                      return (
                        <div key={index} className="subject-item" style={{ 
                          borderLeftColor: color,
                          backgroundColor: `${color}10`
                        }}>
                          <div className="subject-header">
                            <span className="subject-name" style={{ color: color, fontWeight: 'bold' }}>
                              {subject.name}
                            </span>
                            <span className="subject-count" style={{ backgroundColor: `${color}20` }}>
                              {subject.tasks?.length || subject.topicCount || 0} tópicos
                            </span>
                          </div>
                          {subject.tasks && subject.tasks.length > 0 && (
                            <div className="subject-topics">
                              <strong>Passo a passo:</strong>
                              <ol className="topics-list">
                                {subject.tasks.slice(0, 5).map((task, taskIndex) => (
                                  <li key={taskIndex} style={{ color: color }}>{task.title}</li>
                                ))}
                              </ol>
                              {subject.tasks.length > 5 && (
                                <p className="more-topics">+{subject.tasks.length - 5} mais tópicos</p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : extractedData.tasks && extractedData.tasks.length > 0 ? (
                <div className="extracted-tasks">
                  <strong>Tarefas extraídas ({extractedData.tasks.length}):</strong>
                  <ul>
                    {extractedData.tasks.slice(0, 5).map((task, index) => (
                      <li key={index}>{task.title}</li>
                    ))}
                  </ul>
                  {extractedData.tasks.length > 5 && (
                    <p className="more-tasks">+{extractedData.tasks.length - 5} mais</p>
                  )}
                </div>
              ) : null}

              <div className="document-actions">
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    try {
                      // Buscar documento completo com conteúdo
                      const response = await axios.get(`/api/documents/${document.id}`);
                      setViewingDocument(response.data);
                      setShowDocumentViewer(true);
                    } catch (error) {
                      toast.error('Erro ao carregar documento');
                    }
                  }}
                >
                  📖 Ler Documento
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => handleAnalyze(document.id)}
                >
                  🔍 Analisar Novamente
                </button>
                {hasSubjects && (
                  <button
                    className="btn-primary"
                    onClick={() => {
                      setSelectedDocument(document);
                      setShowScheduleModal(true);
                    }}
                  >
                    📅 Gerar Cronograma
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showScheduleModal && selectedDocument && (
        <div className="modal-overlay" onClick={() => {
          setShowScheduleModal(false);
          setSelectedDocument(null);
        }}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>Gerar Cronograma de Estudos</h2>
            <p className="modal-subtitle">
              Documento: <strong>{selectedDocument.original_filename}</strong>
            </p>
            <div className="form-group">
              <label>Objetivo *</label>
              <select
                value={scheduleData.objective_id}
                onChange={(e) => setScheduleData({ ...scheduleData, objective_id: e.target.value })}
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
            <div className="form-row">
              <div className="form-group">
                <label>Data Início</label>
                <input
                  type="date"
                  value={scheduleData.start_date}
                  onChange={(e) => setScheduleData({ ...scheduleData, start_date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Data Fim (opcional)</label>
                <input
                  type="date"
                  value={scheduleData.end_date}
                  onChange={(e) => setScheduleData({ ...scheduleData, end_date: e.target.value })}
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
                  value={scheduleData.study_hours_per_day}
                  onChange={(e) => setScheduleData({ ...scheduleData, study_hours_per_day: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Dias por Semana</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={scheduleData.days_per_week}
                  onChange={(e) => setScheduleData({ ...scheduleData, days_per_week: parseInt(e.target.value) })}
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
                  value={scheduleData.start_hour}
                  onChange={(e) => setScheduleData({ ...scheduleData, start_hour: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Horário Fim</label>
                <input
                  type="number"
                  min="1"
                  max="23"
                  value={scheduleData.end_hour}
                  onChange={(e) => setScheduleData({ ...scheduleData, end_hour: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => {
                setShowScheduleModal(false);
                setSelectedDocument(null);
              }}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" onClick={handleGenerateSchedule}>
                Gerar Cronograma
              </button>
            </div>
          </div>
        </div>
      )}

      {documents.length === 0 && (
        <div className="empty-state">
          <p>Nenhum documento enviado ainda.</p>
          <p>Envie editais, listas de tarefas ou documentos para análise automática.</p>
        </div>
      )}

      {showDocumentViewer && viewingDocument && (
        <div className="modal-overlay" onClick={() => {
          setShowDocumentViewer(false);
          setViewingDocument(null);
        }}>
          <div className="modal-content document-viewer" onClick={(e) => e.stopPropagation()}>
            <div className="document-viewer-header">
              <h2>{viewingDocument.original_filename}</h2>
              <button
                className="btn-icon"
                onClick={() => {
                  setShowDocumentViewer(false);
                  setViewingDocument(null);
                }}
                style={{ fontSize: '1.5rem', padding: '0.5rem' }}
              >
                ✕
              </button>
            </div>
            <div className="document-viewer-content">
              {viewingDocument.content ? (
                <div className="document-text-colored">
                  {(() => {
                    let extractedData = { subjects: [], tasks: [] };
                    try {
                      if (viewingDocument.extracted_tasks) {
                        extractedData = JSON.parse(viewingDocument.extracted_tasks);
                      }
                    } catch (e) {
                      console.error('Error parsing:', e);
                    }
                    
                    const lines = viewingDocument.content.split('\n');
                    const subjectColors = {};
                    if (extractedData.subjects) {
                      extractedData.subjects.forEach(subject => {
                        subjectColors[subject.name] = subject.color || getSubjectColor(subject.name);
                      });
                    }
                    
                    return lines.map((line, index) => {
                      let lineColor = null;
                      let isSubject = false;
                      
                      // Check if line matches a subject
                      for (const [subjectName, color] of Object.entries(subjectColors)) {
                        if (line.toUpperCase().includes(subjectName.toUpperCase()) || 
                            line.match(new RegExp(`^\\s*${subjectName}`, 'i'))) {
                          lineColor = color;
                          isSubject = true;
                          break;
                        }
                      }
                      
                      return (
                        <div
                          key={index}
                          className={`document-line ${isSubject ? 'subject-line' : ''}`}
                          style={{
                            color: lineColor || 'var(--text)',
                            backgroundColor: lineColor ? `${lineColor}08` : 'transparent',
                            paddingLeft: isSubject ? '1rem' : '0',
                            fontWeight: isSubject ? 'bold' : 'normal',
                            borderLeft: isSubject ? `3px solid ${lineColor}` : 'none',
                            marginBottom: isSubject ? '0.5rem' : '0'
                          }}
                        >
                          {line || '\u00A0'}
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                <p className="no-content">Conteúdo não disponível. O documento pode não ter sido processado corretamente.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;

