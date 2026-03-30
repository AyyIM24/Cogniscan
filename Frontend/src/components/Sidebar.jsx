import { useLocation, useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { useState, createContext, useContext } from 'react';

// Shared collapse state so Layout can read it
export const SidebarContext = createContext({ collapsed: false });
export function useSidebarState() { return useContext(SidebarContext); }

const NAV_ITEMS = {
  Patient: [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/instructions', icon: '📋', label: 'New Assessment' },
    { path: '/history', icon: '📊', label: 'History' },
    { path: '/profile', icon: '👤', label: 'Profile' },
  ],
  Caregiver: [
    { path: '/caregiver', icon: '🏠', label: 'Dashboard' },
    { path: '/caregiver/patients', icon: '👥', label: 'My Patients' },
    { path: '/caregiver/alerts', icon: '🔔', label: 'Alerts' },
    { path: '/caregiver/reports', icon: '📄', label: 'Reports' },
  ],
  Doctor: [
    { path: '/doctor', icon: '🏠', label: 'Dashboard' },
    { path: '/doctor/patients', icon: '👥', label: 'Patients' },
    { path: '/doctor/analytics', icon: '📈', label: 'Analytics' },
    { path: '/doctor/reports', icon: '📊', label: 'Reports' },
  ],
  Admin: [
    { path: '/admin', icon: '🏠', label: 'Dashboard' },
    { path: '/admin/users', icon: '👥', label: 'Users' },
    { path: '/admin/assessments', icon: '📋', label: 'Assessments' },
    { path: '/admin/settings', icon: '⚙️', label: 'Settings' },
  ],
};

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAssessment();
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role || 'Patient';
  const items = NAV_ITEMS[role] || NAV_ITEMS.Patient;

  // Active detection: exact match for root, startsWith for sub-paths
  const isActive = (path) => {
    if (path === `/${role.toLowerCase()}` || path === '/dashboard') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const s = {
    sidebar: {
      width: collapsed ? '68px' : '250px',
      minHeight: '100vh',
      background: 'var(--card)',
      borderRight: '1px solid var(--border-light)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.3s ease',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden',
    },
    header: {
      padding: collapsed ? '20px 14px' : '24px 20px',
      borderBottom: '1px solid var(--border-light)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: collapsed ? 'center' : 'space-between',
      gap: '8px',
      minHeight: '70px',
    },
    logo: {
      fontFamily: 'var(--font-display)',
      fontSize: collapsed ? '0.75rem' : '1rem',
      fontWeight: 700,
      letterSpacing: '2px',
      color: 'var(--accent)',
      whiteSpace: 'nowrap',
    },
    toggleBtn: {
      background: 'none', border: 'none', cursor: 'pointer',
      fontSize: '1rem', color: 'var(--muted)', padding: '4px 6px',
      borderRadius: '4px',
    },
    nav: {
      flex: 1,
      padding: '16px 10px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      overflowY: 'auto',
    },
    navItem: (active) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: collapsed ? '12px 14px' : '12px 16px',
      justifyContent: collapsed ? 'center' : 'flex-start',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      transition: 'var(--transition)',
      background: active ? 'var(--accent-light)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text-secondary)',
      fontWeight: active ? 600 : 400,
      fontSize: '0.92rem',
      border: active ? '1px solid rgba(91,58,41,0.15)' : '1px solid transparent',
      fontFamily: 'var(--font-body)',
      width: '100%',
      textAlign: 'left',
    }),
    navIcon: { fontSize: '1.15rem', width: '24px', textAlign: 'center', flexShrink: 0 },
    navLabel: { display: collapsed ? 'none' : 'block', whiteSpace: 'nowrap' },
    footer: {
      padding: collapsed ? '12px 8px' : '16px',
      borderTop: '1px solid var(--border-light)',
    },
    userInfo: {
      display: collapsed ? 'none' : 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '12px',
      padding: '8px 4px',
    },
    avatar: {
      width: '36px', height: '36px', borderRadius: '50%',
      background: 'var(--accent-light)', color: 'var(--accent)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
    },
    userName: { fontWeight: 600, fontSize: '0.88rem', lineHeight: 1.2 },
    userRole: { fontSize: '0.72rem', color: 'var(--muted)' },
    logoutBtn: {
      width: '100%',
      display: 'flex', alignItems: 'center', gap: '8px',
      justifyContent: collapsed ? 'center' : 'flex-start',
      padding: '10px 14px',
      background: 'none',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      color: 'var(--muted)',
      fontSize: '0.83rem',
      fontFamily: 'var(--font-body)',
      transition: 'var(--transition)',
    },
  };

  return (
    <div style={s.sidebar}>
      <div style={s.header}>
        <div style={s.logo}>{collapsed ? '🧠' : '🧠 COGNISCAN'}</div>
        <button style={s.toggleBtn} onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      <nav style={s.nav}>
        {items.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              style={s.navItem(active)}
              onClick={() => navigate(item.path)}
              title={item.label}
            >
              <span style={s.navIcon}>{item.icon}</span>
              <span style={s.navLabel}>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div style={s.footer}>
        <div style={s.userInfo}>
          <div style={s.avatar}>{(user?.name || 'U')[0].toUpperCase()}</div>
          <div>
            <div style={s.userName}>{user?.name || 'User'}</div>
            <div style={s.userRole}>{role}</div>
          </div>
        </div>
        <button style={s.logoutBtn} onClick={() => { logout(); navigate('/auth'); }}>
          🚪 {collapsed ? '' : 'Sign Out'}
        </button>
      </div>
    </div>
  );
}
