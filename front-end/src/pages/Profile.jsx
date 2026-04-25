import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [gamification, setGamification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    theme: 'light',
    font_size: 'medium',
    contrast: 'normal',
    spacing: 'normal',
  });

  useEffect(() => {
    fetchProfile();
    fetchGamification();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/users/profile');
      setProfile(response.data);
      setFormData({
        name: response.data.name || '',
        theme: response.data.theme || 'light',
        font_size: response.data.font_size || 'medium',
        contrast: response.data.contrast || 'normal',
        spacing: response.data.spacing || 'normal',
      });
    } catch (error) {
      toast.error('Erro ao carregar perfil');
    } finally {
      setLoading(false);
    }
  };

  const fetchGamification = async () => {
    try {
      const response = await axios.get('/api/gamification');
      setGamification(response.data);
    } catch (error) {
      console.error('Error fetching gamification:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/users/profile', formData);
      toast.success('Perfil atualizado com sucesso!');
      fetchProfile();
    } catch (error) {
      toast.error('Erro ao atualizar perfil');
    }
  };

  if (loading) {
    return <div className="loading">Carregando perfil...</div>;
  }

  return (
    <div className="profile">
      <h1>Perfil</h1>

      {gamification && (
        <div className="gamification-section">
          <h2>🎮 Gamificação</h2>
          <div className="gamification-stats">
            <div className="stat-item">
              <span className="stat-label">Nível</span>
              <span className="stat-value">{gamification.level}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Experiência</span>
              <span className="stat-value">{gamification.experience} XP</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pontos</span>
              <span className="stat-value">{gamification.points}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Sequência</span>
              <span className="stat-value">{gamification.streak_days} dias</span>
            </div>
          </div>
          {gamification.badges && gamification.badges.length > 0 && (
            <div className="badges-section">
              <h3>Medalhas</h3>
              <div className="badges-list">
                {gamification.badges.map((badge, index) => (
                  <span key={index} className="badge">🏅 {badge}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="profile-form-section">
        <h2>Configurações</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Tema</label>
            <select
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
            >
              <option value="light">Claro</option>
              <option value="dark">Escuro</option>
            </select>
          </div>
          <div className="form-group">
            <label>Tamanho da Fonte</label>
            <select
              value={formData.font_size}
              onChange={(e) => setFormData({ ...formData, font_size: e.target.value })}
            >
              <option value="small">Pequeno</option>
              <option value="medium">Médio</option>
              <option value="large">Grande</option>
            </select>
          </div>
          <div className="form-group">
            <label>Contraste</label>
            <select
              value={formData.contrast}
              onChange={(e) => setFormData({ ...formData, contrast: e.target.value })}
            >
              <option value="normal">Normal</option>
              <option value="high">Alto</option>
            </select>
          </div>
          <div className="form-group">
            <label>Espaçamento</label>
            <select
              value={formData.spacing}
              onChange={(e) => setFormData({ ...formData, spacing: e.target.value })}
            >
              <option value="normal">Normal</option>
              <option value="large">Grande</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Salvar Alterações
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;

