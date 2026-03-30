import { useState, useEffect } from 'react';
import { useAssessment } from '../context/AssessmentContext';
import { useLocation } from 'react-router-dom';
import { generateAssessmentPDF, buildPDFData } from '../services/pdfGenerator';

function getSubPageFromPath(pathname) {
  if (pathname.includes('/analytics')) return 'analytics';
  if (pathname.includes('/patients')) return 'patients';
  if (pathname.includes('/reports')) return 'reports';
  return 'overview';
}

export default function DoctorDashboard() {
  const { user, getAllAssessmentHistorySync, getRiskColor } = useAssessment();
  const location = useLocation();
  const allHistory = getAllAssessmentHistorySync();

  const [subPage, setSubPage] = useState(getSubPageFromPath(location.pathname));
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  // Sync subPage when sidebar navigates to a new URL
  useEffect(() => {
    setSubPage(getSubPageFromPath(location.pathname));
  }, [location.pathname]);

  const totalAssessments = allHistory.length;
  const highRisk = allHistory.filter(h => (h.riskLevel || h.risk_level) === 'High');
  const mediumRisk = allHistory.filter(h => (h.riskLevel || h.risk_level) === 'Medium');
  const avgScore = totalAssessments > 0
    ? Math.round(allHistory.reduce((sum, h) => sum + (h.finalScore || h.final_score || 0), 0) / totalAssessments)
    : 0;

  // Unique patients derived from assessments
  const patients = {};
  allHistory.forEach(h => {
    const name = h.patientName || h.patient_name || 'Unknown';
    if (!patients[name]) {
      patients[name] = { name, assessments: 0, lastScore: 0, riskLevel: 'Low', lastDate: '' };
    }
    patients[name].assessments++;
    if (!patients[name].lastDate || new Date(h.date) > new Date(patients[name].lastDate)) {
      patients[name].lastScore = h.finalScore || h.final_score || 0;
      patients[name].riskLevel = h.riskLevel || h.risk_level || 'Low';
      patients[name].lastDate = h.date || h.created_at;
    }
  });
  const patientList = Object.values(patients);

  const badge = (level) => ({
    padding: '3px 10px', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600,
    background: level === 'Low' ? 'var(--success-bg)' : level === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
    color: getRiskColor(level), display: 'inline-block',
  });

  const status = (s) => s >= 80 ? '✅' : s >= 50 ? '⚠️' : '🔴';

  const st = {
    page: { maxWidth: '950px', margin: '0 auto', padding: '32px 24px', animation: 'fadeInUp 0.5s ease-out' },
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
    cardHeader: { padding: '16px 20px', borderBottom: '1px solid var(--border-light)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--border-light)' },
    td: { padding: '12px 16px', borderBottom: '1px solid var(--border-light)', fontSize: '0.88rem' },
    reportCard: {
      background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)',
      padding: '24px', marginBottom: '14px',
    },
    reportHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
    scoresRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' },
    scoreChip: { padding: '8px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '0.82rem' },
    scoreLabel: { fontSize: '0.68rem', color: 'var(--muted)', marginBottom: '2px' },
    scoreVal: { fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.95rem' },
    recBox: { padding: '12px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--surface)', fontSize: '0.85rem', color: 'var(--text-secondary)' },
    empty: { textAlign: 'center', padding: '48px', color: 'var(--muted)', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' },
    analyticsBar: { display: 'flex', gap: '8px', marginBottom: '16px' },
    barItem: { flex: 1, textAlign: 'center' },
    barFill: (h, color) => ({
      height: `${Math.max(h, 5)}px`, background: color, borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
      transition: 'height 0.5s ease', marginBottom: '4px', minHeight: '5px',
    }),
    pdfBtn: {
      padding: '6px 14px', background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
      fontSize: '0.78rem', fontWeight: 600, fontFamily: 'var(--font-body)',
      transition: 'opacity 0.2s ease', whiteSpace: 'nowrap',
    },
  };

  const recommendation = (level) => {
    switch (level) {
      case 'Low': return 'Continue monthly check-ins. No immediate concern.';
      case 'Medium': return 'Recommend neurological consultation within 2 weeks. Monitor closely.';
      case 'High': return 'URGENT: Immediate neurological evaluation recommended. Consider MRI/CT.';
      default: return '';
    }
  };

  const generatePatientReport = (h) => {
    generateAssessmentPDF(buildPDFData(h));
  };

  const renderOverview = () => (
    <>
      <div style={st.statsGrid} className="stagger-scale">
        <div style={st.stat}>
          <div style={{ ...st.statVal, color: 'var(--accent)' }}>{totalAssessments}</div>
          <div style={st.statLabel}>Total Assessments</div>
        </div>
        <div style={st.stat}>
          <div style={{ ...st.statVal, color: 'var(--danger)' }}>{highRisk.length}</div>
          <div style={st.statLabel}>High Risk</div>
        </div>
        <div style={st.stat}>
          <div style={{ ...st.statVal, color: 'var(--warning)' }}>{mediumRisk.length}</div>
          <div style={st.statLabel}>Medium Risk</div>
        </div>
        <div style={st.stat}>
          <div style={st.statVal}>{avgScore}</div>
          <div style={st.statLabel}>Average Score</div>
        </div>
      </div>

      {highRisk.length > 0 && (
        <div style={{ padding: '14px 18px', background: 'var(--danger-bg)', borderRadius: 'var(--radius-md)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.2rem' }}>🚨</span>
          <span style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.9rem' }}>
            {highRisk.length} high-risk assessment{highRisk.length > 1 ? 's' : ''} require attention
          </span>
        </div>
      )}

      <div style={{ fontWeight: 600, marginBottom: '14px' }}>Recent Assessments</div>
      {allHistory.length > 0 ? allHistory.slice(0, 8).map((h, i) => (
        <div key={i} style={st.reportCard}>
          <div style={st.reportHeader}>
            <div>
              <div style={{ fontWeight: 600 }}>{h.patientName || h.patient_name || 'Patient'}</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 700, color: getRiskColor(h.riskLevel || h.risk_level) }}>
                {h.finalScore || h.final_score}/100
              </span>
              <span style={badge(h.riskLevel || h.risk_level)}>{h.riskLevel || h.risk_level} Risk</span>
              <button style={st.pdfBtn} onClick={(e) => { e.stopPropagation(); generatePatientReport(h); }}>📥 PDF</button>
            </div>
          </div>
          <div style={st.scoresRow}>
            <div style={st.scoreChip}><div style={st.scoreLabel}>🧠 Memory</div><div style={st.scoreVal}>{h.memoryScore || h.memory_score || '—'}</div></div>
            <div style={st.scoreChip}><div style={st.scoreLabel}>⚡ Reaction</div><div style={st.scoreVal}>{h.reactionScore || h.reaction_score || '—'}</div></div>
            <div style={st.scoreChip}><div style={st.scoreLabel}>🔢 Pattern</div><div style={st.scoreVal}>{h.patternScore || h.pattern_score || '—'}</div></div>
            <div style={st.scoreChip}><div style={st.scoreLabel}>🎙 Speech</div><div style={st.scoreVal}>{h.speechSkipped ? '—' : (h.speechScore || h.speech_score || '—')}</div></div>
          </div>
          <div style={st.recBox}><strong>Recommendation:</strong> {recommendation(h.riskLevel || h.risk_level)}</div>
        </div>
      )) : (
        <div style={st.empty}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📄</div>
          No patient assessments yet.
        </div>
      )}
    </>
  );

  const renderPatients = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '14px' }}>Patient Registry ({patientList.length})</div>
      {patientList.length > 0 ? (
        <div style={st.card}>
          <table style={st.table}>
            <thead><tr>
              <th style={st.th}>Patient</th><th style={st.th}>Assessments</th>
              <th style={st.th}>Last Score</th><th style={st.th}>Risk</th><th style={st.th}>Last Test</th>
            </tr></thead>
            <tbody>
              {patientList.map((p, i) => (
                <tr key={i}>
                  <td style={{ ...st.td, fontWeight: 600 }}>{p.name}</td>
                  <td style={st.td}>{p.assessments}</td>
                  <td style={{ ...st.td, fontWeight: 700, color: getRiskColor(p.riskLevel) }}>{p.lastScore}</td>
                  <td style={st.td}><span style={badge(p.riskLevel)}>{p.riskLevel}</span></td>
                  <td style={{ ...st.td, color: 'var(--muted)' }}>
                    {p.lastDate ? new Date(p.lastDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={st.empty}><div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👥</div>No patients registered yet.</div>
      )}
    </>
  );

  const renderAnalytics = () => {
    const last10 = allHistory.slice(0, 10).reverse();
    return (
      <>
        <div style={{ fontWeight: 600, marginBottom: '14px' }}>Score Trends (Last 10 Assessments)</div>
        <div style={{ ...st.card, padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '160px', marginBottom: '16px' }}>
            {last10.length > 0 ? last10.map((h, i) => {
              const score = h.finalScore || h.final_score || 0;
              const risk = h.riskLevel || h.risk_level || 'Low';
              const color = risk === 'Low' ? 'var(--success)' : risk === 'Medium' ? 'var(--warning)' : 'var(--danger)';
              return (
                <div key={i} style={{ textAlign: 'center', flex: 1 }}>
                  <div style={st.barFill(score * 1.4, color)} />
                  <div style={{ fontSize: '0.72rem', fontWeight: 600 }}>{score}</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>
                    {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''}
                  </div>
                </div>
              );
            }) : (
              <div style={{ textAlign: 'center', color: 'var(--muted)', width: '100%' }}>No data yet</div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginTop: '20px' }}>
          <div style={{ ...st.card, padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Low Risk %</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
              {totalAssessments > 0 ? Math.round(allHistory.filter(h => (h.riskLevel || h.risk_level) === 'Low').length / totalAssessments * 100) : 0}%
            </div>
          </div>
          <div style={{ ...st.card, padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>Medium Risk %</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning)' }}>
              {totalAssessments > 0 ? Math.round(mediumRisk.length / totalAssessments * 100) : 0}%
            </div>
          </div>
          <div style={{ ...st.card, padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>High Risk %</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--danger)' }}>
              {totalAssessments > 0 ? Math.round(highRisk.length / totalAssessments * 100) : 0}%
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderReports = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '16px' }}>📄 Downloadable Reports</div>
      {allHistory.length > 0 ? allHistory.slice(0, 10).map((h, i) => {
        const risk = h.riskLevel || h.risk_level || 'Low';
        const score = h.finalScore || h.final_score || 0;
        return (
          <div key={i} style={{
            background: 'var(--card)', border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)', padding: '18px 22px', marginBottom: '10px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: '3px' }}>{h.patientName || h.patient_name || 'Patient'}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''} • Score: <strong style={{ color: getRiskColor(risk) }}>{score}</strong> • <span style={badge(risk)}>{risk}</span>
              </div>
            </div>
            <button style={st.pdfBtn} onClick={() => generatePatientReport(h)}>
              📥 Download PDF
            </button>
          </div>
        );
      }) : (
        <div style={st.empty}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📄</div>
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>No Reports Yet</div>
          <div style={{ fontSize: '0.9rem' }}>Reports are generated from patient assessments.</div>
        </div>
      )}
    </>
  );

  return (
    <div style={st.page}>
      <div style={st.header}>
        <div style={st.headerTitle}>🩺 Doctor Dashboard</div>
        <div style={st.headerSub}>Welcome, Dr. {user?.name?.split(' ').pop() || 'Doctor'} — {totalAssessments} assessments on record</div>
      </div>

      <div style={st.tabs}>
        <button style={st.tab(subPage === 'overview')} onClick={() => setSubPage('overview')}>Overview</button>
        <button style={st.tab(subPage === 'patients')} onClick={() => setSubPage('patients')}>Patients</button>
        <button style={st.tab(subPage === 'analytics')} onClick={() => setSubPage('analytics')}>Analytics</button>
        <button style={st.tab(subPage === 'reports')} onClick={() => setSubPage('reports')}>Reports</button>
      </div>

      {subPage === 'overview' && renderOverview()}
      {subPage === 'patients' && renderPatients()}
      {subPage === 'analytics' && renderAnalytics()}
      {subPage === 'reports' && renderReports()}
    </div>
  );
}
