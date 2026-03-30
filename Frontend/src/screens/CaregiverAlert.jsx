import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { generateAssessmentPDF } from '../services/pdfGenerator';

export default function CaregiverAlert() {
  const {
    user, finalScore, riskLevel, cognitiveScore,
    memoryScore, reactionScore, patternScore, trailScore, clockScore,
    speechScore, facialScore, speechSkipped, facialSkipped,
    getRiskColor,
  } = useAssessment();
  const navigate = useNavigate();
  const riskColor = getRiskColor(riskLevel);
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const [downloading, setDownloading] = useState(false);

  const recommendation = () => {
    switch (riskLevel) {
      case 'Low': return 'Cognitive function appears normal. Continue monthly check-ins.';
      case 'Medium': return 'Mild cognitive impairment indicators. Consult a doctor within 2 weeks.';
      case 'High': return 'Significant decline detected. Immediate medical consultation recommended.';
      default: return '';
    }
  };

  const status = (s) => s >= 80 ? '✅' : s >= 50 ? '⚠️' : '🔴';

  const handleDownloadPDF = () => {
    setDownloading(true);
    try {
      generateAssessmentPDF({
        patientName: user?.name || 'Patient',
        date: today,
        finalScore: finalScore || 0,
        riskLevel: riskLevel || 'Low',
        cognitiveScore: cognitiveScore || 0,
        memoryScore: memoryScore || 0,
        reactionScore: reactionScore || 0,
        patternScore: patternScore || 0,
        trailScore: trailScore || 0,
        clockScore: clockScore || 0,
        speechScore: speechScore || 0,
        facialScore: facialScore || 0,
        speechSkipped: speechSkipped || false,
        facialSkipped: facialSkipped || false,
      });
    } catch (e) {
      console.error('PDF download error:', e);
    }
    setTimeout(() => setDownloading(false), 1800);
  };

  const pdfBtnStyle = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '10px 20px', background: 'var(--accent)', color: '#fff',
    border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
    fontSize: '0.85rem', fontWeight: 600, fontFamily: 'var(--font-body)',
    transition: 'opacity 0.2s ease, transform 0.2s ease', whiteSpace: 'nowrap',
  };

  const st = {
    page: { maxWidth: '680px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '28px' },
    title: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' },
    subtitle: { color: 'var(--muted)', fontSize: '0.9rem' },
    alertCard: {
      background: 'var(--card)', borderRadius: 'var(--radius-xl)',
      border: `2px solid ${riskColor}`, padding: '28px', marginBottom: '20px', boxShadow: 'var(--shadow-md)',
    },
    alertHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' },
    pulseDot: { width: '12px', height: '12px', borderRadius: '50%', background: riskColor, animation: 'pulse 1.5s infinite' },
    alertTitle: { fontSize: '1.1rem', fontWeight: 700, color: riskColor },
    alertMsg: { color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '10px', fontSize: '0.9rem' },
    alertScore: { fontSize: '1.4rem', fontWeight: 700, color: riskColor },
    smsLabel: { fontWeight: 600, fontSize: '0.9rem', marginBottom: '10px' },
    smsCard: {
      background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '20px',
      marginBottom: '20px', fontFamily: 'var(--font-display)', fontSize: '0.82rem', lineHeight: 1.7,
      border: '1px solid var(--border-light)',
    },
    reportCard: {
      background: 'var(--card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)',
      overflow: 'hidden', marginBottom: '20px', boxShadow: 'var(--shadow-sm)',
    },
    reportHeader: { background: 'var(--accent-gradient)', padding: '20px 24px', color: '#fff' },
    reportLogo: { fontFamily: 'var(--font-display)', fontSize: '0.85rem', letterSpacing: '2px', opacity: 0.9, marginBottom: '2px' },
    reportTitle: { fontSize: '1rem', fontWeight: 700 },
    reportBody: { padding: '24px' },
    reportLabel: { fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' },
    reportGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '16px' },
    reportItem: { fontSize: '0.85rem' },
    reportKey: { color: 'var(--muted)', fontSize: '0.75rem' },
    reportVal: { fontWeight: 600 },
    table: { width: '100%', borderCollapse: 'collapse', marginBottom: '16px' },
    th: { textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid var(--border)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase' },
    td: { padding: '8px 10px', borderBottom: '1px solid var(--border-light)', fontSize: '0.85rem' },
    recBox: {
      padding: '14px 16px', borderRadius: 'var(--radius-md)',
      background: riskLevel === 'Low' ? 'var(--success-bg)' : riskLevel === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
      color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5,
    },
    disclaimer: { textAlign: 'center', fontSize: '0.72rem', color: 'var(--muted)', fontStyle: 'italic', padding: '10px 0', borderTop: '1px solid var(--border-light)', marginTop: '12px' },
    btnRow: { display: 'flex', gap: '12px' },
  };

  return (
    <div style={st.page}>
      <div style={st.header}>
        <div style={st.title}>🔔 Caregiver Alert Sent</div>
        <div style={st.subtitle}>Notification sent to linked caregiver</div>
      </div>

      <div style={st.alertCard}>
        <div style={st.alertHeader}>
          <div style={st.pulseDot} /><div style={st.alertTitle}>⚠ Cognitive Alert</div>
        </div>
        <div style={st.alertMsg}>{user?.name}'s assessment flagged <strong>{riskLevel?.toUpperCase()}</strong> risk on {today}.</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={st.alertScore}>Score: {finalScore}/100</div>
          <button
            style={{ ...pdfBtnStyle, opacity: downloading ? 0.6 : 1 }}
            disabled={downloading}
            onClick={handleDownloadPDF}
          >
            {downloading ? '⏳ Generating...' : '📥 Download PDF'}
          </button>
        </div>
      </div>

      <div style={st.smsLabel}>📱 Simulated SMS Preview</div>
      <div style={st.smsCard}>
        <div style={{ fontWeight: 700 }}>[Cogniscan Alert]</div>
        <div>Patient: {user?.name}</div>
        <div>Date: {today}</div>
        <div>Risk: <span style={{ color: riskColor, fontWeight: 700 }}>{riskLevel?.toUpperCase()}</span></div>
        <div>Score: <strong>{finalScore}/100</strong></div>
        <div style={{ marginTop: '8px' }}>{riskLevel === 'High' ? 'Immediate attention required.' : 'Review recommended.'}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={st.smsLabel}>📄 Doctor Report</div>
        <button
          style={{ ...pdfBtnStyle, padding: '7px 14px', fontSize: '0.78rem', opacity: downloading ? 0.6 : 1 }}
          disabled={downloading}
          onClick={handleDownloadPDF}
        >
          {downloading ? '⏳ ...' : '📥 Download Report PDF'}
        </button>
      </div>
      <div style={st.reportCard}>
        <div style={st.reportHeader}>
          <div style={st.reportLogo}>COGNISCAN</div>
          <div style={st.reportTitle}>Cognitive Assessment Report</div>
        </div>
        <div style={st.reportBody}>
          <div style={st.reportGrid}>
            <div style={st.reportItem}><div style={st.reportKey}>Patient</div><div style={st.reportVal}>{user?.name}</div></div>
            <div style={st.reportItem}><div style={st.reportKey}>Date</div><div style={st.reportVal}>{today}</div></div>
            <div style={st.reportItem}><div style={st.reportKey}>Score</div><div style={{ ...st.reportVal, color: riskColor }}>{finalScore}/100</div></div>
            <div style={st.reportItem}><div style={st.reportKey}>Risk</div><div style={{ ...st.reportVal, color: riskColor }}>{riskLevel}</div></div>
          </div>
          <div style={st.reportLabel}>Task Scores</div>
          <table style={st.table}>
            <thead><tr><th style={st.th}>Task</th><th style={st.th}>Score</th><th style={st.th}>Status</th></tr></thead>
            <tbody>
              <tr><td style={st.td}>Memory Recall</td><td style={st.td}>{memoryScore || 0}</td><td style={st.td}>{status(memoryScore || 0)}</td></tr>
              <tr><td style={st.td}>Reaction Time</td><td style={st.td}>{reactionScore || 0}</td><td style={st.td}>{status(reactionScore || 0)}</td></tr>
              <tr><td style={st.td}>Pattern Recognition</td><td style={st.td}>{patternScore || 0}</td><td style={st.td}>{status(patternScore || 0)}</td></tr>
              <tr><td style={st.td}>Trail Making</td><td style={st.td}>{trailScore || 0}</td><td style={st.td}>{status(trailScore || 0)}</td></tr>
              <tr><td style={st.td}>Clock Drawing</td><td style={st.td}>{clockScore || 0}</td><td style={st.td}>{status(clockScore || 0)}</td></tr>
              <tr><td style={st.td}>Speech Analysis</td><td style={st.td}>{speechSkipped ? 'Skipped' : speechScore}</td><td style={st.td}>{speechSkipped ? '—' : status(speechScore)}</td></tr>
              <tr><td style={st.td}>Facial Analysis</td><td style={st.td}>{facialSkipped ? 'Skipped' : facialScore}</td><td style={st.td}>{facialSkipped ? '—' : status(facialScore)}</td></tr>
            </tbody>
          </table>
          <div style={st.reportLabel}>Recommendation</div>
          <div style={st.recBox}>{recommendation()}</div>
          <div style={st.disclaimer}>Screening tool only. Consult a healthcare professional for clinical evaluation.</div>
        </div>
      </div>

      <div style={st.btnRow}>
        <button
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
            opacity: downloading ? 0.6 : 1, transition: 'opacity 0.2s',
          }}
          disabled={downloading}
          onClick={handleDownloadPDF}
        >
          {downloading ? '⏳ Generating PDF...' : '📥 Download Full PDF Report'}
        </button>
      </div>
      <div style={{ ...st.btnRow, marginTop: '10px' }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--surface)', color: 'var(--text)',
            border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
          }}
        >Back to Dashboard</button>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
          }}
        >Done ✓</button>
      </div>
    </div>
  );
}
