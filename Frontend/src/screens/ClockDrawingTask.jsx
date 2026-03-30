import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

// Clock Drawing Test: place numbers on a clock face
const CLOCK_RADIUS = 140;
const CENTER = 170;
const CORRECT_POSITIONS = {};
for (let i = 1; i <= 12; i++) {
  const angle = (i * 30 - 90) * (Math.PI / 180);
  CORRECT_POSITIONS[i] = {
    x: CENTER + CLOCK_RADIUS * 0.8 * Math.cos(angle),
    y: CENTER + CLOCK_RADIUS * 0.8 * Math.sin(angle),
  };
}

export default function ClockDrawingTask() {
  const [placedNumbers, setPlacedNumbers] = useState({});
  const [currentNumber, setCurrentNumber] = useState(1);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(null);
  const [phase, setPhase] = useState('instructions'); // instructions | placing | done
  const { update } = useAssessment();
  const navigate = useNavigate();

  const handleClockClick = (e) => {
    if (phase !== 'placing' || currentNumber > 12) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPlacedNumbers(prev => ({ ...prev, [currentNumber]: { x, y } }));

    if (currentNumber === 12) {
      const finalScore = calculateClockScore({ ...placedNumbers, [currentNumber]: { x, y } });
      setScore(finalScore);
      update({ clockScore: finalScore });
      setPhase('done');
      setDone(true);
    } else {
      setCurrentNumber(prev => prev + 1);
    }
  };

  const calculateClockScore = (placed) => {
    let totalError = 0;
    let count = 0;

    for (let i = 1; i <= 12; i++) {
      if (placed[i]) {
        const correct = CORRECT_POSITIONS[i];
        const dx = placed[i].x - correct.x;
        const dy = placed[i].y - correct.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        totalError += Math.min(dist, 200);
        count++;
      }
    }

    if (count === 0) return 0;
    const avgError = totalError / count;
    // 0 error = 100, 100+ error = 20
    const score = Math.round(Math.max(20, 100 - avgError * 0.8));
    return Math.min(100, score);
  };

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6 },
    clockContainer: {
      width: `${CENTER * 2}px`, height: `${CENTER * 2}px`, margin: '0 auto 24px',
      position: 'relative', cursor: phase === 'placing' ? 'crosshair' : 'default',
    },
    currentNum: {
      textAlign: 'center', padding: '16px', background: 'var(--accent-light)',
      borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '1.1rem',
      fontWeight: 600, color: 'var(--accent)',
    },
    instrCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', marginBottom: '24px',
    },
    doneCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
  };

  if (phase === 'instructions') {
    return (
      <div style={s.page}>
        <div style={s.header}>
          <div style={s.phaseLabel}>Task 5 of 7</div>
          <div style={s.title}>🕐 Clock Drawing Test</div>
          <div style={s.instruction}>A classic neurological screening test used to assess visuospatial ability</div>
        </div>
        <div style={s.instrCard}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🕐</div>
          <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '12px' }}>How it works</div>
          <div style={{ color: 'var(--muted)', lineHeight: 1.7, marginBottom: '24px' }}>
            You'll see an empty clock face. Place the numbers 1 through 12 where you think they belong on the clock.
            Click on the clock face to place each number in its correct position.
          </div>
          <button className="btn btn-primary" onClick={() => setPhase('placing')}>
            Start Clock Test
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>✅ Clock Drawing Complete</div></div>
        <div style={{ width: `${CENTER * 2}px`, height: `${CENTER * 2}px`, margin: '0 auto 24px' }}>
          <svg width={CENTER * 2} height={CENTER * 2}>
            <circle cx={CENTER} cy={CENTER} r={CLOCK_RADIUS} fill="var(--card)" stroke="var(--border)" strokeWidth="3" />
            {/* Correct positions (faint) */}
            {Object.entries(CORRECT_POSITIONS).map(([num, pos]) => (
              <text key={`c-${num}`} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central"
                fontSize="14" fill="var(--border)" fontFamily="var(--font-display)" fontWeight="600">
                {num}
              </text>
            ))}
            {/* Placed positions */}
            {Object.entries(placedNumbers).map(([num, pos]) => (
              <g key={`p-${num}`}>
                <circle cx={pos.x} cy={pos.y} r="14" fill="var(--accent-light)" stroke="var(--accent)" strokeWidth="1.5" />
                <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central"
                  fontSize="12" fill="var(--accent)" fontFamily="var(--font-display)" fontWeight="700">
                  {num}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div style={s.doneCard}>
          <div style={s.scoreDisplay}>{score}/100</div>
          <div style={{ color: 'var(--muted)', marginBottom: '24px' }}>
            {score >= 80 ? 'Excellent spatial awareness!' : score >= 50 ? 'Good effort with some spatial deviation.' : 'Noticeable visuospatial difficulty.'}
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/task/speech')}>Continue to Speech Analysis →</button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.phaseLabel}>Task 5 of 7</div>
        <div style={s.title}>🕐 Clock Drawing Test</div>
        <div style={s.instruction}>Click on the clock face to place number {currentNumber}</div>
      </div>

      <div style={s.currentNum}>
        Place number: <strong>{currentNumber}</strong> of 12
      </div>

      <div style={s.clockContainer} onClick={handleClockClick}>
        <svg width={CENTER * 2} height={CENTER * 2}>
          <circle cx={CENTER} cy={CENTER} r={CLOCK_RADIUS} fill="var(--card)" stroke="var(--border)" strokeWidth="3" />
          {/* Tick marks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x1 = CENTER + (CLOCK_RADIUS - 8) * Math.cos(angle);
            const y1 = CENTER + (CLOCK_RADIUS - 8) * Math.sin(angle);
            const x2 = CENTER + CLOCK_RADIUS * Math.cos(angle);
            const y2 = CENTER + CLOCK_RADIUS * Math.sin(angle);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border)" strokeWidth="2" />;
          })}
          {/* Center dot */}
          <circle cx={CENTER} cy={CENTER} r="4" fill="var(--accent)" />
          {/* Placed numbers */}
          {Object.entries(placedNumbers).map(([num, pos]) => (
            <g key={num}>
              <circle cx={pos.x} cy={pos.y} r="14" fill="var(--accent-light)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central"
                fontSize="12" fill="var(--accent)" fontFamily="var(--font-display)" fontWeight="700">
                {num}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
        {12 - Object.keys(placedNumbers).length} numbers remaining
      </div>
    </div>
  );
}
