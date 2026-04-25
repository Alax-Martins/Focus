import { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Header.css';

const Header = () => {
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await axios.post('/api/users/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Update user context with new avatar
      if (refreshUser) {
        await refreshUser();
      }
      
      toast.success('Foto de perfil atualizada com sucesso!');
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Erro ao atualizar foto de perfil');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getAvatarUrl = () => {
    if (user?.avatar) {
      // If avatar is a relative path, return it as is (server will serve it)
      if (user.avatar.startsWith('/')) {
        return user.avatar;
      }
      return `/uploads/avatars/${user.avatar}`;
    }
    return null;
  };

  const getInitials = () => {
    const name = user?.name || 'Usuário';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-actions">
          <button onClick={toggleTheme} className="theme-toggle">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
        <div className="header-user">
          <div className="profile-picture-container">
            <div 
              className={`profile-picture ${uploading ? 'uploading' : ''}`}
              onClick={handleAvatarClick}
              title="Clique para alterar foto de perfil"
            >
              {uploading ? (
                <div className="upload-spinner">⏳</div>
              ) : getAvatarUrl() ? (
                <img src={getAvatarUrl()} alt={user?.name || 'Perfil'} />
              ) : (
                <div className="avatar-placeholder">{getInitials()}</div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
              disabled={uploading}
            />
          </div>
          <span>{user?.name || 'Usuário'}</span>
          <button onClick={handleLogout} className="logout-btn">
            Sair
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

