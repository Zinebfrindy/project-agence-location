import { NavLink } from 'react-router-dom';
import {
  RiDashboardLine, RiUserLine, RiCarLine, RiFileList3Line,
  RiMoneyDollarCircleLine, RiToolsLine, RiShieldCheckLine,
  RiMenuFoldLine, RiMenuUnfoldLine, RiFileTextLine, RiGridLine, RiAlertLine, RiAdminLine
} from 'react-icons/ri';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CarLogo } from './BrandHeader';

const NAV = [
  { to: '/',              icon: RiDashboardLine,         label: 'Tableau de bord' },
  { to: '/clients',       icon: RiUserLine,              label: 'Clients' },
  { to: '/categories',    icon: RiGridLine,              label: 'Catégories' },
  { to: '/vehicules',     icon: RiCarLine,               label: 'Véhicules' },
  { to: '/contrats',      icon: RiFileList3Line,         label: 'Contrats' },
  { to: '/paiements',     icon: RiMoneyDollarCircleLine, label: 'Paiements' },
  { to: '/maintenances',  icon: RiToolsLine,             label: 'Maintenance' },
  { to: '/dommages',      icon: RiAlertLine,             label: 'Dommages' },
  { to: '/assurances',    icon: RiShieldCheckLine,       label: 'Assurances' },
  { to: '/factures',      icon: RiFileTextLine,          label: 'Factures' },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const initials = user ? `${(user.prenom || 'A')[0]}${(user.nom || 'C')[0]}`.toUpperCase() : 'AC';

  return (
    <aside
      className={`no-print sidebar-premium flex-shrink-0 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
      style={{ width: collapsed ? '64px' : '260px' }}
    >
      {/* Logo */}
      <div className={`flex items-center px-4 py-5 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="flex-shrink-0 flex items-center pt-1">
          <CarLogo width={collapsed ? 32 : 40} color="#4F9EFF" />
        </div>
        {!collapsed && (
          <div className="flex flex-col mt-1">
            <span className="sidebar-brand-name">ABOUELKACIM CAR</span>
            <span className="sidebar-brand-sub">Location de Voitures</span>
          </div>
        )}
      </div>

      {/* Gradient divider */}
      {!collapsed && <div className="sidebar-logo-divider" />}

      {/* Nav */}
      <nav className="flex-1 py-4" style={{ overflowY: 'auto' }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'active-nav' : ''} ${collapsed ? 'justify-center px-0 mx-2' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon className="nav-icon text-xl flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
        {user?.username === 'zineb' && (
          <NavLink
            to="/utilisateurs"
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'active-nav' : ''} ${collapsed ? 'justify-center px-0 mx-2' : ''} mt-4`
            }
            title={collapsed ? 'Administrateurs' : undefined}
          >
            <RiAdminLine className="nav-icon text-xl flex-shrink-0" />
            {!collapsed && <span>Administrateurs</span>}
          </NavLink>
        )}
      </nav>

      {/* User profile card */}
      {!collapsed && user && (
        <div className="sidebar-user-card">
          <div className="flex items-center gap-3">
            <div className="avatar-ring">
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #4F9EFF, #818CF8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '13px', color: '#fff'
              }}>
                {initials}
              </div>
            </div>
            <div className="min-w-0">
              <p className="sidebar-user-name">{user.prenom} {user.nom}</p>
              <span className="sidebar-user-role">{user.role}</span>
            </div>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="sidebar-collapse-btn flex items-center justify-center gap-2 px-4 py-4 text-sm transition-colors"
        style={{ width: '100%' }}
      >
        {collapsed ? <RiMenuUnfoldLine className="text-xl" /> : (
          <>
            <RiMenuFoldLine className="text-xl" />
            <span>Réduire</span>
          </>
        )}
      </button>
    </aside>
  );
};

export default Sidebar;
