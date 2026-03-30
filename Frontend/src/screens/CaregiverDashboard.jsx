import { useState, useEffect } from 'react';
import { useAssessment } from '../context/AssessmentContext';
import { useLocation } from 'react-router-dom';
import { generateAssessmentPDF, buildPDFData } from '../services/pdfGenerator';

function getSubPageFromPath(pathname) {
  if (pathname.includes('/alerts')) return 'alerts';
  if (pathname.includes('/reports')) return 'reports';
  if (pathname.includes('/patients')) return 'patients';
  return 'overview';
}

export default function CaregiverDashboard() {
  const { user, getRiskColor, getAllUsersSync, getAllAssessmentHistorySync } = useAssessment();
  const location = useLocation();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [subPage, setSubPage] = useState(getSubPageFromPath(location.pathname));

  // Sync subPage when sidebar navigates to a new URL
  useEffect(() => {
    setSubPage(getSubPageFromPath(location.pathname));
  }, [location.pathname]);

  // Pull real data from localStorage via context
  const allUsers = getAllUsersSync();
  const allHistory = getAllAssessmentHistorySync();

  // Build patient list from real registered users + their assessment history
  const buildPatients = () => {
    const patientMap = {};

    // Add patients from registered users
    allUsers.filter(u => u.role === 'Patient').forEach(u => {
      patientMap[u.name || u.email] = {
        id: u.id,
        name: u.name || u.email,
        age: u.age || '--',
        gender: u.gender || '--',
        phone: u.phone || '--',
        email: u.email,
        lastScore: 0,
        riskLevel: '--',
        assessments: 0,
        lastDate: null,
        history: [],
      };
    });

    // Add patients from assessment history (covers cases where user registered + took tests)
    allHistory.forEach(h => {
      const name = h.patientName || h.patient_name || 'Unknown';
      if (!patientMap[name]) {
        patientMap[name] = {
          id: h.userId || name,
          name,
          age: '--',
          gender: '--',
          phone: '--',
          email: '--',
          lastScore: 0,
          riskLevel: '--',
          assessments: 0,
          lastDate: null,
          history: [],
        };
      }
      const p = patientMap[name];
      p.assessments++;
      p.history.push(h);
      const hDate = h.date || h.created_at;
      if (!p.lastDate || new Date(hDate) > new Date(p.lastDate)) {
        p.lastScore = h.finalScore || h.final_score || 0;
        p.riskLevel = h.riskLevel || h.risk_level || 'Low';
        p.lastDate = hDate;
      }
    });

    return Object.values(patientMap);
  };

  const allPatients = buildPatients();

  // Build alerts from real high/medium risk assessments
  const buildAlerts = () => {
    return allHistory
      .filter(h => {
        const risk = h.riskLevel || h.risk_level;
        return risk === 'High' || risk === 'Medium';
      })
      .slice(0, 10)
      .map((h, i) => {
        const risk = h.riskLevel || h.risk_level;
        const score = h.finalScore || h.final_score || 0;
        return {
          id: i + 1,
          patient: h.patientName || h.patient_name || 'Patient',
          score,
          riskLevel: risk,
          date: h.date || h.created_at || new Date().toISOString(),
          read: i > 0, // first alert unread
          message: `Scored ${score}/100 — ${risk === 'High' ? 'significant cognitive decline indicators detected' : 'mild cognitive impairment indicators'}`,
          rawHistory: h, // store for PDF generation
        };
      });
  };

  const allAlerts = buildAlerts();
  const unreadAlerts = allAlerts.filter(a => !a.read).length;

  const badge = (level) => ({
    padding: '3px 10px', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600,
    background: level === 'Low' ? 'var(--success-bg)' : level === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
    color: getRiskColor(level), display: 'inline-block',
  });

  const s = {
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
      position: 'relative',
    }),
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' },
    stat: { background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '18px', textAlign: 'center' },
    statVal: { fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    statLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' },
    card: { background: 'var(--card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '16px' },
    cardHeader: { padding: '16px 20px', borderBottom: '1px solid var(--border-light)', fontWeight: 600 },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--border-light)' },
    td: { padding: '12px 16px', borderBottom: '1px solid var(--border-light)', fontSize: '0.88rem' },
    alertCard: (read) => ({
      display: 'flex', gap: '14px', padding: '16px 20px', background: read ? 'var(--card)' : 'var(--warning-bg)',
      border: `1px solid ${read ? 'var(--border-light)' : 'var(--warning)'}33`,
      borderRadius: 'var(--radius-md)', marginBottom: '10px',
    }),
    alertDot: (level) => ({
      width: '10px', height: '10px', borderRadius: '50%', background: getRiskColor(level),
      marginTop: '5px', flexShrink: 0, animation: 'pulse 1.5s infinite',
    }),
    alertContent: { flex: 1 },
    alertPatient: { fontWeight: 600, marginBottom: '4px' },
    alertMsg: { color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' },
    alertDate: { color: 'var(--muted)', fontSize: '0.78rem' },
    patientDetail: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px',
    },
    detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    detailName: { fontSize: '1.3rem', fontWeight: 700 },
    detailGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' },
    detailItem: { padding: '12px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)' },
    detailLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '2px' },
    detailVal: { fontWeight: 600, fontSize: '0.9rem' },
    backBtn: { background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, padding: 0, marginBottom: '16px', fontFamily: 'var(--font-body)' },
    empty: { textAlign: 'center', padding: '48px', color: 'var(--muted)', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' },
    pdfBtn: {
      padding: '6px 14px', background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
      fontSize: '0.78rem', fontWeight: 600, fontFamily: 'var(--font-body)',
      transition: 'opacity 0.2s ease', whiteSpace: 'nowrap',
    },
  };

  const renderOverview = () => (
    <>
      <div style={s.statsGrid} className="stagger-scale">
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--accent)' }}>{allPatients.length}</div>
          <div style={s.statLabel}>Linked Patients</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--danger)' }}>{allPatients.filter(p => p.riskLevel === 'High').length}</div>
          <div style={s.statLabel}>High Risk</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--warning)' }}>{unreadAlerts}</div>
          <div style={s.statLabel}>Unread Alerts</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{allPatients.reduce((a, p) => a + p.assessments, 0)}</div>
          <div style={s.statLabel}>Total Assessments</div>
        </div>
      </div>

      {unreadAlerts > 0 && (
        <div style={{ padding: '14px 18px', background: 'var(--danger-bg)', borderRadius: 'var(--radius-md)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.2rem' }}>🚨</span>
          <span style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.9rem' }}>
            {unreadAlerts} unread alert{unreadAlerts > 1 ? 's' : ''} — action required
          </span>
        </div>
      )}

      <div style={s.card}>
        <div style={s.cardHeader}>Patient Overview</div>
        {allPatients.length > 0 ? (
          <table style={s.table}>
            <thead><tr>
              <th style={s.th}>Patient</th><th style={s.th}>Age</th><th style={s.th}>Last Score</th>
              <th style={s.th}>Risk</th><th style={s.th}>Assessments</th><th style={s.th}>Last Test</th>
            </tr></thead>
            <tbody>
              {allPatients.map((p, i) => (
                <tr key={i} style={{ cursor: 'pointer' }} onClick={() => { setSelectedPatient(p); setSubPage('detail'); }}>
                  <td style={s.td}><strong>{p.name}</strong></td>
                  <td style={s.td}>{p.age}</td>
                  <td style={{ ...s.td, fontWeight: 700, color: p.riskLevel !== '--' ? getRiskColor(p.riskLevel) : 'var(--muted)' }}>{p.lastScore || '—'}</td>
                  <td style={s.td}>{p.riskLevel !== '--' ? <span style={badge(p.riskLevel)}>{p.riskLevel}</span> : '—'}</td>
                  <td style={s.td}>{p.assessments}</td>
                  <td style={s.td}>{p.lastDate ? new Date(p.lastDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👥</div>
            No patients registered yet. Patients will appear here after they register and take assessments.
          </div>
        )}
      </div>
    </>
  );

  const renderAlerts = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '16px' }}>🔔 Alert History</div>
      {allAlerts.length > 0 ? allAlerts.map(a => (
        <div key={a.id} style={s.alertCard(a.read)}>
          <div style={s.alertDot(a.riskLevel)} />
          <div style={s.alertContent}>
            <div style={s.alertPatient}>{a.patient} — <span style={badge(a.riskLevel)}>{a.riskLevel} Risk</span></div>
            <div style={s.alertMsg}>{a.message}</div>
            <div style={{...s.alertDate, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              <button 
                onClick={() => generateAssessmentPDF(buildPDFData(a.rawHistory))} 
                style={{ padding: '4px 12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-body)' }}
              >
                📥 Download PDF
              </button>
            </div>
          </div>
        </div>
      )) : (
        <div style={s.empty}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔔</div>
          No alerts yet. Alerts are generated when patients score at Medium or High risk levels.
        </div>
      )}
    </>
  );

  const renderPatientDetail = () => {
    if (!selectedPatient) return null;
    const p = selectedPatient;
    const scores = p.history.map(h => h.finalScore || h.final_score || 0);
    return (
      <>
        <button style={s.backBtn} onClick={() => setSubPage('overview')}>← Back to overview</button>
        <div style={s.patientDetail}>
          <div style={s.detailHeader}>
            <div style={s.detailName}>{p.name}</div>
            {p.riskLevel !== '--' && <span style={badge(p.riskLevel)}>{p.riskLevel} Risk</span>}
          </div>
          <div style={s.detailGrid} className="stagger">
            <div style={s.detailItem}><div style={s.detailLabel}>Age</div><div style={s.detailVal}>{p.age}</div></div>
            <div style={s.detailItem}><div style={s.detailLabel}>Gender</div><div style={s.detailVal}>{p.gender}</div></div>
            <div style={s.detailItem}><div style={s.detailLabel}>Contact</div><div style={s.detailVal}>{p.phone !== '--' ? p.phone : p.email}</div></div>
            <div style={s.detailItem}><div style={s.detailLabel}>Last Score</div><div style={{ ...s.detailVal, color: p.riskLevel !== '--' ? getRiskColor(p.riskLevel) : 'var(--muted)' }}>{p.lastScore ? `${p.lastScore}/100` : '—'}</div></div>
            <div style={s.detailItem}><div style={s.detailLabel}>Total Tests</div><div style={s.detailVal}>{p.assessments}</div></div>
            <div style={s.detailItem}><div style={s.detailLabel}>Last Test</div><div style={s.detailVal}>{p.lastDate ? new Date(p.lastDate).toLocaleDateString() : '—'}</div></div>
          </div>

          {scores.length > 0 && (
            <>
              <div style={{ fontWeight: 600, marginBottom: '10px', fontSize: '0.95rem' }}>Assessment Timeline</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {scores.slice(0, 8).map((score, i) => (
                  <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ height: '80px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '4px' }}>
                      <div style={{
                        width: '100%', maxWidth: '40px', height: `${score * 0.8}px`,
                        background: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)',
                        borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0', opacity: 0.7 + (i * 0.05),
                      }} />
                    </div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{score}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>#{i + 1}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Download reports for this patient */}
        {p.history.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <div style={{ fontWeight: 600, marginBottom: '10px', fontSize: '0.95rem' }}>📄 Assessment Reports</div>
            {p.history.map((h, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px', background: 'var(--card)', border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)', marginBottom: '8px',
              }}>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                    {h.date ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Assessment'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    Score: <strong style={{ color: getRiskColor(h.riskLevel || h.risk_level) }}>{h.finalScore || h.final_score}</strong> • {h.riskLevel || h.risk_level} Risk
                  </div>
                </div>
                <button style={s.pdfBtn} onClick={() => generateAssessmentPDF(buildPDFData({ ...h, patientName: h.patientName || h.patient_name || p.name }))}>📥 PDF</button>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderReports = () => (
    <>
      <div style={{ fontWeight: 600, marginBottom: '16px' }}>📄 Patient Reports</div>
      {allPatients.filter(p => p.assessments > 0).length > 0 ? (
        allPatients.filter(p => p.assessments > 0).map((p, i) => {
          const lastAssessment = p.history[0];
          return (
            <div key={i} style={{
              background: 'var(--card)', border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '12px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{p.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Last score: <strong style={{ color: getRiskColor(p.riskLevel) }}>{p.lastScore}/100</strong> • {p.assessments} test{p.assessments > 1 ? 's' : ''} • <span style={badge(p.riskLevel)}>{p.riskLevel}</span>
                </div>
              </div>
              <button style={s.pdfBtn} onClick={() => {
                if (lastAssessment) {
                  generateAssessmentPDF(buildPDFData({ ...lastAssessment, patientName: p.name }));
                }
              }}>
                📥 Download PDF
              </button>
            </div>
          );
        })
      ) : (
        <div style={s.empty}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📄</div>
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>No Reports Yet</div>
          <div style={{ fontSize: '0.9rem' }}>Reports will appear here after patients complete assessments.</div>
        </div>
      )}
    </>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.headerTitle}>👥 Caregiver Dashboard</div>
        <div style={s.headerSub}>Welcome, {user?.name || 'Caregiver'} — monitoring {allPatients.length} patient{allPatients.length !== 1 ? 's' : ''}</div>
      </div>

      <div style={s.tabs}>
        <button style={s.tab(subPage === 'overview')} onClick={() => setSubPage('overview')}>Overview</button>
        <button style={s.tab(subPage === 'patients' || subPage === 'detail')} onClick={() => setSubPage('patients')}>Patients</button>
        <button style={s.tab(subPage === 'alerts')} onClick={() => setSubPage('alerts')}>
          Alerts {unreadAlerts > 0 && <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: '100px', padding: '1px 6px', fontSize: '0.7rem', marginLeft: '4px' }}>{unreadAlerts}</span>}
        </button>
        <button style={s.tab(subPage === 'reports')} onClick={() => setSubPage('reports')}>Reports</button>
      </div>

      {(subPage === 'overview' || subPage === 'patients') && renderOverview()}
      {subPage === 'detail' && renderPatientDetail()}
      {subPage === 'alerts' && renderAlerts()}
      {subPage === 'reports' && renderReports()}
    </div>
  );
}
