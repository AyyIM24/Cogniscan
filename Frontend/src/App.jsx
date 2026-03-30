import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AssessmentProvider, useAssessment } from './context/AssessmentContext';
import Layout from './components/Layout';
import PageTransition from './components/PageTransition';
import ThreeBackground from './components/ThreeBackground';
import LandingPage from './screens/LandingPage';
import AuthScreen from './screens/AuthScreen';
import PatientDashboard from './screens/PatientDashboard';
import CaregiverDashboard from './screens/CaregiverDashboard';
import DoctorDashboard from './screens/DoctorDashboard';
import AdminDashboard from './screens/AdminDashboard';
import InstructionsScreen from './screens/InstructionsScreen';
import MemoryTask from './screens/MemoryTask';
import ReactionTask from './screens/ReactionTask';
import PatternTask from './screens/PatternTask';
import SpeechTask from './screens/SpeechTask';
import FacialTask from './screens/FacialTask';
import TrailMakingTask from './screens/TrailMakingTask';
import ClockDrawingTask from './screens/ClockDrawingTask';
import ScoringScreen from './screens/ScoringScreen';
import ResultsScreen from './screens/ResultsScreen';
import CaregiverAlert from './screens/CaregiverAlert';
import ProfileScreen from './screens/ProfileScreen';
import HistoryScreen from './screens/HistoryScreen';
import './index.css';

function ProtectedRoute({ children }) {
  const { token } = useAssessment();
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

function RoleRedirect() {
  const { user } = useAssessment();
  if (!user) return <Navigate to="/auth" replace />;
  switch (user.role) {
    case 'Doctor': return <Navigate to="/doctor" replace />;
    case 'Admin': return <Navigate to="/admin" replace />;
    case 'Caregiver': return <Navigate to="/caregiver" replace />;
    default: return <Navigate to="/dashboard" replace />;
  }
}

function TopProgress() {
  const location = useLocation();
  const steps = [
    '/instructions', '/task/memory', '/task/reaction', '/task/pattern',
    '/task/trail', '/task/clock', '/task/speech', '/task/facial', '/scoring'
  ];
  const idx = steps.indexOf(location.pathname);
  if (idx < 0) return null;
  const pct = ((idx + 1) / steps.length) * 100;
  return (
    <div className="top-progress">
      <div className="top-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

function AppRoutes() {
  return (
    <>
    <ThreeBackground />
    <Layout>
      <TopProgress />
      <PageTransition>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthScreen />} />
        <Route path="/home" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />

        {/* Patient routes */}
        <Route path="/dashboard" element={<ProtectedRoute><PatientDashboard /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><HistoryScreen /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />

        {/* Role dashboards */}
        <Route path="/caregiver" element={<ProtectedRoute><CaregiverDashboard /></ProtectedRoute>} />
        <Route path="/caregiver/*" element={<ProtectedRoute><CaregiverDashboard /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/doctor/*" element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />

        {/* Assessment flow */}
        <Route path="/instructions" element={<ProtectedRoute><InstructionsScreen /></ProtectedRoute>} />
        <Route path="/task/memory" element={<ProtectedRoute><MemoryTask /></ProtectedRoute>} />
        <Route path="/task/reaction" element={<ProtectedRoute><ReactionTask /></ProtectedRoute>} />
        <Route path="/task/pattern" element={<ProtectedRoute><PatternTask /></ProtectedRoute>} />
        <Route path="/task/trail" element={<ProtectedRoute><TrailMakingTask /></ProtectedRoute>} />
        <Route path="/task/clock" element={<ProtectedRoute><ClockDrawingTask /></ProtectedRoute>} />
        <Route path="/task/speech" element={<ProtectedRoute><SpeechTask /></ProtectedRoute>} />
        <Route path="/task/facial" element={<ProtectedRoute><FacialTask /></ProtectedRoute>} />

        {/* Results */}
        <Route path="/scoring" element={<ProtectedRoute><ScoringScreen /></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute><ResultsScreen /></ProtectedRoute>} />
        <Route path="/alert" element={<ProtectedRoute><CaregiverAlert /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </PageTransition>
    </Layout>
    </>
  );
}

export default function App() {
  return (
    <AssessmentProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AssessmentProvider>
  );
}
