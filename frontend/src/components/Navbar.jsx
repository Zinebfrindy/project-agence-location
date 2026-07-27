import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { RiLogoutBoxLine, RiBellLine, RiSunLine, RiMoonLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [isLight, setIsLight] = useState(() => localStorage.getItem('ac-theme') === 'light');
  const initials = user ? `${(user.prenom || 'A')[0]}${(user.nom || 'C')[0]}`.toUpperCase() : 'AC';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isLight) document.documentElement.classList.add('light-mode');
    else document.documentElement.classList.remove('light-mode');
  }, [isLight]);

  const toggleTheme = () => {
    const next = !isLight;
    setIsLight(next);
    localStorage.setItem('ac-theme', next ? 'light' : 'dark');
    if (next) {
      document.documentElement.classList.add('light-mode');
      toast('Mode clair activé ☀️', { duration: 1500 });
    } else {
      document.documentElement.classList.remove('light-mode');
      toast('Mode sombre activé 🌙', { duration: 1500 });
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie.');
    navigate('/login');
  };

  return (
    <header className={`no-print navbar-premium ${scrolled ? 'scrolled' : ''}`}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="navbar-breadcrumb-parent">Dashboard</span>
        <span style={{ color: '#4F9EFF', fontSize: '0.875rem' }}>/</span>
        <h1 className="navbar-page-title">{title}</h1>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Bell */}
        <button className="icon-btn" style={{ position: 'relative' }} title="Notifications">
          <RiBellLine style={{ fontSize: '18px' }} />
          <span style={{
            position: 'absolute', top: 6, right: 6,
            width: 8, height: 8, borderRadius: '50%',
            background: '#F43F5E', boxShadow: '0 0 6px #F43F5E',
            animation: 'badge-pulse 2s infinite'
          }} />
        </button>

        {/* Light/Dark toggle */}
        <button
          onClick={toggleTheme}
          className="icon-btn"
          title={isLight ? 'Passer en mode sombre' : 'Passer en mode clair'}
          style={{
            background: isLight
              ? 'linear-gradient(135deg, #fbbf24, #f59e0b)'
              : 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            border: 'none', color: '#fff',
            boxShadow: isLight ? '0 0 12px rgba(251,191,36,0.4)' : '0 0 12px rgba(79,158,255,0.3)',
            transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {isLight ? <RiSunLine style={{ fontSize: '16px' }} /> : <RiMoonLine style={{ fontSize: '16px' }} />}
        </button>

        {/* User avatar pill */}
        <div className="navbar-user-pill">
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #4F9EFF, #818CF8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '12px', color: '#fff', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div>
            <p className="navbar-user-name">{user?.prenom} {user?.nom}</p>
            <p className="navbar-user-role">{user?.role}</p>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout} className="icon-btn icon-btn-red" title="Déconnexion">
          <RiLogoutBoxLine style={{ fontSize: '16px' }} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
