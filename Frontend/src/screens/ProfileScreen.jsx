import { useState } from 'react';
import { useAssessment } from '../context/AssessmentContext';

export default function ProfileScreen() {
  const { user, update } = useAssessment();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    phone: user?.phone || '',
    medical_history: user?.medical_history || '',
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    update({ user: { ...user, ...form } });
    localStorage.setItem('cogniscan_user', JSON.stringify({ ...user, ...form }));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '24px' },
    card: {
      background: 'var(--card)', border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '20px',
    },
    sectionTitle: { fontWeight: 600, fontSize: '1rem', marginBottom: '16px', color: 'var(--text-secondary)' },
    form: { display: 'flex', flexDirection: 'column', gap: '14px' },
    group: { display: 'flex', flexDirection: 'column' },
    label: { fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '5px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
    saved: {
      background: 'var(--success-bg)', color: 'var(--success)', padding: '12px 16px',
      borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '16px',
    },
    infoRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' },
    infoLabel: { color: 'var(--muted)', fontSize: '0.85rem' },
    infoVal: { fontWeight: 500, fontSize: '0.9rem' },
  };

  return (
    <div style={s.page}>
      <div style={s.title}>👤 Profile Settings</div>

      <div style={s.card} className="animate-scale-in">
        <div style={s.sectionTitle}>Account Information</div>
        <div style={s.infoRow}>
          <span style={s.infoLabel}>Email</span>
          <span style={s.infoVal}>{user?.email}</span>
        </div>
        <div style={s.infoRow}>
          <span style={s.infoLabel}>Role</span>
          <span className="badge badge-role" style={{ alignSelf: 'center' }}>{user?.role}</span>
        </div>
        <div style={{ ...s.infoRow, borderBottom: 'none' }}>
          <span style={s.infoLabel}>Member since</span>
          <span style={s.infoVal}>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
        </div>
      </div>

      {saved && <div style={s.saved}>✅ Profile updated successfully</div>}

      <form onSubmit={handleSave}>
        <div style={{...s.card, animation: 'fadeInUp 0.5s ease-out 0.15s both'}}>
          <div style={s.sectionTitle}>Personal Details</div>
          <div style={s.form}>
            <div style={s.group}>
              <label style={s.label}>Full Name</label>
              <input className="input-field" name="name" value={form.name} onChange={handleChange} />
            </div>
            <div style={s.row}>
              <div style={s.group}>
                <label style={s.label}>Age</label>
                <input className="input-field" type="number" name="age" value={form.age} onChange={handleChange} />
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
              <label style={s.label}>Phone Number</label>
              <input className="input-field" name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div style={{...s.card, animation: 'fadeInUp 0.5s ease-out 0.3s both'}}>
          <div style={s.sectionTitle}>Medical History</div>
          <div style={s.group}>
            <label style={s.label}>Previous conditions, medications, family history</label>
            <textarea
              className="input-field"
              name="medical_history"
              rows={4}
              placeholder="e.g., Type 2 Diabetes, Hypertension, Family history of Alzheimer's"
              value={form.medical_history}
              onChange={handleChange}
              style={{ resize: 'vertical', minHeight: '100px' }}
            />
          </div>
        </div>

        <button className="btn btn-primary w-full" type="submit">Save Profile</button>
      </form>
    </div>
  );
}
