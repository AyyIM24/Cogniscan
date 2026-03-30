import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import Tilt3D from '../components/Tilt3D';
import { generateAssessmentPDF, buildPDFData } from '../services/pdfGenerator';

export default function PatientDashboard() {
  const { user, getAssessmentHistorySync, getRiskColor } = useAssessment();
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(null);
  const history = getAssessmentHistorySync();
  const last = history[0];

  const avgScore = history.length > 0
    ? Math.round(history.reduce((a, h) => a + (h.finalScore || h.final_score || 0), 0) / history.length)
    : null;

  const trend = history.length >= 2
    ? (history[0].finalScore || history[0].final_score) - (history[1].finalScore || history[1].final_score)
    : 0;

  const s = {
    page: { maxWidth: '900px', margin: '0 auto', padding: '32px 24px', animation: 'fadeInUp 0.5s ease-out' },
    greeting: { marginBottom: '28px' },
    greetTitle: { fontSize: '1.6rem', fontWeight: 700, marginBottom: '6px' },
    greetSub: { color: 'var(--muted)', fontSize: '0.9rem' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '28px' },
    statCard: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '20px', textAlign: 'center',
    },
    statIcon: { fontSize: '1.5rem', marginBottom: '8px' },
    statVal: { fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    statLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' },
    section: { marginBottom: '28px' },
    sectionTitle: { fontWeight: 600, fontSize: '1.05rem', marginBottom: '14px' },
    ctaCard: {
      background: 'var(--accent-gradient)', color: '#fff', padding: '36px 28px',
      borderRadius: 'var(--radius-xl)', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', marginBottom: '28px', boxShadow: 'var(--shadow-md)',
      cursor: 'pointer', transition: 'transform 0.2s ease',
    },
    ctaText: { flex: 1 },
    ctaTitle: { fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px' },
    ctaDesc: { fontSize: '0.9rem', opacity: 0.9 },
    ctaArrow: { fontSize: '2rem', opacity: 0.8 },
    lastCard: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '24px',
    },
    lastHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    lastScore: { fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    lastDate: { color: 'var(--muted)', fontSize: '0.85rem' },
    scoresRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' },
    scoreItem: { textAlign: 'center', padding: '10px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)' },
    scoreItemLabel: { fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '3px' },
    scoreItemVal: { fontSize: '1rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    historyList: { display: 'flex', flexDirection: 'column', gap: '10px' },
    historyCard: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 18px', background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)',
    },
    empty: {
      textAlign: 'center', padding: '48px', color: 'var(--muted)', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    badge: (level) => ({
      padding: '4px 12px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600,
      background: level === 'Low' ? 'var(--success-bg)' : level === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
      color: getRiskColor(level),
    }),
    trendChip: {
      display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 8px',
      borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600,
      background: trend > 0 ? 'var(--success-bg)' : trend < 0 ? 'var(--danger-bg)' : 'var(--surface)',
      color: trend > 0 ? 'var(--success)' : trend < 0 ? 'var(--danger)' : 'var(--muted)',
    },
  };

  const time = new Date().getHours();
  const greeting = time < 12 ? 'Good Morning' : time < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div style={s.page}>
      <div style={s.greeting}>
        <div style={s.greetTitle}>{greeting}, {user?.name?.split(' ')[0] || 'Patient'} 👋</div>
        <div style={s.greetSub}>Track your cognitive health and take assessments</div>
      </div>

      <div style={s.statsGrid} className="stagger-scale">
        <Tilt3D intensity={12}><div style={s.statCard}>
          <div style={s.statIcon}>📋</div>
          <div style={s.statVal}>{history.length}</div>
          <div style={s.statLabel}>Total Assessments</div>
        </div></Tilt3D>
        <Tilt3D intensity={12}><div style={s.statCard}>
          <div style={s.statIcon}>📊</div>
          <div style={s.statVal}>{avgScore !== null ? avgScore : '—'}</div>
          <div style={s.statLabel}>Average Score</div>
        </div></Tilt3D>
        <Tilt3D intensity={12}><div style={s.statCard}>
          <div style={s.statIcon}>📈</div>
          <div style={{ ...s.statVal, color: trend > 0 ? 'var(--success)' : trend < 0 ? 'var(--danger)' : 'var(--muted)' }}>
            {trend > 0 ? `+${trend}` : trend < 0 ? trend : '—'}
          </div>
          <div style={s.statLabel}>Score Trend</div>
        </div></Tilt3D>
        <Tilt3D intensity={12}><div style={s.statCard}>
          <div style={s.statIcon}>🏆</div>
          <div style={s.statVal}>
            {history.length > 0 ? Math.max(...history.map(h => h.finalScore || h.final_score || 0)) : '—'}
          </div>
          <div style={s.statLabel}>Best Score</div>
        </div></Tilt3D>
      </div>

      <div style={s.ctaCard} className="animate-fade-in-up" onClick={() => navigate('/instructions')} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
        <div style={s.ctaText}>
          <div style={s.ctaTitle}>🧠 Start New Assessment</div>
          <div style={s.ctaDesc}>7 tasks • ~9 minutes • AI-powered scoring</div>
        </div>
        <div style={s.ctaArrow}>→</div>
      </div>

      {last && (
        <div style={s.section}>
          <div style={s.sectionTitle}>Last Assessment</div>
          <div style={s.lastCard}>
            <div style={s.lastHeader}>
              <div>
                <div style={{ ...s.lastScore, color: getRiskColor(last.riskLevel || last.risk_level) }}>
                  {last.finalScore || last.final_score}/100
                </div>
                <div style={s.lastDate}>
                  {new Date(last.date || last.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={s.badge(last.riskLevel || last.risk_level)}>{(last.riskLevel || last.risk_level)} Risk</span>
                {history.length >= 2 && <span style={s.trendChip}>{trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}</span>}
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setDownloading('last');
                    generateAssessmentPDF(buildPDFData(last)); 
                    setTimeout(() => setDownloading(null), 1500);
                  }} 
                  style={{ 
                    padding: '6px 14px', background: 'var(--accent)', color: '#fff', 
                    border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', 
                    fontSize: '0.78rem', fontWeight: 600, fontFamily: 'var(--font-body)',
                    opacity: downloading === 'last' ? 0.6 : 1
                  }}
                  disabled={downloading === 'last'}
                >
                  {downloading === 'last' ? '⏳...' : '📥 PDF'}
                </button>
              </div>
            </div>
            <div style={s.scoresRow} className="stagger-scale">
              {[
                { l: '🧠 Memory', v: last.memoryScore || last.memory_score },
                { l: '⚡ Reaction', v: last.reactionScore || last.reaction_score },
                { l: '🔢 Pattern', v: last.patternScore || last.pattern_score },
                { l: '🎙 Speech', v: last.speechSkipped || last.speech_skipped ? '—' : (last.speechScore || last.speech_score) },
              ].map((s2, i) => (
                <div key={i} style={s.scoreItem}>
                  <div style={s.scoreItemLabel}>{s2.l}</div>
                  <div style={s.scoreItemVal}>{s2.v || '—'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={s.section}>
        <div style={s.sectionTitle}>Recent History</div>
        {history.length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</div>
            No assessments yet. Take your first assessment to start tracking your cognitive health.
          </div>
        ) : (
          <div style={s.historyList} className="stagger">
            {history.slice(0, 5).map((h, i) => (
              <div key={i} style={s.historyCard}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                    {new Date(h.date || h.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{h.finalScore || h.final_score}</span>
                  <span style={s.badge(h.riskLevel || h.risk_level)}>{h.riskLevel || h.risk_level}</span>
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setDownloading(i);
                      generateAssessmentPDF(buildPDFData(h)); 
                      setTimeout(() => setDownloading(null), 1500);
                    }} 
                    style={{ 
                      padding: '5px 12px', background: 'var(--accent)', color: '#fff', 
                      border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', 
                      fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-body)',
                      opacity: downloading === i ? 0.6 : 1
                    }}
                    disabled={downloading === i}
                  >
                    {downloading === i ? '⏳...' : '📥 PDF'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
