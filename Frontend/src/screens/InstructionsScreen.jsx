import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import Tilt3D from '../components/Tilt3D';

export default function InstructionsScreen() {
  const { resetAssessment } = useAssessment();
  const navigate = useNavigate();

  const handleStart = () => {
    resetAssessment();
    navigate('/task/memory');
  };

  const tasks = [
    { icon: '🧠', title: 'Memory Recall', desc: 'Memorize 8 words, complete distraction tasks, then recall them', time: '~2 min', detail: 'Tests short-term and working memory' },
    { icon: '⚡', title: 'Reaction Time', desc: 'Tap the screen as fast as you can when the color changes', time: '~1 min', detail: 'Measures processing speed and alertness' },
    { icon: '🔢', title: 'Pattern Recognition', desc: 'Find the next number in 5 different number sequences', time: '~2 min', detail: 'Evaluates logical reasoning and executive function' },
    { icon: '🔗', title: 'Trail Making', desc: 'Connect numbered circles in order as quickly as possible', time: '~1 min', detail: 'Medical-standard test for sequential processing' },
    { icon: '🕐', title: 'Clock Drawing', desc: 'Place numbers on a clock face in their correct positions', time: '~1 min', detail: 'Classic neurological visuospatial assessment' },
    { icon: '🎙', title: 'Speech Analysis', desc: 'Speak freely while AI analyzes your voice patterns', time: '~1 min', detail: 'Language-agnostic — works in any language' },
    { icon: '👁', title: 'Facial Analysis', desc: 'React to visual stimuli while camera tracks expressions', time: '~1 min', detail: 'Measures emotional responsiveness and expressiveness' },
  ];

  const s = {
    page: { maxWidth: '700px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '32px' },
    title: { fontSize: '1.6rem', fontWeight: 700, marginBottom: '8px' },
    subtitle: { color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.6 },
    statsBar: {
      display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '28px',
      padding: '16px', background: 'var(--card)', borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-light)',
    },
    statItem: { textAlign: 'center' },
    statVal: { fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)' },
    statLabel: { fontSize: '0.75rem', color: 'var(--muted)' },
    taskList: { display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' },
    taskCard: (i) => ({
      display: 'flex', alignItems: 'center', gap: '16px',
      padding: '18px 20px', background: 'var(--card)',
      border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)',
      animation: `fadeInUp 0.4s ease-out ${i * 0.07}s both`,
    }),
    taskIcon: { fontSize: '2rem', width: '44px', textAlign: 'center', flexShrink: 0 },
    taskInfo: { flex: 1 },
    taskTitle: { fontWeight: 600, fontSize: '1rem', marginBottom: '2px' },
    taskDesc: { color: 'var(--muted)', fontSize: '0.82rem', lineHeight: 1.4 },
    taskDetail: { color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 500, marginTop: '2px' },
    taskTime: { fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap' },
    taskNum: {
      width: '24px', height: '24px', borderRadius: '50%', background: 'var(--accent-light)',
      color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
    },
    note: {
      textAlign: 'center', padding: '14px', background: 'var(--accent-light)',
      borderRadius: 'var(--radius-sm)', color: 'var(--accent)', fontSize: '0.85rem',
      marginBottom: '20px', fontWeight: 500,
    },
    privacy: {
      textAlign: 'center', color: 'var(--muted)', fontSize: '0.78rem', marginTop: '16px',
      fontStyle: 'italic',
    },
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>📋 Cognitive Assessment</div>
        <div style={s.subtitle}>
          Complete 7 tasks to generate your AI-powered cognitive health score.
          Each task is designed by neurologists to detect early signs of cognitive decline.
        </div>
      </div>

      <div style={s.statsBar} className="stagger-scale">
        <div style={s.statItem}>
          <div style={s.statVal}>7</div>
          <div style={s.statLabel}>Tasks</div>
        </div>
        <div style={s.statItem}>
          <div style={s.statVal}>~9</div>
          <div style={s.statLabel}>Minutes</div>
        </div>
        <div style={s.statItem}>
          <div style={s.statVal}>3</div>
          <div style={s.statLabel}>Modalities</div>
        </div>
      </div>

      <div style={s.taskList}>
        {tasks.map((t, i) => (
          <Tilt3D key={i} intensity={8}>
          <div style={s.taskCard(i)}>
            <div style={s.taskNum}>{i + 1}</div>
            <div style={s.taskIcon}>{t.icon}</div>
            <div style={s.taskInfo}>
              <div style={s.taskTitle}>{t.title}</div>
              <div style={s.taskDesc}>{t.desc}</div>
              <div style={s.taskDetail}>{t.detail}</div>
            </div>
            <div style={s.taskTime}>{t.time}</div>
          </div>
          </Tilt3D>
        ))}
      </div>

      <div style={s.note}>
        🔀 Questions are randomized each session to ensure clinical accuracy
      </div>

      <button className="btn btn-primary w-full" onClick={handleStart}>
        Begin Assessment →
      </button>

      <div style={s.privacy}>
        🔒 Your data is processed locally. No personal data is stored on external servers.
      </div>
    </div>
  );
}
