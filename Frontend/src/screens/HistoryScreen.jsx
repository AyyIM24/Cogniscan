import { useState } from 'react';
import { useAssessment } from '../context/AssessmentContext';
import { generateAssessmentPDF, buildPDFData } from '../services/pdfGenerator';

export default function HistoryScreen() {
  const { getAssessmentHistorySync, getRiskColor } = useAssessment();
  const history = getAssessmentHistorySync();
  const [downloading, setDownloading] = useState(null);

  const riskBadge = (level) => {
    const cls = level === 'Low' ? 'badge-low' : level === 'Medium' ? 'badge-medium' : 'badge-high';
    return <span className={`badge ${cls}`}>{level} Risk</span>;
  };

  const handleDownload = (h, idx) => {
    setDownloading(idx);
    try {
      generateAssessmentPDF(buildPDFData(h));
    } catch (e) {
      console.error('PDF error:', e);
    }
    setTimeout(() => setDownloading(null), 1500);
  };

  const s = {
    page: { maxWidth: '800px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '24px' },
    card: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px',
      transition: 'var(--transition)',
    },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    date: { color: 'var(--muted)', fontSize: '0.85rem' },
    score: { fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    scoresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px', marginBottom: '16px' },
    scoreItem: {
      padding: '12px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)',
      textAlign: 'center',
    },
    scoreItemLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '4px' },
    scoreItemVal: { fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    empty: {
      textAlign: 'center', padding: '60px 24px', color: 'var(--muted)', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    dlBtn: {
      display: 'flex', alignItems: 'center', gap: '6px',
      padding: '8px 16px', background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
      fontSize: '0.82rem', fontWeight: 600, fontFamily: 'var(--font-body)',
      transition: 'opacity 0.2s ease', whiteSpace: 'nowrap',
    },
  };

  return (
    <div style={s.page}>
      <div style={s.title}>📊 Assessment History</div>

      {history.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📋</div>
          <div style={{ fontSize: '1rem', marginBottom: '8px' }}>No assessments yet</div>
          <div style={{ fontSize: '0.85rem' }}>Complete your first cognitive assessment to see results here.</div>
        </div>
      ) : (
        history.map((h, i) => (
          <div key={i} style={{ ...s.card, animation: `fadeInUp 0.5s ease-out ${i * 0.08}s both` }}>
            <div style={s.cardHeader}>
              <div>
                <div style={s.date}>
                  {new Date(h.date || h.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ ...s.score, color: getRiskColor(h.riskLevel || h.risk_level) }}>
                  {h.finalScore || h.final_score}/100
                </div>
                {riskBadge(h.riskLevel || h.risk_level)}
              </div>
            </div>

            <div style={s.scoresGrid} className="stagger-scale">
              {[
                { l: '🧠 Memory', v: h.memoryScore || h.memory_score },
                { l: '⚡ Reaction', v: h.reactionScore || h.reaction_score },
                { l: '🔢 Pattern', v: h.patternScore || h.pattern_score },
                { l: '🔗 Trail', v: h.trailScore || h.trail_score },
                { l: '🕐 Clock', v: h.clockScore || h.clock_score },
                { l: '🎙 Speech', v: (h.speechSkipped || h.speech_skipped) ? 'Skip' : (h.speechScore || h.speech_score) },
                { l: '👁 Facial', v: (h.facialSkipped || h.facial_skipped) ? 'Skip' : (h.facialScore || h.facial_score) },
              ].map((item, idx) => (
                <div key={idx} style={s.scoreItem}>
                  <div style={s.scoreItemLabel}>{item.l}</div>
                  <div style={s.scoreItemVal}>{item.v || '—'}</div>
                </div>
              ))}
            </div>

            {/* PDF Download */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                style={{ ...s.dlBtn, opacity: downloading === i ? 0.6 : 1 }}
                disabled={downloading === i}
                onClick={() => handleDownload(h, i)}
              >
                {downloading === i ? '⏳ Generating...' : '📥 Download PDF Report'}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
