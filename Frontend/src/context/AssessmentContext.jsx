import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const AssessmentContext = createContext(null);

export function useAssessment() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) throw new Error('useAssessment must be used within AssessmentProvider');
  return ctx;
}

const INITIAL_STATE = {
  user: null,
  token: null,
  patientName: '',
  patientAge: '',
  memoryScore: null,
  reactionScore: null,
  patternScore: null,
  trailScore: null,
  clockScore: null,
  cognitiveScore: null,
  speechScore: null,
  facialScore: null,
  speechDetails: null,
  facialDetails: null,
  finalScore: null,
  riskLevel: null,
  speechSkipped: false,
  facialSkipped: false,
  sessionId: null,
  testVariant: 0,
  assessmentHistory: [],
};

export function AssessmentProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('cogniscan_token');
    const savedUser = localStorage.getItem('cogniscan_user');
    if (saved && savedUser) {
      return { ...INITIAL_STATE, token: saved, user: JSON.parse(savedUser) };
    }
    return INITIAL_STATE;
  });

  const update = useCallback((partial) => {
    setState(prev => ({ ...prev, ...partial }));
  }, []);

  // Auth — tries backend first, falls back to local
  const localLogin = (email, password) => {
    const mockUsers = [
      { id: '1', name: 'Admin User', email: 'admin@cogniscan.app', password: 'admin123', role: 'Admin' },
      { id: '2', name: 'Dr. Sharma', email: 'doctor@cogniscan.app', password: 'doctor123', role: 'Doctor' },
    ];
    const found = mockUsers.find(u => u.email === email && u.password === password);
    if (found) {
      const token = 'local_jwt_' + Date.now();
      const user = { id: found.id, name: found.name, email: found.email, role: found.role };
      localStorage.setItem('cogniscan_token', token);
      localStorage.setItem('cogniscan_user', JSON.stringify(user));
      setState(prev => ({ ...prev, token, user }));
      return { success: true, user };
    }
    const registered = JSON.parse(localStorage.getItem('cogniscan_registered') || '[]');
    const regUser = registered.find(u => u.email === email && u.password === password);
    if (regUser) {
      const token = 'local_jwt_' + Date.now();
      const user = { id: regUser.id, name: regUser.name, email: regUser.email, role: regUser.role };
      localStorage.setItem('cogniscan_token', token);
      localStorage.setItem('cogniscan_user', JSON.stringify(user));
      setState(prev => ({ ...prev, token, user }));
      return { success: true, user };
    }
    return { success: false, error: 'Invalid email or password' };
  };

  const localRegister = (name, email, password, role, extra) => {
    const registered = JSON.parse(localStorage.getItem('cogniscan_registered') || '[]');
    if (registered.find(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }
    registered.push({ id: 'u_' + Date.now(), name, email, password, role, ...extra });
    localStorage.setItem('cogniscan_registered', JSON.stringify(registered));
    return { success: true };
  };

  const login = useCallback(async (email, password) => {
    try {
      const result = await api.login({ email, password });
      // null means backend is down — use local fallback
      if (result === null) return localLogin(email, password);
      if (result.success) {
        localStorage.setItem('cogniscan_token', result.token);
        localStorage.setItem('cogniscan_user', JSON.stringify(result.user));
        setState(prev => ({ ...prev, token: result.token, user: result.user }));
        return { success: true, user: result.user };
      }
      return { success: false, error: result?.detail || 'Login failed' };
    } catch (err) {
      return localLogin(email, password);
    }
  }, []);

  const register = useCallback(async (name, email, password, role, extra = {}) => {
    try {
      const result = await api.register({ name, email, password, role, ...extra });
      // null means backend is down — use local fallback
      if (result === null) return localRegister(name, email, password, role, extra);
      if (result.success) return { success: true };
      return { success: false, error: result?.detail || 'Registration failed' };
    } catch (err) {
      return localRegister(name, email, password, role, extra);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cogniscan_token');
    localStorage.removeItem('cogniscan_user');
    setState(INITIAL_STATE);
  }, []);

  // User-scoped storage keys
  const historyKey = (userId) => `cogniscan_history_${userId || 'anon'}`;
  const allHistoryKeys = () => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('cogniscan_history_')) keys.push(key);
    }
    return keys;
  };

  // Sync methods for dashboard rendering (no async)
  const getAllUsersSync = useCallback(() => {
    const registered = JSON.parse(localStorage.getItem('cogniscan_registered') || '[]');
    return registered.map(({ password, ...u }) => u);
  }, []);

  const getAllUsers = useCallback(async () => {
    try {
      const result = await api.getUsers();
      if (result) return result;
    } catch {}
    return getAllUsersSync();
  }, []);

  // Scoring
  const calculateCognitiveScore = useCallback((memory, reaction, pattern, trail, clock) => {
    const m = memory || 0, r = reaction || 0, p = pattern || 0, t = trail || 0, c = clock || 0;
    return Math.round(m * 0.25 + r * 0.20 + p * 0.20 + t * 0.20 + c * 0.15);
  }, []);

  const calculateFinalScore = useCallback((cognitive, speech, facial, speechSkipped, facialSkipped) => {
    let total = 0, weightSum = 0;
    total += cognitive * 0.40; weightSum += 0.40;
    if (!speechSkipped && speech !== null) { total += speech * 0.35; weightSum += 0.35; }
    if (!facialSkipped && facial !== null) { total += facial * 0.25; weightSum += 0.25; }
    if (weightSum === 0) return 0;
    return Math.round(total / weightSum);
  }, []);

  const getRiskLevel = useCallback((score) => {
    if (score >= 80) return 'Low';
    if (score >= 50) return 'Medium';
    return 'High';
  }, []);

  const getRiskColor = useCallback((level) => {
    switch (level) {
      case 'Low': return 'var(--success)';
      case 'Medium': return 'var(--warning)';
      case 'High': return 'var(--danger)';
      default: return 'var(--muted)';
    }
  }, []);

  // User-scoped history: data isolation per user
  const saveAssessment = useCallback(async (assessment) => {
    try {
      await api.saveAssessment(assessment);
    } catch {}
    const uid = state.user?.id || state.user?.email || 'anon';
    const key = `cogniscan_history_${uid}`;
    const history = JSON.parse(localStorage.getItem(key) || '[]');
    history.unshift({ ...assessment, userId: uid, date: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(history));
    setState(prev => ({ ...prev, assessmentHistory: history }));
  }, [state.user]);

  // Sync version: current user's history only
  const getAssessmentHistorySync = useCallback(() => {
    const uid = state.user?.id || state.user?.email || 'anon';
    return JSON.parse(localStorage.getItem(`cogniscan_history_${uid}`) || '[]');
  }, [state.user]);

  // Sync version: ALL assessments across all users (for Doctor/Admin)
  const getAllAssessmentHistorySync = useCallback(() => {
    const allHistory = [];
    const keys = allHistoryKeys();
    keys.forEach(key => {
      try {
        const items = JSON.parse(localStorage.getItem(key) || '[]');
        allHistory.push(...items);
      } catch {}
    });
    allHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
    return allHistory;
  }, []);

  const getAssessmentHistory = useCallback(async () => {
    try {
      const result = await api.getHistory();
      if (result && result.length) return result;
    } catch {}
    return getAssessmentHistorySync();
  }, [state.user]);

  const resetAssessment = useCallback(() => {
    const variant = Math.floor(Math.random() * 5);
    setState(prev => ({
      ...prev,
      memoryScore: null, reactionScore: null, patternScore: null,
      trailScore: null, clockScore: null,
      cognitiveScore: null, speechScore: null, facialScore: null,
      speechDetails: null, facialDetails: null,
      finalScore: null, riskLevel: null,
      speechSkipped: false, facialSkipped: false,
      sessionId: 'session_' + Date.now(),
      testVariant: variant,
    }));
  }, []);

  return (
    <AssessmentContext.Provider value={{
      ...state,
      update, login, register, logout,
      getAllUsers, getAllUsersSync,
      calculateCognitiveScore, calculateFinalScore,
      getRiskLevel, getRiskColor,
      saveAssessment, getAssessmentHistory, getAssessmentHistorySync,
      getAllAssessmentHistorySync,
      resetAssessment,
    }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export default AssessmentContext;
