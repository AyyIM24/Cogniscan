import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import Tilt3D from '../components/Tilt3D';

export default function ScoringScreen() {
  const {
    memoryScore, reactionScore, patternScore, trailScore, clockScore,
    speechScore, facialScore, speechSkipped, facialSkipped,
    calculateCognitiveScore, calculateFinalScore, getRiskLevel, getRiskColor,
    update, user, saveAssessment,
  } = useAssessment();
  const navigate = useNavigate();

  const cogScore = calculateCognitiveScore(memoryScore, reactionScore, patternScore, trailScore, clockScore);
  const finalScore = calculateFinalScore(cogScore, speechScore, facialScore, speechSkipped, facialSkipped);
  const riskLevel = getRiskLevel(finalScore);
  const riskColor = getRiskColor(riskLevel);

  const [animatedScore, setAnimatedScore] = useState(0);
  const [showCards, setShowCards] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const animRef = useRef(null);
  const hasSavedRef = useRef(false);

  useEffect(() => {
    update({ cognitiveScore: cogScore, finalScore, riskLevel });

    // Save assessment securely once
    if (!hasSavedRef.current) {
      hasSavedRef.current = true;
      saveAssessment({
        patientName: user?.name || 'Patient',
        finalScore, cognitiveScore: cogScore, riskLevel,
        memoryScore, reactionScore, patternScore, trailScore, clockScore,
        speechScore, facialScore, speechSkipped, facialSkipped,
      });
    }

    const duration = 2500;
    const start = performance.now();
    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setAnimatedScore(Math.round(eased * finalScore));
      if (progress < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    setTimeout(() => setShowCards(true), 600);
    setTimeout(() => setShowBreakdown(true), 1200);
    setTimeout(() => setShowButton(true), 2800);
    return () => cancelAnimationFrame(animRef.current);
  }, []); // eslint-disable-line

  const circumference = 2 * Math.PI * 90;
  const dashOffset = circumference - (circumference * animatedScore) / 100;

  const cogTasks = [
    { label: 'Memory Recall', score: memoryScore || 0, icon: '🧠', weight: '25%' },
    { label: 'Reaction Time', score: reactionScore || 0, icon: '⚡', weight: '20%' },
    { label: 'Pattern Recog.', score: patternScore || 0, icon: '🔢', weight: '20%' },
    { label: 'Trail Making', score: trailScore || 0, icon: '🔗', weight: '20%' },
    { label: 'Clock Drawing', score: clockScore || 0, icon: '🕐', weight: '15%' },
  ];

  const modalities = [
    { label: 'Cognitive', score: cogScore, icon: '🧠', color: '#5B3A29', weight: '40%', skipped: false },
    { label: 'Speech', score: speechScore || 0, icon: '🎙', color: '#1565C0', weight: '35%', skipped: speechSkipped },
    { label: 'Facial', score: facialScore || 0, icon: '👁', color: '#7B1FA2', weight: '25%', skipped: facialSkipped },
  ];

  const getGrade = (s) => {
    if (s >= 90) return { grade: 'A+', color: '#2E7D32' };
    if (s >= 80) return { grade: 'A', color: '#2E7D32' };
    if (s >= 70) return { grade: 'B', color: '#558B2F' };
    if (s >= 60) return { grade: 'C', color: '#E65100' };
    if (s >= 50) return { grade: 'D', color: '#D84315' };
    return { grade: 'F', color: '#C62828' };
  };

  const s = {
    page: { maxWidth: '720px', margin: '0 auto', padding: '32px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' },
    subtitle: { color: 'var(--muted)', fontSize: '0.88rem' },
    
    // Score ring section
    ringSection: {
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '32px 20px', marginBottom: '20px',
      background: 'var(--card)', borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)',
      position: 'relative', overflow: 'hidden',
    },
    ringGlow: {
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -60%)',
      width: '280px', height: '280px', borderRadius: '50%',
      background: `radial-gradient(circle, ${riskColor}15 0%, transparent 70%)`,
      pointerEvents: 'none',
    },
    ringContainer: { position: 'relative', marginBottom: '16px' },
    svg: { width: '200px', height: '200px', transform: 'rotate(-90deg)', filter: 'drop-shadow(0 4px 20px rgba(91,58,41,0.15))' },
    scoreOverlay: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' },
    scoreNumber: { fontSize: '3rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: riskColor, lineHeight: 1 },
    scoreOutOf: { fontSize: '0.8rem', color: 'var(--muted)' },
    riskBadge: {
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '8px 24px', borderRadius: '100px',
      fontSize: '0.9rem', fontWeight: 700, letterSpacing: '1px',
      background: riskLevel === 'Low' ? 'var(--success-bg)' : riskLevel === 'Medium' ? 'var(--warning-bg)' : 'var(--danger-bg)',
      color: riskColor, marginTop: '8px',
    },
    riskDot: { width: '8px', height: '8px', borderRadius: '50%', background: riskColor, animation: 'pulse 1.5s infinite' },

    // Modality cards
    modalityCards: {
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px',
      opacity: showCards ? 1 : 0, transform: showCards ? 'translateY(0)' : 'translateY(20px)',
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    modCard: (m) => ({
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '16px 10px', textAlign: 'center',
      position: 'relative', overflow: 'hidden',
    }),
    modBar: (m) => ({
      position: 'absolute', bottom: 0, left: 0, right: 0,
      height: `${Math.max(m.score * 0.6, 3)}px`,
      background: m.skipped ? 'var(--border-light)' : `${m.color}20`,
      transition: 'height 1s ease',
    }),
    modIcon: { fontSize: '1.5rem', marginBottom: '4px', position: 'relative' },
    modScore: { fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', position: 'relative' },
    modLabel: { fontSize: '0.7rem', color: 'var(--muted)', marginTop: '2px', position: 'relative' },
    modWeight: { fontSize: '0.6rem', color: 'var(--muted)', position: 'relative' },

    // Breakdown
    breakdown: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px',
      opacity: showBreakdown ? 1 : 0, transform: showBreakdown ? 'translateY(0)' : 'translateY(15px)',
      transition: 'all 0.6s ease 0.2s',
    },
    breakdownTitle: { fontWeight: 600, marginBottom: '14px', fontSize: '0.88rem', display: 'flex', justifyContent: 'space-between' },
    row: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
    rowIcon: { width: '24px', textAlign: 'center', fontSize: '0.9rem' },
    rowLabel: { width: '100px', fontSize: '0.8rem', color: 'var(--text-secondary)' },
    rowBar: { flex: 1, height: '8px', background: 'var(--surface)', borderRadius: '100px', overflow: 'hidden' },
    rowFill: (score) => {
      const color = score >= 80 ? '#2E7D32' : score >= 50 ? '#E65100' : '#C62828';
      return { width: `${score}%`, height: '100%', background: color, borderRadius: '100px', transition: 'width 1.5s ease' };
    },
    rowVal: { width: '36px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.82rem' },
    rowGrade: (score) => ({
      width: '28px', textAlign: 'center', fontWeight: 700, fontSize: '0.72rem',
      color: getGrade(score).color, background: getGrade(score).color + '15',
      borderRadius: '4px', padding: '2px',
    }),

    btnContainer: { opacity: showButton ? 1 : 0, transition: 'opacity 0.5s ease' },
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>🎯 AI Fusion Score</div>
        <div style={s.subtitle}>Multimodal cognitive assessment analysis</div>
      </div>

      <Tilt3D intensity={6} style={{marginBottom: '20px'}}>
      <div style={s.ringSection}>
        <div style={s.ringGlow} />
        <div style={s.ringContainer}>
          <svg style={s.svg} viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" stroke="var(--surface)" strokeWidth="12" fill="none" />
            <circle cx="100" cy="100" r="90" stroke={riskColor} strokeWidth="12" fill="none"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 2.5s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          </svg>
          <div style={s.scoreOverlay}>
            <div style={s.scoreNumber}>{animatedScore}</div>
            <div style={s.scoreOutOf}>out of 100</div>
          </div>
        </div>
        <div style={s.riskBadge}>
          <div style={s.riskDot} />
          {riskLevel?.toUpperCase()} RISK
        </div>
      </div>
      </Tilt3D>

      <div style={s.modalityCards}>
        {modalities.map((m, i) => (
          <Tilt3D key={i} intensity={15}>
          <div style={s.modCard(m)}>
            <div style={s.modBar(m)} />
            <div style={s.modIcon}>{m.icon}</div>
            <div style={{ ...s.modScore, color: m.skipped ? 'var(--muted)' : m.color }}>
              {m.skipped ? '—' : m.score}
            </div>
            <div style={s.modLabel}>{m.skipped ? 'Skipped' : m.label}</div>
            <div style={s.modWeight}>{m.weight} weight</div>
          </div>
          </Tilt3D>
        ))}
      </div>

      <div style={s.breakdown}>
        <div style={s.breakdownTitle}>
          <span>Cognitive Breakdown (5 tasks)</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Score / Grade</span>
        </div>
        {cogTasks.map((item, i) => (
          <div key={i} style={s.row}>
            <div style={s.rowIcon}>{item.icon}</div>
            <div style={s.rowLabel}>{item.label}</div>
            <div style={s.rowBar}><div style={s.rowFill(item.score)} /></div>
            <div style={s.rowVal}>{item.score}</div>
            <div style={s.rowGrade(item.score)}>{getGrade(item.score).grade}</div>
          </div>
        ))}
      </div>

      <div style={s.btnContainer}>
        <button className="btn btn-primary w-full" onClick={() => navigate('/results')} style={{ padding: '16px' }}>
          View Full Report →
        </button>
      </div>
    </div>
  );
}
