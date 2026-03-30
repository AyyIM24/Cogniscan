import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { useRef, useState } from 'react';
import Tilt3D from '../components/Tilt3D';
import { generateAssessmentPDF } from '../services/pdfGenerator';

export default function ResultsScreen() {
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

  const getGrade = (s) => {
    if (s >= 90) return 'A+';
    if (s >= 80) return 'A';
    if (s >= 70) return 'B';
    if (s >= 60) return 'C';
    if (s >= 50) return 'D';
    return 'F';
  };

  const status = (s) => s >= 80 ? { icon: '✅', label: 'Normal' } : s >= 50 ? { icon: '⚠️', label: 'Monitor' } : { icon: '🔴', label: 'Concern' };

  const allTasks = [
    { name: 'Memory Recall', icon: '🧠', score: memoryScore || 0, domain: 'Short-term memory', weight: '25%' },
    { name: 'Reaction Time', icon: '⚡', score: reactionScore || 0, domain: 'Processing speed', weight: '20%' },
    { name: 'Pattern Recognition', icon: '🔢', score: patternScore || 0, domain: 'Logical reasoning', weight: '20%' },
    { name: 'Trail Making', icon: '🔗', score: trailScore || 0, domain: 'Sequential processing', weight: '20%' },
    { name: 'Clock Drawing', icon: '🕐', score: clockScore || 0, domain: 'Visuospatial ability', weight: '15%' },
  ];

  const recommendations = () => {
    const recs = [];
    if (riskLevel === 'Low') {
      recs.push({ icon: '✅', text: 'Cognitive function within normal range. Continue monthly screenings.' });
      recs.push({ icon: '🏃', text: 'Maintain physical activity and social engagement.' });
      recs.push({ icon: '🧩', text: 'Keep brain active with puzzles, reading, or learning new skills.' });
    } else if (riskLevel === 'Medium') {
      recs.push({ icon: '⚠️', text: 'Mild cognitive indicators detected. Schedule neurological consultation within 2 weeks.' });
      recs.push({ icon: '📋', text: 'Repeat assessment in 2 weeks to track trajectory.' });
      recs.push({ icon: '💊', text: 'Review current medications with physician.' });
      recs.push({ icon: '🧠', text: 'Consider cognitive therapy exercises and structured routine.' });
    } else {
      recs.push({ icon: '🚨', text: 'Significant cognitive decline indicators. Immediate neurological evaluation recommended.' });
      recs.push({ icon: '🏥', text: 'Consider MRI/CT brain imaging and comprehensive neuropsychological testing.' });
      recs.push({ icon: '👨‍👩‍👧', text: 'Inform caregiver and family members. Assign daily assistance if needed.' });
      recs.push({ icon: '💊', text: 'Discuss cholinesterase inhibitor therapy with neurologist.' });
      recs.push({ icon: '📞', text: 'Set up weekly monitoring with healthcare provider.' });
    }
    return recs;
  };

  // Cognitive domain insights
  const domainInsights = () => {
    const insights = [];
    const scores = { memory: memoryScore || 0, reaction: reactionScore || 0, pattern: patternScore || 0, trail: trailScore || 0, clock: clockScore || 0 };
    const weakest = Object.entries(scores).sort((a, b) => a[1] - b[1])[0];
    const strongest = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    
    const domainNames = { memory: 'Memory Recall', reaction: 'Reaction Time', pattern: 'Pattern Recognition', trail: 'Trail Making', clock: 'Clock Drawing' };
    
    insights.push({ icon: '💪', label: 'Strongest Area', value: domainNames[strongest[0]], score: strongest[1], color: 'var(--success)' });
    insights.push({ icon: '📉', label: 'Needs Improvement', value: domainNames[weakest[0]], score: weakest[1], color: weakest[1] < 50 ? 'var(--danger)' : 'var(--warning)' });
    
    const cogAvg = Math.round((scores.memory + scores.reaction + scores.pattern + scores.trail + scores.clock) / 5);
    insights.push({ icon: '📊', label: 'Cognitive Average', value: `${cogAvg}/100`, score: cogAvg, color: cogAvg >= 80 ? 'var(--success)' : cogAvg >= 50 ? 'var(--warning)' : 'var(--danger)' });
    
    return insights;
  };

  // Next steps based on risk
  const nextSteps = () => {
    if (riskLevel === 'Low') {
      return [
        { icon: '📅', title: 'Schedule Next Assessment', desc: 'Recommended in 30 days to maintain baseline tracking.' },
        { icon: '📤', title: 'Share Results', desc: 'Send this report to your healthcare provider for records.' },
        { icon: '🏆', title: 'Keep It Up!', desc: 'Your cognitive health is in good standing. Maintain healthy habits.' },
      ];
    } else if (riskLevel === 'Medium') {
      return [
        { icon: '🩺', title: 'Consult a Neurologist', desc: 'Schedule an appointment within 2 weeks for professional evaluation.' },
        { icon: '🔄', title: 'Retake in 14 Days', desc: 'Track changes to determine if this is a trend or anomaly.' },
        { icon: '🔔', title: 'Alert Caregiver', desc: 'Send this report to a family member or caregiver for awareness.' },
        { icon: '📋', title: 'Cognitive Exercises', desc: 'Start structured brain training focusing on weaker domains.' },
      ];
    } else {
      return [
        { icon: '🚑', title: 'Immediate Medical Attention', desc: 'See a neurologist as soon as possible for comprehensive evaluation.' },
        { icon: '🧪', title: 'Request Brain Imaging', desc: 'MRI/CT scan recommended to rule out structural changes.' },
        { icon: '👨‍👩‍👧', title: 'Caregiver Support', desc: 'Assign a daily caregiver and inform all family members.' },
        { icon: '📱', title: 'Daily Monitoring', desc: 'Set up regular cognitive check-ins and medication reminders.' },
      ];
    }
  };

  // Download report as text file
  // Download report as PDF using shared generator
  const downloadReport = () => {
    setDownloading(true);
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
    setTimeout(() => setDownloading(false), 1500);
  };

  // Radar chart using SVG
  const RadarChart = () => {
    const scores = [memoryScore || 0, reactionScore || 0, patternScore || 0, trailScore || 0, clockScore || 0];
    const labels = ['Memory', 'Reaction', 'Pattern', 'Trail', 'Clock'];
    const cx = 120, cy = 120, maxR = 90;
    const n = scores.length;
    
    const getPoint = (i, r) => {
      const angle = (Math.PI * 2 * i / n) - Math.PI / 2;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    };
    
    const rings = [25, 50, 75, 100];
    const dataPoints = scores.map((s, i) => getPoint(i, (s / 100) * maxR));
    const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';
    
    return (
      <svg viewBox="0 0 240 240" style={{ width: '100%', maxWidth: '260px', margin: '0 auto', display: 'block' }}>
        {/* Grid rings */}
        {rings.map(r => {
          const pts = Array.from({length: n}, (_, i) => getPoint(i, (r / 100) * maxR));
          const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';
          return <path key={r} d={path} fill="none" stroke="var(--border-light)" strokeWidth="1" />;
        })}
        {/* Axes */}
        {Array.from({length: n}, (_, i) => {
          const p = getPoint(i, maxR);
          return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--border-light)" strokeWidth="0.5" />;
        })}
        {/* Data polygon */}
        <path d={dataPath} fill="rgba(91, 58, 41, 0.15)" stroke="var(--accent)" strokeWidth="2" />
        {/* Data points */}
        {dataPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--accent)" stroke="#fff" strokeWidth="1.5" />
        ))}
        {/* Labels */}
        {labels.map((label, i) => {
          const p = getPoint(i, maxR + 18);
          return (
            <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
              fontSize="9" fontFamily="var(--font-body)" fill="var(--muted)" fontWeight="600">
              {label}
            </text>
          );
        })}
      </svg>
    );
  };

  const s = {
    page: { maxWidth: '760px', margin: '0 auto', padding: '32px 24px', animation: 'fadeInUp 0.5s ease-out' },
    
    // Report header
    reportCard: {
      background: 'var(--card)', borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--border-light)', overflow: 'hidden',
      boxShadow: 'var(--shadow-md)', marginBottom: '16px',
    },
    reportHeader: {
      background: 'var(--accent-gradient)', padding: '24px 28px', color: '#fff',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    },
    reportLogo: { fontFamily: 'var(--font-display)', fontSize: '0.85rem', letterSpacing: '3px', opacity: 0.9 },
    reportTitle: { fontSize: '1.1rem', fontWeight: 700, marginTop: '2px' },
    reportDate: { fontSize: '0.82rem', opacity: 0.9, textAlign: 'right' },
    reportBody: { padding: '24px 28px' },

    // Summary row
    summaryRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' },
    summaryItem: { textAlign: 'center', padding: '16px', background: 'var(--surface)', borderRadius: 'var(--radius-md)' },
    summaryVal: (color) => ({ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', color }),
    summaryLabel: { fontSize: '0.72rem', color: 'var(--muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' },

    // Task table
    sectionTitle: { fontSize: '0.88rem', fontWeight: 600, marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' },
    taskTable: { width: '100%', borderCollapse: 'collapse', marginBottom: '24px' },
    th: { textAlign: 'left', padding: '8px 10px', fontSize: '0.7rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--border)' },
    td: { padding: '10px', borderBottom: '1px solid var(--border-light)', fontSize: '0.85rem' },
    tdScore: (score) => ({
      padding: '10px', borderBottom: '1px solid var(--border-light)',
      fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.9rem',
      color: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)',
    }),
    progressMini: { width: '60px', height: '5px', background: 'var(--surface)', borderRadius: '100px', overflow: 'hidden', display: 'inline-block', verticalAlign: 'middle', marginLeft: '8px' },
    progressFill: (score) => ({
      width: `${score}%`, height: '100%', borderRadius: '100px',
      background: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)',
    }),

    // Modality section
    modalityRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' },
    modalityCard: (borderColor) => ({
      padding: '16px', borderRadius: 'var(--radius-md)',
      background: 'var(--surface)', borderLeft: `3px solid ${borderColor}`,
      textAlign: 'center',
    }),

    // Recommendations
    recCard: {
      padding: '14px 18px', borderRadius: 'var(--radius-md)',
      background: riskLevel === 'Low' ? 'var(--success-bg)' : riskLevel === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
      marginBottom: '8px', display: 'flex', alignItems: 'flex-start', gap: '10px',
      fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--text-secondary)',
    },

    disclaimer: {
      textAlign: 'center', fontSize: '0.72rem', color: 'var(--muted)',
      fontStyle: 'italic', padding: '16px 0 8px', borderTop: '1px solid var(--border-light)',
    },

    // Insights
    insightRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' },
    insightCard: {
      padding: '16px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', textAlign: 'center',
    },

    // Next steps
    nextStepCard: {
      display: 'flex', gap: '14px', padding: '16px 20px',
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)', marginBottom: '10px',
      alignItems: 'flex-start', transition: 'var(--transition)',
    },

    // Actions
    actionRow: { display: 'flex', gap: '12px', marginBottom: '16px' },
  };

  return (
    <div style={s.page}>
      {/* Medical Report Card */}
      <Tilt3D intensity={4}>
      <div style={s.reportCard}>
        <div style={s.reportHeader}>
          <div>
            <div style={s.reportLogo}>COGNISCAN</div>
            <div style={s.reportTitle}>Cognitive Assessment Report</div>
          </div>
          <div>
            <div style={s.reportDate}>{today}</div>
            <div style={{ fontSize: '0.78rem', opacity: 0.8, textAlign: 'right' }}>Patient: {user?.name}</div>
          </div>
        </div>

        <div style={s.reportBody}>
          {/* Summary */}
          <div style={s.summaryRow}>
            <div style={s.summaryItem}>
              <div style={s.summaryVal(riskColor)}>{finalScore}</div>
              <div style={s.summaryLabel}>Final Score</div>
            </div>
            <div style={s.summaryItem}>
              <div style={s.summaryVal(riskColor)}>{riskLevel}</div>
              <div style={s.summaryLabel}>Risk Level</div>
            </div>
            <div style={s.summaryItem}>
              <div style={s.summaryVal('var(--accent)')}>{getGrade(finalScore)}</div>
              <div style={s.summaryLabel}>Overall Grade</div>
            </div>
          </div>

          {/* Cognitive Tasks Table */}
          <div style={s.sectionTitle}>Cognitive Task Performance</div>
          <table style={s.taskTable}>
            <thead>
              <tr>
                <th style={s.th}>Task</th>
                <th style={s.th}>Domain</th>
                <th style={s.th}>Score</th>
                <th style={s.th}>Grade</th>
                <th style={s.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {allTasks.map((t, i) => {
                const st = status(t.score);
                return (
                  <tr key={i}>
                    <td style={s.td}>
                      <span style={{ marginRight: '6px' }}>{t.icon}</span>{t.name}
                    </td>
                    <td style={{ ...s.td, color: 'var(--muted)', fontSize: '0.82rem' }}>{t.domain}</td>
                    <td style={s.tdScore(t.score)}>
                      {t.score}
                      <div style={s.progressMini}><div style={s.progressFill(t.score)} /></div>
                    </td>
                    <td style={{ ...s.td, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{getGrade(t.score)}</td>
                    <td style={s.td}>{st.icon} {st.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Radar Chart */}
          <div style={s.sectionTitle}>Cognitive Profile</div>
          <div style={{ marginBottom: '24px' }}>
            <RadarChart />
          </div>

          {/* Domain Insights */}
          <div style={s.sectionTitle}>Domain Insights</div>
          <div style={s.insightRow}>
            {domainInsights().map((d, i) => (
              <div key={i} style={s.insightCard}>
                <div style={{ fontSize: '1.3rem', marginBottom: '6px' }}>{d.icon}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{d.label}</div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: d.color }}>{d.value}</div>
              </div>
            ))}
          </div>

          {/* Modality Scores */}
          <div style={s.sectionTitle}>Multimodal Analysis</div>
          <div style={s.modalityRow}>
            <div style={s.modalityCard('var(--accent)')}>
              <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>🧠</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent)' }}>{cognitiveScore || 0}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Cognitive (40%)</div>
            </div>
            <div style={s.modalityCard(speechSkipped ? 'var(--border)' : '#1565C0')}>
              <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>🎙</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: speechSkipped ? 'var(--muted)' : '#1565C0' }}>
                {speechSkipped ? '—' : speechScore || 0}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{speechSkipped ? 'Skipped' : 'Speech (35%)'}</div>
            </div>
            <div style={s.modalityCard(facialSkipped ? 'var(--border)' : '#7B1FA2')}>
              <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>👁</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: facialSkipped ? 'var(--muted)' : '#7B1FA2' }}>
                {facialSkipped ? '—' : facialScore || 0}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{facialSkipped ? 'Skipped' : 'Facial (25%)'}</div>
            </div>
          </div>

          {/* Recommendations */}
          <div style={s.sectionTitle}>Clinical Recommendations</div>
          {recommendations().map((r, i) => (
            <div key={i} style={s.recCard}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{r.icon}</span>
              <span>{r.text}</span>
            </div>
          ))}

          <div style={s.disclaimer}>
            This is an AI-based screening tool and does not constitute a medical diagnosis. 
            Please consult a qualified healthcare professional for clinical evaluation.
          </div>
        </div>
      </div>
      </Tilt3D>

      {/* Next Steps */}
      <div style={{ ...s.sectionTitle, marginTop: '20px' }}>🗺 Recommended Next Steps</div>
      {nextSteps().map((step, i) => (
        <div key={i} style={s.nextStepCard}>
          <div style={{ fontSize: '1.4rem', flexShrink: 0, width: '36px', textAlign: 'center' }}>{step.icon}</div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: '3px', fontSize: '0.95rem' }}>{step.title}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>{step.desc}</div>
          </div>
        </div>
      ))}

      {/* Action buttons */}
      <div style={{ ...s.actionRow, marginTop: '20px' }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--surface)', color: 'var(--text)',
            border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
            transition: 'opacity 0.2s',
          }}
        >
          🏠 Dashboard
        </button>
        <button
          onClick={downloadReport}
          disabled={downloading}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 'var(--radius-md)', cursor: downloading ? 'not-allowed' : 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
            opacity: downloading ? 0.6 : 1, transition: 'opacity 0.2s',
          }}
        >
          {downloading ? '⏳ Generating...' : '📥 Download Report'}
        </button>
      </div>
      <div style={s.actionRow}>
        <button
          onClick={() => navigate('/instructions')}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--surface)', color: 'var(--text)',
            border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
            transition: 'opacity 0.2s',
          }}
        >
          🔄 Retake Assessment
        </button>
        <button
          onClick={() => navigate('/alert')}
          style={{
            flex: 1, padding: '12px 20px', background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer',
            fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-body)',
            transition: 'opacity 0.2s',
          }}
        >
          🔔 Alert Caregiver
        </button>
      </div>
    </div>
  );
}
