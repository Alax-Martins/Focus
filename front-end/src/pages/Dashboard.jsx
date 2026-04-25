import { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './Dashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSubjectColor = (name) => {
    // Check localStorage for custom colors
    const customColors = JSON.parse(localStorage.getItem('subjectColors') || '{}');
    if (customColors[name]) {
      return customColors[name];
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
    
    const upperName = name.toUpperCase();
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
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const handleColorChange = (subjectName, newColor) => {
    const customColors = JSON.parse(localStorage.getItem('subjectColors') || '{}');
    customColors[subjectName] = newColor;
    localStorage.setItem('subjectColors', JSON.stringify(customColors));
    // Force re-render
    fetchDashboardData();
  };

  if (loading) {
    return <div className="loading">Carregando dashboard...</div>;
  }

  if (!data) {
    return <div className="error">Erro ao carregar dados</div>;
  }

  const progressData = {
    labels: data.progress_over_time?.map(item => {
      const date = new Date(item.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    }) || [],
    datasets: [
      {
        label: 'Tarefas Completadas',
        data: data.progress_over_time?.map(item => item.completed) || [],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const tasksData = {
    labels: ['Completadas', 'Pendentes', 'Em Progresso'],
    datasets: [
      {
        data: [
          data.tasks.completed,
          data.tasks.pending,
          data.tasks.in_progress,
        ],
        backgroundColor: [
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(99, 102, 241)',
        ],
      },
    ],
  };

  const objectivesData = {
    labels: ['Ativos', 'Completados'],
    datasets: [
      {
        label: 'Objetivos',
        data: [data.objectives.active, data.objectives.completed],
        backgroundColor: ['rgb(99, 102, 241)', 'rgb(16, 185, 129)'],
      },
    ],
  };

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {data.gamification && (
        <div className="gamification-card">
          <h2>🎮 Gamificação</h2>
          <div className="gamification-stats">
            <div>
              <span className="stat-label">Nível</span>
              <span className="stat-value">{data.gamification.level}</span>
            </div>
            <div>
              <span className="stat-label">XP</span>
              <span className="stat-value">{data.gamification.experience}</span>
            </div>
            <div>
              <span className="stat-label">Pontos</span>
              <span className="stat-value">{data.gamification.points}</span>
            </div>
            <div>
              <span className="stat-label">Sequência</span>
              <span className="stat-value">{data.gamification.streak_days} dias</span>
            </div>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Objetivos</h3>
          <div className="stat-number">{data.objectives.total}</div>
          <div className="stat-detail">
            {data.objectives.active} ativos, {data.objectives.completed} completados
          </div>
        </div>
        
        <div className="stat-card">
          <h3>Tarefas</h3>
          <div className="stat-number">{data.tasks.total}</div>
          <div className="stat-detail">
            {data.tasks.completion_rate}% de conclusão
          </div>
        </div>
        
        <div className="stat-card">
          <h3>Tempo</h3>
          <div className="stat-number">{Math.round(data.time.spent / 60)}h</div>
          <div className="stat-detail">
            {data.time.efficiency}% de eficiência
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Progresso ao Longo do Tempo</h3>
          <Line data={progressData} options={{ responsive: true }} />
        </div>
        
        <div className="chart-card">
          <h3>Status das Tarefas</h3>
          <Doughnut data={tasksData} options={{ responsive: true }} />
        </div>
        
        <div className="chart-card">
          <h3>Objetivos</h3>
          <Bar data={objectivesData} options={{ responsive: true }} />
        </div>
      </div>

      {data.subjects && data.subjects.length > 0 && (
        <div className="subjects-section">
          <h2>📚 Matérias em Estudo</h2>
          <div className="subjects-grid">
            {data.subjects.map((subject, index) => {
              const color = getSubjectColor(subject.name);
              
              return (
                <div key={index} className="subject-card" style={{ borderLeftColor: color }}>
                  <div className="subject-card-header">
                    <h3 style={{ color: color }}>{subject.name}</h3>
                    <div className="subject-header-actions">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => handleColorChange(subject.name, e.target.value)}
                        className="color-picker"
                        title="Escolher cor"
                      />
                      <span className="subject-percentage">{subject.percentage}%</span>
                    </div>
                  </div>
                  <div className="subject-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ 
                          width: `${subject.percentage}%`,
                          backgroundColor: color
                        }}
                      />
                    </div>
                    <div className="subject-stats">
                      <span>{subject.completed}/{subject.total} concluídas</span>
                    </div>
                  </div>
                  {subject.topics && subject.topics.length > 0 && (
                    <div className="subject-topics">
                      <strong>Temas Relacionados:</strong>
                      <div className="topics-list">
                        {subject.topics.slice(0, 5).map((topic, topicIndex) => (
                          <span key={topicIndex} className="topic-tag" style={{ borderColor: color }}>
                            {topic}
                          </span>
                        ))}
                        {subject.topics.length > 5 && (
                          <span className="topic-more">+{subject.topics.length - 5} mais</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data.recent_activity && data.recent_activity.length > 0 && (
        <div className="recent-activity">
          <h2>Atividade Recente</h2>
          <div className="activity-list">
            {data.recent_activity.slice(0, 5).map((task) => (
              <div key={task.id} className="activity-item">
                <span className="activity-icon">
                  {task.status === 'completed' ? '✅' : '📝'}
                </span>
                <span className="activity-text">{task.title}</span>
                <span className="activity-date">
                  {new Date(task.updated_at).toLocaleDateString('pt-BR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

