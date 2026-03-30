import Sidebar from './Sidebar';
import { useAssessment } from '../context/AssessmentContext';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';

// Pages that should NOT show sidebar
const NO_SIDEBAR_PATHS = ['/auth', '/task/', '/scoring', '/results', '/alert', '/instructions'];
const EXACT_NO_SIDEBAR = ['/'];

export default function Layout({ children }) {
  const { token } = useAssessment();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const showSidebar = token
    && !NO_SIDEBAR_PATHS.some(p => location.pathname.startsWith(p))
    && !EXACT_NO_SIDEBAR.includes(location.pathname);

  if (!showSidebar) {
    return <>{children}</>;
  }

  const sidebarWidth = collapsed ? '68px' : '250px';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main style={{
        flex: 1,
        marginLeft: sidebarWidth,
        minHeight: '100vh',
        transition: 'margin-left 0.3s ease',
      }}>
        {children}
      </main>
    </div>
  );
}
