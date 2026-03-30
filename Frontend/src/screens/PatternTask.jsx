import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

// Large pool of 20+ pattern questions across difficulty levels
const PATTERN_POOL = [
  // Easy: arithmetic sequences
  { seq: '2, 4, 6, 8, ?', options: ['9', '10', '12', '11'], correct: '10' },
  { seq: '5, 10, 15, 20, ?', options: ['30', '22', '25', '24'], correct: '25' },
  { seq: '3, 6, 9, 12, ?', options: ['14', '15', '16', '18'], correct: '15' },
  { seq: '1, 3, 5, 7, ?', options: ['8', '9', '10', '11'], correct: '9' },
  // Medium: multiplication/geometric
  { seq: '2, 4, 8, 16, ?', options: ['24', '32', '20', '28'], correct: '32' },
  { seq: '3, 9, 27, 81, ?', options: ['162', '243', '108', '324'], correct: '243' },
  { seq: '1, 4, 9, 16, ?', options: ['20', '24', '25', '36'], correct: '25' },
  { seq: '1, 1, 2, 3, 5, ?', options: ['6', '7', '8', '10'], correct: '8' },
  // Hard: complex patterns
  { seq: '2, 3, 5, 7, 11, ?', options: ['12', '13', '14', '15'], correct: '13' },
  { seq: '1, 4, 10, 22, ?', options: ['32', '46', '34', '44'], correct: '46' },
  { seq: '0, 1, 1, 2, 3, 5, 8, ?', options: ['11', '12', '13', '15'], correct: '13' },
  { seq: '2, 6, 12, 20, 30, ?', options: ['40', '42', '36', '38'], correct: '42' },
  { seq: '1, 8, 27, 64, ?', options: ['100', '125', '81', '216'], correct: '125' },
  { seq: '4, 7, 12, 19, 28, ?', options: ['38', '39', '37', '35'], correct: '39' },
  { seq: '10, 8, 11, 9, 12, ?', options: ['10', '13', '14', '8'], correct: '10' },
  { seq: '1, 2, 4, 7, 11, ?', options: ['14', '15', '16', '22'], correct: '16' },
  { seq: '100, 95, 85, 70, ?', options: ['60', '55', '50', '45'], correct: '50' },
  { seq: '3, 5, 8, 13, 21, ?', options: ['34', '29', '26', '32'], correct: '34' },
  { seq: '2, 5, 10, 17, 26, ?', options: ['35', '37', '33', '31'], correct: '37' },
  { seq: '1, 3, 7, 15, 31, ?', options: ['47', '55', '63', '48'], correct: '63' },
];

const QUESTIONS_PER_SESSION = 5;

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

export default function PatternTask() {
  const { sessionId, update } = useAssessment();
  const navigate = useNavigate();

  const questions = useMemo(() => {
    const str = sessionId || String(Date.now());
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    const seed = Math.abs(h) + 99; // +99 so different from memory task seed
    return seededShuffle(PATTERN_POOL, seed).slice(0, QUESTIONS_PER_SESSION);
  }, [sessionId]);

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(null);
  const [answers, setAnswers] = useState([]);

  const q = questions[currentQ];

  const handleSelect = (option) => {
    if (feedback) return; // already answered

    const isRight = option === q.correct;
    setSelected(option);
    setFeedback(isRight ? 'correct' : 'wrong');
    if (isRight) setCorrect(c => c + 1);
    setAnswers(a => [...a, { seq: q.seq, selected: option, correct: q.correct, isRight }]);

    setTimeout(() => {
      if (currentQ + 1 >= questions.length) {
        const finalCorrect = correct + (isRight ? 1 : 0);
        const finalScore = Math.round((finalCorrect / questions.length) * 100);
        setScore(finalScore);
        update({ patternScore: finalScore });
        setDone(true);
      } else {
        setCurrentQ(c => c + 1);
        setSelected(null);
        setFeedback(null);
      }
    }, 1200);
  };

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.9rem' },
    progressDots: { display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' },
    dot: (i) => ({
      width: '10px', height: '10px', borderRadius: '50%',
      background: i < currentQ ? 'var(--accent)' : i === currentQ ? 'var(--accent2)' : 'var(--border)',
    }),
    questionCard: {
      textAlign: 'center', padding: '40px 32px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
      marginBottom: '20px', boxShadow: 'var(--shadow-sm)',
    },
    sequence: { fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '8px', letterSpacing: '3px' },
    findNext: { color: 'var(--muted)', fontSize: '0.9rem' },
    optionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '24px' },
    option: (opt) => {
      let bg = 'var(--card)';
      let border = '2px solid var(--border-light)';
      let color = 'var(--text)';
      if (feedback && opt === q.correct) { bg = 'var(--success-bg)'; border = '2px solid var(--success)'; color = 'var(--success)'; }
      else if (feedback === 'wrong' && opt === selected) { bg = 'var(--danger-bg)'; border = '2px solid var(--danger)'; color = 'var(--danger)'; }
      return {
        padding: '16px', borderRadius: 'var(--radius-md)', cursor: feedback ? 'default' : 'pointer',
        fontSize: '1.3rem', fontWeight: 700, fontFamily: 'var(--font-display)',
        textAlign: 'center', background: bg, border, color, transition: 'all 0.2s ease',
      };
    },
    doneCard: {
      textAlign: 'center', padding: '40px', background: 'var(--card)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)',
    },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
    answerList: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' },
    answerItem: (isRight) => ({
      display: 'flex', justifyContent: 'space-between', padding: '10px 14px',
      background: isRight ? 'var(--success-bg)' : 'var(--danger-bg)',
      borderRadius: 'var(--radius-sm)', fontSize: '0.85rem',
    }),
  };

  if (done) {
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>✅ Pattern Test Complete</div></div>
        <div style={s.doneCard}>
          <div style={s.scoreDisplay}>{score}/100</div>
          <div style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            {answers.filter(a => a.isRight).length} of {questions.length} correct
          </div>
          <div style={s.answerList}>
            {answers.map((a, i) => (
              <div key={i} style={s.answerItem(a.isRight)}>
                <span>{a.seq}</span>
                <span style={{ fontWeight: 600 }}>{a.isRight ? '✓' : `✗ (${a.correct})`}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/task/trail')}>Continue to Trail Making →</button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.phaseLabel}>Question {currentQ + 1} of {questions.length}</div>
        <div style={s.title}>🔢 Pattern Recognition</div>
        <div style={s.instruction}>Find the next number in the sequence</div>
      </div>

      <div style={s.progressDots}>
        {questions.map((_, i) => <div key={i} style={s.dot(i)} />)}
      </div>

      <div style={s.questionCard}>
        <div style={s.sequence}>{q.seq}</div>
        <div style={s.findNext}>What comes next?</div>
      </div>

      <div style={s.optionsGrid}>
        {q.options.map((opt) => (
          <div key={opt} style={s.option(opt)} onClick={() => handleSelect(opt)}>
            {opt}
          </div>
        ))}
      </div>

      {feedback && (
        <div style={{ textAlign: 'center', fontWeight: 600, color: feedback === 'correct' ? 'var(--success)' : 'var(--danger)' }}>
          {feedback === 'correct' ? '✅ Correct!' : `❌ Wrong — Answer: ${q.correct}`}
        </div>
      )}
    </div>
  );
}
