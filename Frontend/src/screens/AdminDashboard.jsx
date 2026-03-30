import { useState, useEffect } from 'react';
import { useAssessment } from '../context/AssessmentContext';
import { useLocation } from 'react-router-dom';
import { generateAssessmentPDF, buildPDFData } from '../services/pdfGenerator';

function getSubPageFromPath(pathname) {
  if (pathname.includes('/users')) return 'users';
  if (pathname.includes('/assessments')) return 'assessments';
  if (pathname.includes('/settings')) return 'settings';
  return 'overview';
}

export default function AdminDashboard() {
  const { user, getAllUsersSync, getAllAssessmentHistorySync, getRiskColor } = useAssessment();
  const location = useLocation();

  const allUsers = getAllUsersSync();
  const allHistory = getAllAssessmentHistorySync();

  const [subPage, setSubPage] = useState(getSubPageFromPath(location.pathname));

  // Sync subPage when sidebar navigates to a new URL
  useEffect(() => {
    setSubPage(getSubPageFromPath(location.pathname));
  }, [location.pathname]);

  const patientCount = allUsers.filter(u => u.role === 'Patient').length;
  const caregiverCount = allUsers.filter(u => u.role === 'Caregiver').length;
  const doctorCount = allUsers.filter(u => u.role === 'Doctor').length;
  const adminCount = allUsers.filter(u => u.role === 'Admin').length;
  const highRiskCount = allHistory.filter(h => (h.riskLevel || h.risk_level) === 'High').length;
  const avgScore = allHistory.length > 0
    ? Math.round(allHistory.reduce((sum, h) => sum + (h.finalScore || h.final_score || 0), 0) / allHistory.length)
    : 0;

  const roleBadge = (role) => {
    const colors = {
      Patient: { bg: '#E8F5E9', color: '#2E7D32' },
      Caregiver: { bg: '#E3F2FD', color: '#1565C0' },
      Doctor: { bg: '#F3E5F5', color: '#7B1FA2' },
      Admin: { bg: '#FFF3E0', color: '#E65100' },
    };
    const c = colors[role] || colors.Patient;
    return <span style={{ padding: '3px 10px', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600, background: c.bg, color: c.color }}>{role}</span>;
  };

  const badge = (level) => ({
    padding: '3px 10px', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600,
    background: level === 'Low' ? 'var(--success-bg)' : level === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
    color: getRiskColor(level), display: 'inline-block',
  });

  const s = {
    page: { maxWidth: '1000px', margin: '0 auto', padding: '32px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { marginBottom: '24px' },
    headerTitle: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' },
    headerSub: { color: 'var(--muted)', fontSize: '0.9rem' },
    tabs: { display: 'flex', gap: '4px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: '4px', marginBottom: '24px' },
    tab: (a) => ({
      flex: 1, padding: '10px', border: 'none', borderRadius: 'var(--radius-sm)',
      fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
      background: a ? 'var(--card)' : 'transparent', color: a ? 'var(--accent)' : 'var(--muted)',
      boxShadow: a ? 'var(--shadow-sm)' : 'none', transition: 'var(--transition)',
    }),
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' },
    stat: { background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '18px', textAlign: 'center' },
    statVal: { fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    statLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' },
    card: { background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '16px' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--border-light)' },
    td: { padding: '12px 16px', borderBottom: '1px solid var(--border-light)', fontSize: '0.88rem' },
    feedCard: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 18px', background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)', marginBottom: '10px',
    },
    roleGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' },
    roleCard: (bg) => ({
      background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)',
      padding: '18px', textAlign: 'center',
    }),
    empty: { textAlign: 'center', padding: '48px', color: 'var(--muted)', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' },
    settingsSection: { background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px' },
    settingsTitle: { fontWeight: 600, marginBottom: '12px' },
    settingsRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-light)' },
    settingsLabel: { fontSize: '0.9rem' },
    settingsVal: { color: 'var(--muted)', fontSize: '0.85rem' },
    pdfBtn: {
      padding: '5px 12px', background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
      fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-body)',
      transition: 'opacity 0.2s ease', whiteSpace: 'nowrap',
    },
  };

  const renderOverview = () => (
    <>
      <div style={s.statsGrid} className="stagger-scale">
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--accent)' }}>{allUsers.length}</div>
          <div style={s.statLabel}>Total Users</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{allHistory.length}</div>
          <div style={s.statLabel}>Total Assessments</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--danger)' }}>{highRiskCount}</div>
          <div style={s.statLabel}>High Risk Flags</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{avgScore}</div>
          <div style={s.statLabel}>Avg Score</div>
        </div>
      </div>

      <div style={s.roleGrid} className="stagger-scale">
        {[
          { role: 'Patient', count: patientCount, icon: '🧑', color: '#2E7D32' },
          { role: 'Caregiver', count: caregiverCount, icon: '👥', color: '#1565C0' },
          { role: 'Doctor', count: doctorCount, icon: '🩺', color: '#7B1FA2' },
          { role: 'Admin', count: adminCount, icon: '⚙️', color: '#E65100' },
        ].map(r => (
          <div key={r.role} style={s.roleCard()}>
            <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{r.icon}</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: r.color, fontFamily: 'var(--font-display)' }}>{r.count}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.role}s</div>
          </div>
        ))}
      </div>

      <div style={{ fontWeight: 600, marginBottom: '14px' }}>Recent Activity ({allHistory.length})</div>
      {allHistory.slice(0, 8).map((h, i) => (
        <div key={i} style={s.feedCard}>
          <div>
            <div style={{ fontWeight: 500 }}>{h.patientName || h.patient_name || 'Patient'}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
              {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{h.finalScore || h.final_score}/100</span>
            <span style={badge(h.riskLevel || h.risk_level)}>{h.riskLevel || h.risk_level}</span>
            <button style={s.pdfBtn} onClick={() => generateAssessmentPDF(buildPDFData(h))}>📥 PDF</button>
          </div>
        </div>
      ))}
    </>
  );

  const renderUsers = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '14px' }}>User Management ({allUsers.length} users)</div>
      <div style={s.card}>
        <table style={s.table}>
          <thead><tr>
            <th style={s.th}>Name</th><th style={s.th}>Email</th>
            <th style={s.th}>Role</th><th style={s.th}>ID</th>
          </tr></thead>
          <tbody>
            {allUsers.length > 0 ? allUsers.map((u, i) => (
              <tr key={i}>
                <td style={{ ...s.td, fontWeight: 600 }}>{u.name}</td>
                <td style={{ ...s.td, color: 'var(--muted)' }}>{u.email}</td>
                <td style={s.td}>{roleBadge(u.role)}</td>
                <td style={{ ...s.td, fontFamily: 'var(--font-display)', fontSize: '0.78rem', color: 'var(--muted)' }}>{u.id}</td>
              </tr>
            )) : (
              <tr><td style={s.td} colSpan={4}>No registered users yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );

  const renderAssessments = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '14px' }}>All Assessments ({allHistory.length})</div>
      <div style={s.card}>
        <table style={s.table}>
          <thead><tr>
            <th style={s.th}>Patient</th><th style={s.th}>Date</th>
            <th style={s.th}>Score</th><th style={s.th}>Risk</th>
            <th style={s.th}>Memory</th><th style={s.th}>Reaction</th>
            <th style={s.th}>Action</th>
          </tr></thead>
          <tbody>
            {allHistory.length > 0 ? allHistory.map((h, i) => (
              <tr key={i}>
                <td style={{ ...s.td, fontWeight: 500 }}>{h.patientName || h.patient_name || 'Patient'}</td>
                <td style={{ ...s.td, color: 'var(--muted)', fontSize: '0.82rem' }}>
                  {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                </td>
                <td style={{ ...s.td, fontWeight: 700, color: getRiskColor(h.riskLevel || h.risk_level) }}>
                  {h.finalScore || h.final_score}
                </td>
                <td style={s.td}><span style={badge(h.riskLevel || h.risk_level)}>{h.riskLevel || h.risk_level}</span></td>
                <td style={s.td}>{h.memoryScore || h.memory_score || '—'}</td>
                <td style={s.td}>{h.reactionScore || h.reaction_score || '—'}</td>
                <td style={s.td}>
                  <button style={s.pdfBtn} onClick={() => generateAssessmentPDF(buildPDFData(h))}>📥 PDF</button>
                </td>
              </tr>
            )) : (
              <tr><td style={s.td} colSpan={7}>No assessments recorded</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );

  const renderSettings = () => (
    <>
      <div style={s.settingsSection}>
        <div style={s.settingsTitle}>System Information</div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Application</span><span style={s.settingsVal}>Cogniscan v2.0</span></div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Environment</span><span style={s.settingsVal}>Prototype / Hackathon</span></div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Backend</span><span style={s.settingsVal}>FastAPI + SQLite</span></div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Frontend</span><span style={s.settingsVal}>React + Vite</span></div>
        <div style={{ ...s.settingsRow, borderBottom: 'none' }}><span style={s.settingsLabel}>ML Models</span><span style={s.settingsVal}>librosa (speech) + DeepFace (facial)</span></div>
      </div>
      <div style={s.settingsSection}>
        <div style={s.settingsTitle}>Database</div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Total Users</span><span style={s.settingsVal}>{allUsers.length}</span></div>
        <div style={s.settingsRow}><span style={s.settingsLabel}>Total Assessments</span><span style={s.settingsVal}>{allHistory.length}</span></div>
        <div style={{ ...s.settingsRow, borderBottom: 'none' }}><span style={s.settingsLabel}>Storage Mode</span><span style={s.settingsVal}>Local (Backend offline fallback)</span></div>
      </div>
    </>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.headerTitle}>⚙️ Admin Dashboard</div>
        <div style={s.headerSub}>System administration — {user?.name || 'Admin'}</div>
      </div>

      <div style={s.tabs}>
        <button style={s.tab(subPage === 'overview')} onClick={() => setSubPage('overview')}>Overview</button>
        <button style={s.tab(subPage === 'users')} onClick={() => setSubPage('users')}>Users</button>
        <button style={s.tab(subPage === 'assessments')} onClick={() => setSubPage('assessments')}>Assessments</button>
        <button style={s.tab(subPage === 'settings')} onClick={() => setSubPage('settings')}>Settings</button>
      </div>

      {subPage === 'overview' && renderOverview()}
      {subPage === 'users' && renderUsers()}
      {subPage === 'assessments' && renderAssessments()}
      {subPage === 'settings' && renderSettings()}
    </div>
  );
}
