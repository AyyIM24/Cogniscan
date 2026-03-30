import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

// Large combined pool — 40 words total, different 8 picked each time
const ALL_WORDS = [
  'BUTTERFLY','MOUNTAIN','HOSPITAL','UMBRELLA','DIAMOND','DOLPHIN','CALENDAR','RAINBOW',
  'ELEPHANT','KEYBOARD','SUNSHINE','TRIANGLE','BLANKET','VOLCANO','COMPASS','LANTERN',
  'AIRPLANE','CUCUMBER','FIREWORK','NOTEBOOK','PENGUIN','TRUMPET','SCARLET','WHISTLE',
  'CROCODILE','MUSHROOM','SKELETON','BACKPACK','FEATHER','SPINACH','BRACELET','CHIMNEY',
  'AVOCADO','HARMONICA','NECKLACE','SEASHELL','FORTRESS','JASMINE','EMERALD','CRYSTAL',
];

const ALL_MATH = [
  { q: '7 × 8 = ?', a: '56' }, { q: '15 + 27 = ?', a: '42' }, { q: '100 ÷ 4 = ?', a: '25' },
  { q: '9 × 6 = ?', a: '54' }, { q: '33 + 48 = ?', a: '81' }, { q: '72 ÷ 8 = ?', a: '9' },
  { q: '12 × 5 = ?', a: '60' }, { q: '56 + 29 = ?', a: '85' }, { q: '90 ÷ 6 = ?', a: '15' },
  { q: '8 × 7 = ?', a: '56' }, { q: '44 + 37 = ?', a: '81' }, { q: '84 ÷ 7 = ?', a: '12' },
  { q: '11 × 4 = ?', a: '44' }, { q: '63 + 18 = ?', a: '81' }, { q: '96 ÷ 8 = ?', a: '12' },
  { q: '13 × 3 = ?', a: '39' }, { q: '27 + 35 = ?', a: '62' }, { q: '108 ÷ 9 = ?', a: '12' },
];

function seededShuffle(arr, seed) {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MemoryTask() {
  const { sessionId, update } = useAssessment();
  const navigate = useNavigate();

  // Generate unique seed from sessionId (changes every assessment)
  const seed = useMemo(() => {
    const str = sessionId || String(Date.now());
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }, [sessionId]);

  const words = useMemo(() => seededShuffle(ALL_WORDS, seed).slice(0, 8), [seed]);
  const mathQuestions = useMemo(() => seededShuffle(ALL_MATH, seed + 1).slice(0, 3), [seed]);

  const [phase, setPhase] = useState('study'); // study | math | recall | done
  const [timer, setTimer] = useState(30);
  const [mathIdx, setMathIdx] = useState(0);
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathTimer, setMathTimer] = useState(8);
  const [recalled, setRecalled] = useState(Array(words.length).fill(''));
  const [score, setScore] = useState(null);

  // Study phase countdown
  useEffect(() => {
    if (phase !== 'study') return;
    if (timer <= 0) { setPhase('math'); return; }
    const id = setTimeout(() => setTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, timer]);

  // Math distraction countdown
  useEffect(() => {
    if (phase !== 'math') return;
    if (mathTimer <= 0) {
      if (mathIdx + 1 < mathQuestions.length) {
        setMathIdx(i => i + 1);
        setMathTimer(8);
        setMathAnswer('');
      } else {
        setPhase('recall');
      }
      return;
    }
    const id = setTimeout(() => setMathTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, mathTimer, mathIdx, mathQuestions.length]);

  const handleMathSubmit = () => {
    if (mathIdx + 1 < mathQuestions.length) {
      setMathIdx(i => i + 1);
      setMathTimer(8);
      setMathAnswer('');
    } else {
      setPhase('recall');
    }
  };

  const handleRecallChange = (i, val) => {
    setRecalled(prev => { const n = [...prev]; n[i] = val; return n; });
  };

  const handleSubmitRecall = () => {
    let correct = 0;
    words.forEach((word, i) => {
      if (recalled[i].trim().toUpperCase() === word.toUpperCase()) correct++;
    });
    const finalScore = Math.round((correct / words.length) * 100);
    setScore(finalScore);
    update({ memoryScore: finalScore });
    setPhase('done');
  };

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.9rem' },
    timerBar: { width: '100%', height: '6px', background: 'var(--surface)', borderRadius: '100px', overflow: 'hidden', marginBottom: '24px' },
    timerFill: (pct) => ({ width: `${pct}%`, height: '100%', background: pct > 30 ? 'var(--accent-gradient)' : 'var(--danger)', transition: 'width 1s linear', borderRadius: '100px' }),
    wordGrid: {
      display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px',
    },
    wordCard: {
      padding: '20px 12px', background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '1rem',
      fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '1px',
      animation: 'scaleIn 0.4s ease-out',
    },
    mathCard: {
      textAlign: 'center', padding: '48px 32px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', marginBottom: '24px',
    },
    mathQ: { fontSize: '2rem', fontWeight: 700, marginBottom: '16px', fontFamily: 'var(--font-display)' },
    mathInput: { maxWidth: '200px', margin: '0 auto 16px' },
    recallGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' },
    doneCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
    timer: { fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', textAlign: 'center', color: 'var(--accent)', marginBottom: '16px' },
  };

  if (phase === 'done') {
    const correct = words.filter((w, i) => recalled[i].trim().toUpperCase() === w.toUpperCase()).length;
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>✅ Memory Test Complete</div></div>
        <div style={s.doneCard}>
          <div style={s.scoreDisplay}>{score}/100</div>
          <div style={{ color: 'var(--muted)', marginBottom: '16px' }}>{correct} of {words.length} words recalled correctly</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
            {words.map((w, i) => {
              const match = recalled[i].trim().toUpperCase() === w.toUpperCase();
              return (
                <span key={i} style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600,
                  background: match ? 'var(--success-bg)' : 'var(--danger-bg)',
                  color: match ? 'var(--success)' : 'var(--danger)',
                }}>
                  {w} {match ? '✓' : `(${recalled[i] || '—'})`}
                </span>
              );
            })}
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/task/reaction')}>Continue to Reaction Test →</button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.phaseLabel}>
          {phase === 'study' ? 'Phase 1: Study' : phase === 'math' ? 'Phase 2: Distraction' : 'Phase 3: Recall'}
        </div>
        <div style={s.title}>🧠 Memory Recall</div>
        <div style={s.instruction}>
          {phase === 'study' ? `Memorize these ${words.length} words` : phase === 'math' ? 'Solve the math problem' : 'Enter the words you remember'}
        </div>
      </div>

      {phase === 'study' && (
        <>
          <div style={s.timer}>{timer}s</div>
          <div style={s.timerBar}><div style={s.timerFill((timer / 30) * 100)} /></div>
          <div style={s.wordGrid}>
            {words.map((w, i) => <div key={i} style={{ ...s.wordCard, animationDelay: `${i * 0.08}s` }}>{w}</div>)}
          </div>
        </>
      )}

      {phase === 'math' && (
        <>
          <div style={s.timer}>{mathTimer}s</div>
          <div style={s.timerBar}><div style={s.timerFill((mathTimer / 8) * 100)} /></div>
          <div style={s.mathCard}>
            <div style={s.mathQ}>{mathQuestions[mathIdx].q}</div>
            <div style={s.mathInput}>
              <input className="input-field" value={mathAnswer} onChange={(e) => setMathAnswer(e.target.value)}
                placeholder="Your answer" style={{ textAlign: 'center', fontSize: '1.2rem' }}
                onKeyDown={(e) => e.key === 'Enter' && handleMathSubmit()} autoFocus />
            </div>
            <button className="btn btn-secondary" onClick={handleMathSubmit}>Submit</button>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
            Question {mathIdx + 1} of {mathQuestions.length}
          </div>
        </>
      )}

      {phase === 'recall' && (
        <>
          <div style={{ background: 'var(--warning-bg)', color: 'var(--warning)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', textAlign: 'center', marginBottom: '20px', fontSize: '0.9rem' }}>
            Type the {words.length} words you memorized in any order
          </div>
          <div style={s.recallGrid}>
            {recalled.map((val, i) => (
              <input
                key={i} className="input-field" value={val}
                onChange={(e) => handleRecallChange(i, e.target.value)}
                placeholder={`Word ${i + 1}`}
                style={{ textAlign: 'center', fontSize: '0.85rem', textTransform: 'uppercase' }}
              />
            ))}
          </div>
          <button className="btn btn-primary w-full" onClick={handleSubmitRecall}>Submit Recall</button>
        </>
      )}
    </div>
  );
}
