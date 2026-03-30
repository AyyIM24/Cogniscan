import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { token } = useAssessment();
  const [visible, setVisible] = useState(false);

  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  // If logged in, skip to dashboard
  if (token) return null;

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* 3D Three.js background is now global — no canvas needed here */}

      <div style={{
        position: 'relative', zIndex: 1, minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', textAlign: 'center',
      }}>
        {/* Logo with 3D float */}
        <div style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1) perspective(600px) rotateX(0deg)' : 'translateY(-40px) scale(0.7) perspective(600px) rotateX(15deg)',
          transition: 'all 1s cubic-bezier(0.4, 0, 0.2, 1)',
          marginBottom: '16px',
        }}>
          <div style={{
            width: '110px', height: '110px', borderRadius: '30px',
            background: 'linear-gradient(135deg, #5B3A29, #8B5E3C, #A0522D)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 20px 60px rgba(91, 58, 41, 0.4), 0 0 40px rgba(139, 94, 60, 0.15)',
            animation: 'float 3s ease-in-out infinite',
            transformStyle: 'preserve-3d',
          }}>
            <span style={{ fontSize: '3.2rem', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}>🧠</span>
          </div>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: '2.8rem', fontWeight: 700,
            letterSpacing: '8px', color: 'var(--accent)',
            textShadow: '0 2px 10px rgba(91, 58, 41, 0.15)',
          }}>COGNISCAN</div>
        </div>

        {/* Tagline with 3D entrance */}
        <div style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) perspective(800px) rotateX(0deg)' : 'translateY(30px) perspective(800px) rotateX(-8deg)',
          transition: 'all 0.9s cubic-bezier(0.4, 0, 0.2, 1) 0.3s',
          marginBottom: '32px', maxWidth: '580px',
        }}>
          <h1 style={{
            fontSize: '1.7rem', fontWeight: 600, lineHeight: 1.4,
            color: 'var(--text)', marginBottom: '12px',
          }}>
            AI-Powered Early Cognitive Decline Detection
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7 }}>
            Multimodal screening system combining cognitive tasks, speech analysis,
            and facial expression analysis to detect early signs of Alzheimer's & dementia.
          </p>
        </div>

        {/* Feature chips with 3D hover */}
        <div style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.5s',
          display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center',
          marginBottom: '40px', perspective: '600px',
        }}>
          {[
            { icon: '🧠', label: '5 Cognitive Tasks' },
            { icon: '🎙', label: 'Speech Analysis' },
            { icon: '👁', label: 'Facial Expression AI' },
            { icon: '🌐', label: 'Language Agnostic' },
            { icon: '🔒', label: 'HIPAA Compliant' },
            { icon: '📊', label: 'Medical-Grade Reports' },
          ].map((f, i) => (
            <div key={i} style={{
              padding: '10px 20px',
              background: 'rgba(254, 252, 247, 0.8)',
              backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(212, 201, 181, 0.5)',
              borderRadius: '100px', fontSize: '0.88rem', fontWeight: 500,
              color: 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', gap: '8px',
              boxShadow: '0 4px 12px rgba(91, 58, 41, 0.06)',
              transition: 'all 0.3s ease',
              cursor: 'default',
              animation: `fadeInUp 0.5s ease-out ${0.6 + i * 0.08}s both`,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) translateZ(10px) scale(1.05)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(91,58,41,0.12)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(91,58,41,0.06)'; }}
            >
              <span style={{ fontSize: '1rem' }}>{f.icon}</span> {f.label}
            </div>
          ))}
        </div>

        {/* CTA with 3D press */}
        <div style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.9)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.7s',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
        }}>
          <button
            className="btn btn-primary"
            style={{
              padding: '18px 56px', fontSize: '1.15rem', letterSpacing: '1px',
              boxShadow: '0 12px 35px rgba(91, 58, 41, 0.3)',
            }}
            onClick={() => navigate('/auth')}
          >
            Get Started →
          </button>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Free screening • No installation needed
          </span>
        </div>

        {/* Stats with 3D float */}
        <div style={{
          opacity: visible ? 1 : 0, transition: 'opacity 1s ease 1s',
          display: 'flex', gap: '48px', marginTop: '60px',
          perspective: '500px',
        }}>
          {[
            { val: '7', label: 'Assessment Tasks', icon: '📋' },
            { val: '3', label: 'AI Modalities', icon: '🤖' },
            { val: '<5min', label: 'Test Duration', icon: '⏱' },
          ].map((s, i) => (
            <div key={i} style={{
              textAlign: 'center',
              padding: '16px 20px',
              background: 'rgba(254, 252, 247, 0.7)',
              backdropFilter: 'blur(10px)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(212, 201, 181, 0.3)',
              animation: `scaleIn 0.5s ease-out ${1.2 + i * 0.15}s both`,
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px) rotateY(5deg)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}
            >
              <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{s.icon}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent)' }}>{s.val}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
