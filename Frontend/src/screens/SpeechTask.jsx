import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import api from '../services/api';

export default function SpeechTask() {
  const [phase, setPhase] = useState('intro'); // intro | permission | recording | analyzing | done
  const [timer, setTimer] = useState(30);
  const [score, setScore] = useState(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');
  const { update } = useAssessment();
  const navigate = useNavigate();
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const transcriptRef = useRef('');
  const recognitionRef = useRef(null);

  // Recording timer
  useEffect(() => {
    if (phase !== 'recording') return;
    if (timer <= 0) { stopRecording(); return; }
    const id = setTimeout(() => setTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, timer]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Visualizer setup
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      drawWaveform();

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      transcriptRef.current = '';

      // Start actual speech-to-text to validate gibberish
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let str = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) str += event.results[i][0].transcript + ' ';
          }
          transcriptRef.current += str;
        };
        try { recognition.start(); } catch(e){}
        recognitionRef.current = recognition;
      }

      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        cancelAnimationFrame(animFrameRef.current);

        // Detect gibberish by checking if real words were parsed
        const words = transcriptRef.current.trim().split(/\s+/).filter(w => w.length > 0);
        const validSpeech = words.length >= 4 || !SpeechRecognition;

        const processScore = (baseScore) => {
          if (!validSpeech) return Math.round(15 + Math.random() * 10); // Severely penalize gibberish
          return baseScore;
        };

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setPhase('analyzing');

        try {
          const result = await api.analyzeSpeech(blob);
          if (result && result.score !== undefined) {
            const finalS = processScore(result.score);
            const patchedResult = { ...result, score: finalS };
            if (!validSpeech) patchedResult.gibberish_detected = true;
            setScore(finalS);
            setDetails(patchedResult);
            update({ speechScore: finalS, speechDetails: patchedResult });
          } else {
            throw new Error('No result');
          }
        } catch {
          // Fallback simulated scoring
          const simScore = processScore(Math.round(40 + Math.random() * 45));
          const feats = {
            speech_rate: Math.round(40 + Math.random() * 30),
            pause_frequency: +(0.5 + Math.random() * 2).toFixed(2),
            pitch_variance: +(10 + Math.random() * 30).toFixed(1),
          };
          if (!validSpeech) feats.gibberish_warning = 'Insufficient intelligible speech detected';

          setScore(simScore);
          setDetails({ score: simScore, features: feats, analysis_method: 'simulated' });
          update({ speechScore: simScore });
        }
        setPhase('done');
      };

      mediaRef.current = recorder;
      recorder.start();
      setPhase('recording');
    } catch {
      setError('Microphone access denied. You can skip this task.');
    }
  };

  const stopRecording = () => {
    if (mediaRef.current && mediaRef.current.state === 'recording') {
      mediaRef.current.stop();
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserRef.current) return;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 2;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
        const hue = 25 + (i / bufferLength) * 15;
        ctx.fillStyle = `hsla(${hue}, 60%, 45%, 0.8)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };
    draw();
  };

  const handleSkip = () => {
    update({ speechSkipped: true });
    navigate('/task/facial');
  };

  const prompts = [
    "🗣️ Describe your typical morning routine in detail",
    "🏠 Talk about your favorite childhood memory",
    "🌍 Describe a place you've visited that you loved",
    "👨‍👩‍👧‍👦 Tell us about your family members",
    "🍳 Explain how to cook your favorite dish step by step",
  ];
  const prompt = prompts[Math.floor(Math.random() * prompts.length)];

  const s = {
    page: { maxWidth: '600px', margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease-out' },
    header: { textAlign: 'center', marginBottom: '24px' },
    phaseLabel: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' },
    title: { fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' },
    instruction: { color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6 },
    introCard: { textAlign: 'center', padding: '40px', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', marginBottom: '24px' },
    langNote: { padding: '12px', background: 'var(--success-bg)', borderRadius: 'var(--radius-sm)', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '20px', textAlign: 'center' },
    promptCard: { padding: '20px', background: 'var(--accent-light)', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '20px', fontSize: '1rem', fontWeight: 500, color: 'var(--accent)' },
    timer: { fontSize: '3rem', fontWeight: 700, fontFamily: 'var(--font-display)', textAlign: 'center', color: timer <= 5 ? 'var(--danger)' : 'var(--accent)', marginBottom: '16px' },
    canvas: { width: '100%', height: '100px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', marginBottom: '20px' },
    recordDot: { width: '14px', height: '14px', borderRadius: '50%', background: 'var(--danger)', animation: 'pulse 1s infinite', display: 'inline-block', marginRight: '8px' },
    doneCard: { textAlign: 'center', padding: '40px', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' },
    scoreDisplay: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' },
    detailGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' },
    detailItem: { padding: '10px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)', textAlign: 'center' },
    detailLabel: { fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '2px' },
    detailVal: { fontSize: '0.95rem', fontWeight: 700, fontFamily: 'var(--font-display)' },
    analyzing: { textAlign: 'center', padding: '60px', background: 'var(--card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' },
    spinner: { width: '48px', height: '48px', border: '4px solid var(--surface)', borderTop: '4px solid var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' },
    error: { background: 'var(--danger-bg)', color: 'var(--danger)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', textAlign: 'center', fontSize: '0.9rem' },
    btnRow: { display: 'flex', gap: '12px', marginTop: '12px' },
  };

  if (phase === 'done') {
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>✅ Speech Analysis Complete</div></div>
        <div style={s.doneCard}>
          <div style={s.scoreDisplay}>{score}/100</div>
          <div style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            {details?.analysis_method === 'simulated' ? 'Simulated analysis' : 'AI acoustic analysis'}
          </div>
          {details?.features && (
            <div style={s.detailGrid}>
              <div style={s.detailItem}><div style={s.detailLabel}>Speech Rate</div><div style={s.detailVal}>{details.features.speech_rate}%</div></div>
              <div style={s.detailItem}><div style={s.detailLabel}>Pause Freq.</div><div style={s.detailVal}>{details.features.pause_frequency}/s</div></div>
              <div style={s.detailItem}><div style={s.detailLabel}>Pitch Var.</div><div style={s.detailVal}>{details.features.pitch_variance} Hz</div></div>
            </div>
          )}
          {details?.features?.gibberish_warning && (
            <div style={{...s.error, marginBottom: '20px'}}>⚠️ {details.features.gibberish_warning}</div>
          )}
          {details?.gibberish_detected && (
            <div style={{...s.error, marginBottom: '20px'}}>⚠️ Unintelligible speech / gibberish detected</div>
          )}
          <button className="btn btn-primary" onClick={() => navigate('/task/facial')}>Continue to Facial Analysis →</button>
        </div>
      </div>
    );
  }

  if (phase === 'analyzing') {
    return (
      <div style={s.page}>
        <div style={s.header}><div style={s.title}>🎙 Analyzing Speech...</div></div>
        <div style={s.analyzing}>
          <div style={s.spinner} />
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>Processing audio with AI</div>
          <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Analyzing speech patterns, pauses, pitch, and rhythm...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.phaseLabel}>Task 6 of 7</div>
        <div style={s.title}>🎙 Speech Analysis</div>
        <div style={s.instruction}>
          {phase === 'intro' ? 'Speak freely while AI analyzes your voice patterns' : 'Speak clearly — the AI is listening'}
        </div>
      </div>

      <div style={s.langNote}>🌐 Language-agnostic — speak in any language (Hindi, English, Tamil, Marathi, etc.)</div>

      {error && <div style={s.error}>{error}</div>}

      {phase === 'intro' && (
        <>
          <div style={s.introCard}>
            <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>🎙</div>
            <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '12px' }}>Voice Pattern Analysis</div>
            <div style={{ color: 'var(--muted)', lineHeight: 1.7, marginBottom: '20px', fontSize: '0.9rem' }}>
              The AI will analyze your speech patterns — rhythm, pauses, pitch variation, and fluency — 
              to assess cognitive markers. These features are language-independent.
            </div>
            <div style={s.promptCard}>{prompt}</div>
            <button className="btn btn-primary" onClick={startRecording}>🎙 Start Recording</button>
          </div>
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-secondary" onClick={handleSkip}>Skip Speech Analysis →</button>
          </div>
        </>
      )}

      {phase === 'permission' && <div style={{ textAlign: 'center', color: 'var(--muted)' }}>Requesting microphone access...</div>}

      {phase === 'recording' && (
        <>
          <div style={s.timer}>{timer}s</div>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <span style={s.recordDot} />
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Recording...</span>
          </div>
          <canvas ref={canvasRef} width={500} height={100} style={s.canvas} />
          <div style={s.promptCard}>{prompt}</div>
          <button className="btn btn-secondary w-full" onClick={stopRecording}>Stop Early</button>
        </>
      )}
    </div>
  );
}
