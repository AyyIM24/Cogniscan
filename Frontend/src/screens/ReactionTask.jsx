import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

const TOTAL_ROUNDS = 5;

// Continuous scoring curve for more accurate results
function getReactionScore(avgMs) {
  if (avgMs <= 200) return 100;
  if (avgMs >= 1500) return 5;
  // Logarithmic curve: maps 200ms=100 to 1500ms=5
  const normalized = (avgMs - 200) / (1500 - 200); // 0 to 1
  return Math.round(100 - normalized * 95);
}

export default function ReactionTask() {
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState('idle'); // idle | waiting | green | clicked | tooEarly | done
  const [times, setTimes] = useState([]);
  const [currentTime, setCurrentTime] = useState(null);
  const [score, setScore] = useState(null);
  const greenAtRef = useRef(null);
  const delayTimerRef = useRef(null);
  const hasClickedThisRound = useRef(false);
  const { update } = useAssessment();
  const navigate = useNavigate();

  useEffect(() => {
    return () => clearTimeout(delayTimerRef.current);
  }, []);

  const startWaiting = useCallback(() => {
    setPhase('waiting');
    setCurrentTime(null);
    hasClickedThisRound.current = false;
    const delay = 1500 + Math.random() * 3000;
    delayTimerRef.current = setTimeout(() => {
      greenAtRef.current = performance.now();
      setPhase('green');
    }, delay);
  }, []);

  const handleBoxClick = () => {
    if (phase === 'waiting') {
      clearTimeout(delayTimerRef.current);
      setPhase('tooEarly');
      return;
    }

    if (phase === 'green') {
      if (hasClickedThisRound.current) return;
      hasClickedThisRound.current = true;
      const elapsed = Math.round(performance.now() - greenAtRef.current);
      setCurrentTime(elapsed);

      const newTimes = [...times, elapsed];
      setTimes(newTimes);

      if (newTimes.length >= TOTAL_ROUNDS) {
        const avg = Math.round(newTimes.reduce((a, b) => a + b, 0) / newTimes.length);
        const finalScore = getReactionScore(avg);
        setScore(finalScore);
        update({ reactionScore: finalScore });
        setPhase('done');
      } else {
        setPhase('clicked');
      }
    }
  };

  const handleRetry = () => startWaiting();
  const handleNextRound = () => { setRound(prev => prev + 1); startWaiting(); };
  const handleStartFirst = () => startWaiting();

  const getReactionRating = (ms) => {
    if (ms < 250) return { text: 'Excellent', color: 'var(--success)' };
    if (ms < 400) return { text: 'Good', color: 'var(--accent)' };
    if (ms < 600) return { text: 'Average', color: 'var(--warning)' };
    return { text: 'Slow', color: 'var(--danger)' };
  };

  const getBoxStyle = () => {
    let bg = 'var(--surface)';
    let cursor = 'default';
    let border = '2px solid var(--border-light)';

    switch (phase) {
      case 'waiting': bg = '#D4C9B5'; cursor = 'pointer'; border = '2px solid var(--border)'; break;
      case 'green': bg = '#2E7D32'; cursor = 'pointer'; border = '2px solid #1B5E20'; break;
      case 'tooEarly': bg = '#C62828'; border = '2px solid #B71C1C'; break;
      case 'clicked': bg = 'var(--success-bg)'; border = '2px solid var(--success)'; break;
      default: break;
    }

    return {
      width: '100%', height: '260px', borderRadius: 'var(--radius-xl)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      cursor, background: bg, border,
      transition: 'background 0.1s ease, border 0.1s ease',
      marginBottom: '24px', userSelect: 'none',
    };
  };

  const getBoxContent = () => {
    switch (phase) {
      case 'idle': return { text: 'Click "Start" below', sub: 'Get ready for the test', textColor: 'var(--text)' };
      case 'waiting': return { text: 'Wait for GREEN...', sub: "Don't click yet!", textColor: 'var(--text)' };
      case 'green': return { text: 'TAP NOW!', sub: 'Click as fast as you can!', textColor: '#fff' };
      case 'tooEarly': return { text: 'Too early! 😅', sub: 'Wait for the box to turn green first', textColor: '#fff' };
      case 'clicked': return { text: `${currentTime}ms`, sub: getReactionRating(currentTime).text, textColor: 'var(--success)' };
      case 'done': return { text: '✅ Complete', sub: 'All rounds finished', textColor: 'var(--accent)' };
      default: return { text: '', sub: '', textColor: 'var(--text)' };
    }
  };

  const content = getBoxContent();

  const styles = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.95rem' },
    roundIndicator: { textAlign: 'center', marginBottom: '24px', display: 'flex', justifyContent: 'center', gap: '8px' },
    roundDot: (i) => ({
      width: '12px', height: '12px', borderRadius: '50%',
      background: i < times.length ? 'var(--accent)' : i === times.length ? 'var(--accent2)' : 'var(--border)',
      transition: 'var(--transition)',
    }),
    boxText: {
      fontSize: phase === 'clicked' ? '3rem' : '1.4rem',
      fontWeight: 700,
      color: content.textColor,
      fontFamily: phase === 'clicked' ? 'var(--font-display)' : 'var(--font-body)',
    },
    boxSub: {
      fontSize: '0.9rem',
      color: (phase === 'green' || phase === 'tooEarly') ? 'rgba(255,255,255,0.8)' : phase === 'clicked' ? getReactionRating(currentTime).color : 'var(--muted)',
      marginTop: '8px',
      fontWeight: phase === 'clicked' ? 600 : 400,
    },
    timesRow: { display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' },
    timeChip: (i) => ({
      padding: '8px 16px',
      background: i < times.length ? 'var(--card)' : 'var(--surface)',
      border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)',
      fontSize: '0.85rem', fontWeight: 600, fontFamily: 'var(--font-display)',
      color: i < times.length ? getReactionRating(times[i]).color : 'var(--muted)',
    }),
    doneCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
    avg: { color: 'var(--muted)', marginBottom: '4px' },
    btnRow: { textAlign: 'center', marginTop: '8px' },
  };

  if (phase === 'done' && score !== null) {
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const fastest = Math.min(...times);
    const slowest = Math.max(...times);
    return (
      <div style={styles.page}>
        <div style={styles.header}>
          <div style={styles.title}>✅ Reaction Test Complete</div>
        </div>
        <div style={styles.doneCard}>
          <div style={styles.scoreDisplay}>{score}/100</div>
          <div style={styles.avg}>Average: {avg}ms • Fastest: {fastest}ms • Slowest: {slowest}ms</div>
          <div style={{ color: 'var(--muted)', marginBottom: '16px', fontSize: '0.85rem' }}>
            {score >= 80 ? 'Excellent reflexes!' : score >= 50 ? 'Normal reaction time.' : 'Slower than expected — may indicate processing delay.'}
          </div>
          <div style={styles.timesRow}>
            {times.map((t, i) => (
              <div key={i} style={styles.timeChip(i)}>R{i + 1}: {t}ms</div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/task/pattern')}>
            Continue to Pattern Test →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div style={styles.phaseLabel}>Round {round} of {TOTAL_ROUNDS}</div>
        <div style={styles.title}>⚡ Reaction Time</div>
        <div style={styles.instruction}>Tap the box as fast as you can when it turns GREEN</div>
      </div>

      <div style={styles.roundIndicator}>
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div key={i} style={styles.roundDot(i)} />
        ))}
      </div>

      <div style={getBoxStyle()} onPointerDown={handleBoxClick}>
        <div style={styles.boxText}>{content.text}</div>
        <div style={styles.boxSub}>{content.sub}</div>
      </div>

      <div style={styles.timesRow}>
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div key={i} style={styles.timeChip(i)}>
            R{i + 1}: {i < times.length ? `${times[i]}ms` : '—'}
          </div>
        ))}
      </div>

      <div style={styles.btnRow}>
        {phase === 'idle' && (
          <button className="btn btn-primary" onClick={handleStartFirst}>Start Round 1</button>
        )}
        {phase === 'tooEarly' && (
          <button className="btn btn-secondary" onClick={handleRetry}>Try Again</button>
        )}
        {phase === 'clicked' && (
          <button className="btn btn-primary" onClick={handleNextRound}>Next Round →</button>
        )}
      </div>
    </div>
  );
}
