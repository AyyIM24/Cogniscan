import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

// Trail Making Test: connect numbers in order as fast as possible
const GRID_SIZE = 400;

function generateNodes(count = 10) {
  const nodes = [];
  const margin = 40;
  for (let i = 1; i <= count; i++) {
    let x, y, overlap;
    let attempts = 0;
    do {
      x = margin + Math.random() * (GRID_SIZE - 2 * margin);
      y = margin + Math.random() * (GRID_SIZE - 2 * margin);
      overlap = nodes.some(n => Math.hypot(n.x - x, n.y - y) < 50);
      attempts++;
    } while (overlap && attempts < 100);
    nodes.push({ id: i, x, y });
  }
  return nodes;
}

export default function TrailMakingTask() {
  const [nodes] = useState(() => generateNodes(10));
  const [currentTarget, setCurrentTarget] = useState(1);
  const [connected, setConnected] = useState([]);
  const [lines, setLines] = useState([]);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(null);
  const [errorFlash, setErrorFlash] = useState(null);
  const { update } = useAssessment();
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!startTime) setStartTime(Date.now());
  }, []);

  const handleNodeClick = (nodeId) => {
    if (done) return;

    if (nodeId === currentTarget) {
      const newConnected = [...connected, nodeId];
      setConnected(newConnected);

      if (newConnected.length > 1) {
        const prev = nodes.find(n => n.id === newConnected[newConnected.length - 2]);
        const curr = nodes.find(n => n.id === nodeId);
        setLines(l => [...l, { x1: prev.x, y1: prev.y, x2: curr.x, y2: curr.y }]);
      }

      if (nodeId === nodes.length) {
        const elapsed = (Date.now() - startTime) / 1000;
        const finalScore = calculateTrailScore(elapsed, errors);
        setScore(finalScore);
        setEndTime(Date.now());
        setDone(true);
        update({ trailScore: finalScore });
      } else {
        setCurrentTarget(prev => prev + 1);
      }
    } else {
      setErrors(prev => prev + 1);
      setErrorFlash(nodeId);
      setTimeout(() => setErrorFlash(null), 500);
    }
  };

  const calculateTrailScore = (timeSec, errCount) => {
    let score = 100;
    // Time penalty: >30s starts losing points
    if (timeSec > 30) score -= Math.min(40, (timeSec - 30) * 1.5);
    if (timeSec > 60) score -= 20;
    // Error penalty
    score -= errCount * 8;
    return Math.round(Math.max(0, Math.min(100, score)));
  };

  const elapsed = startTime ? ((done ? endTime : Date.now()) - startTime) / 1000 : 0;

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6 },
    statsRow: { display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '20px' },
    stat: { textAlign: 'center' },
    statVal: { fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    statLabel: { fontSize: '0.75rem', color: 'var(--muted)' },
    svgContainer: {
      width: '100%', maxWidth: `${GRID_SIZE}px`, margin: '0 auto 24px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
      boxShadow: 'var(--shadow-md)', overflow: 'hidden',
    },
    doneCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
  };

  if (done) {
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>✅ Trail Making Complete</div></div>
        <div style={s.doneCard}>
          <div style={s.scoreDisplay}>{score}/100</div>
          <div style={{ color: 'var(--muted)', marginBottom: '8px' }}>Time: {elapsed.toFixed(1)}s • Errors: {errors}</div>
          <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
            {score >= 80 ? 'Excellent trail navigation!' : score >= 50 ? 'Good performance with some hesitation.' : 'Noticeable difficulty with sequential processing.'}
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/task/clock')}>Continue to Clock Drawing →</button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.phaseLabel}>Task 4 of 7</div>
        <div style={s.title}>🔗 Trail Making Test</div>
        <div style={s.instruction}>Click the circles in order from 1 to {nodes.length} as quickly as you can</div>
      </div>

      <div style={s.statsRow}>
        <div style={s.stat}>
          <div style={s.statVal}>{elapsed.toFixed(1)}s</div>
          <div style={s.statLabel}>Time</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: 'var(--accent)' }}>{currentTarget}/{nodes.length}</div>
          <div style={s.statLabel}>Progress</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: errors > 0 ? 'var(--danger)' : 'var(--success)' }}>{errors}</div>
          <div style={s.statLabel}>Errors</div>
        </div>
      </div>

      <div style={s.svgContainer}>
        <svg width={GRID_SIZE} height={GRID_SIZE} viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}>
          {lines.map((l, i) => (
            <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="var(--accent)" strokeWidth="2" strokeDasharray="6,3" />
          ))}
          {nodes.map(node => {
            const isConnected = connected.includes(node.id);
            const isTarget = node.id === currentTarget;
            const isError = errorFlash === node.id;
            let fill = 'var(--surface)';
            let stroke = 'var(--border)';
            let textColor = 'var(--text)';
            if (isConnected) { fill = 'var(--success-bg)'; stroke = 'var(--success)'; textColor = 'var(--success)'; }
            if (isTarget) { fill = 'var(--accent-light)'; stroke = 'var(--accent)'; textColor = 'var(--accent)'; }
            if (isError) { fill = 'var(--danger-bg)'; stroke = 'var(--danger)'; textColor = 'var(--danger)'; }

            return (
              <g key={node.id} onClick={() => handleNodeClick(node.id)} style={{ cursor: 'pointer' }}>
                <circle cx={node.x} cy={node.y} r="20" fill={fill} stroke={stroke} strokeWidth="2"
                  style={{ transition: 'all 0.2s ease' }} />
                <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="central"
                  fontSize="14" fontWeight="700" fill={textColor} fontFamily="var(--font-display)"
                  style={{ pointerEvents: 'none' }}>
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
