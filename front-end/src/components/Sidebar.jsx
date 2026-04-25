import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/objectives', label: 'Objetivos', icon: '🎯' },
    { path: '/tasks', label: 'Tarefas', icon: '✅' },
    { path: '/schedule', label: 'Cronograma', icon: '📅' },
    { path: '/flashcards', label: 'Flashcards', icon: '🎴' },
    { path: '/documents', label: 'Documentos', icon: '📄' },
    { path: '/profile', label: 'Perfil', icon: '👤' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          <svg className="theddy-logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="3"/>
            <circle cx="35" cy="35" r="8" fill="currentColor"/>
            <circle cx="65" cy="35" r="8" fill="currentColor"/>
            <circle cx="50" cy="65" r="8" fill="currentColor"/>
            <path d="M 35 35 Q 50 50 65 35" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
          <h1>Focus</h1>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-info">
          <span>👤 {user?.name || 'Usuário'}</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

