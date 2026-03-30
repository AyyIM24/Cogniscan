import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import Tilt3D from '../components/Tilt3D';

export default function AuthScreen() {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'Patient', age: '', gender: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAssessment();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(''); setSuccess('');
  };

  const redirectByRole = (user) => {
    switch (user.role) {
      case 'Doctor': navigate('/doctor'); break;
      case 'Admin': navigate('/admin'); break;
      case 'Caregiver': navigate('/caregiver'); break;
      default: navigate('/dashboard');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Please fill in all fields'); return; }
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) redirectByRole(result.user);
    else setError(result.error);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.confirm) {
      setError('Please fill in all fields'); return;
    }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    const result = await register(form.name, form.email, form.password, form.role, {
      age: form.age ? parseInt(form.age) : null,
      gender: form.gender || null,
    });
    setLoading(false);
    if (result.success) {
      setSuccess('Account created successfully! Please sign in.');
      setError('');
      setForm(prev => ({ ...prev, name: '', password: '', confirm: '', age: '', gender: '' }));
      setTab('login');
    } else {
      setError(result.error);
    }
  };

  const s = {
    container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
    card: {
      width: '100%', maxWidth: '460px', background: 'var(--card)',
      border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)',
      padding: '44px 36px', boxShadow: 'var(--shadow-lg)', animation: 'scaleIn 0.5s ease-out',
    },
    logo: { fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '4px', color: 'var(--accent)', textAlign: 'center', marginBottom: '4px' },
    subtitle: { textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '28px' },
    tabs: { display: 'flex', gap: '4px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: '4px', marginBottom: '24px' },
    tab: (a) => ({
      flex: 1, padding: '11px', border: 'none', borderRadius: 'var(--radius-sm)',
      fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
      background: a ? 'var(--card)' : 'transparent', color: a ? 'var(--accent)' : 'var(--muted)',
      boxShadow: a ? 'var(--shadow-sm)' : 'none', transition: 'var(--transition)',
    }),
    form: { display: 'flex', flexDirection: 'column', gap: '14px' },
    group: { display: 'flex', flexDirection: 'column' },
    label: { fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '5px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
    error: { background: 'var(--danger-bg)', color: 'var(--danger)', padding: '11px 14px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500 },
    success: { background: 'var(--success-bg)', color: 'var(--success)', padding: '11px 14px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500 },
    link: { textAlign: 'center', marginTop: '16px', fontSize: '0.88rem', color: 'var(--muted)' },
    linkBtn: { background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.88rem', textDecoration: 'underline', padding: 0 },
    features: { display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '20px' },
    featureChip: { padding: '4px 10px', background: 'var(--surface)', borderRadius: '100px', fontSize: '0.7rem', color: 'var(--muted)' },
  };

  return (
    <div style={s.container}>
      <Tilt3D intensity={6}>
      <div style={s.card}>
        <div style={{ textAlign: 'center', fontSize: '2.8rem', marginBottom: '12px' }}>🧠</div>
        <div style={s.logo}>COGNISCAN</div>
        <div style={s.subtitle}>AI-Powered Early Cognitive Decline Detection</div>

        <div style={s.tabs}>
          <button style={s.tab(tab === 'login')} onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
          <button style={s.tab(tab === 'register')} onClick={() => { setTab('register'); setError(''); }}>Register</button>
        </div>

        {error && <div style={s.error}>{error}</div>}
        {success && <div style={s.success}>✅ {success}</div>}

        {tab === 'login' ? (
          <form style={s.form} onSubmit={handleLogin}>
            <div style={s.group}>
              <label style={s.label}>Email Address</label>
              <input className="input-field" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
            </div>
            <div style={s.group}>
              <label style={s.label}>Password</label>
              <input className="input-field" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ marginTop: '6px' }}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            <div style={s.link}>
              Don't have an account? <button type="button" style={s.linkBtn} onClick={() => setTab('register')}>Register</button>
            </div>
          </form>
        ) : (
          <form style={s.form} onSubmit={handleRegister}>
            <div style={s.group}>
              <label style={s.label}>Full Name</label>
              <input className="input-field" type="text" name="name" placeholder="Ramesh Kumar" value={form.name} onChange={handleChange} />
            </div>
            <div style={s.group}>
              <label style={s.label}>Email Address</label>
              <input className="input-field" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
            </div>
            <div style={s.row}>
              <div style={s.group}>
                <label style={s.label}>Password</label>
                <input className="input-field" type="password" name="password" placeholder="••••••" value={form.password} onChange={handleChange} />
              </div>
              <div style={s.group}>
                <label style={s.label}>Confirm Password</label>
                <input className="input-field" type="password" name="confirm" placeholder="••••••" value={form.confirm} onChange={handleChange} />
              </div>
            </div>
            <div style={s.row}>
              <div style={s.group}>
                <label style={s.label}>Age</label>
                <input className="input-field" type="number" name="age" placeholder="72" value={form.age} onChange={handleChange} />
              </div>
              <div style={s.group}>
                <label style={s.label}>Gender</label>
                <select className="select-field" name="gender" value={form.gender} onChange={handleChange}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div style={s.group}>
              <label style={s.label}>Role</label>
              <select className="select-field" name="role" value={form.role} onChange={handleChange}>
                <option value="Patient">Patient</option>
                <option value="Caregiver">Caregiver</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ marginTop: '6px' }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            <div style={s.link}>
              Already have an account? <button type="button" style={s.linkBtn} onClick={() => setTab('login')}>Sign In</button>
            </div>
          </form>
        )}

        <div style={s.features}>
          {['Memory Tests', 'Reaction Time', 'Speech Analysis', 'Facial Analysis', 'AI Scoring'].map(f => (
            <span key={f} style={s.featureChip}>{f}</span>
          ))}
        </div>
      </div>
      </Tilt3D>
    </div>
  );
}
