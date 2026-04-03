import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OfflineProvider } from './context/OfflineContext';
import AuthLayout from './components/layout/AuthLayout';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import OfflineBanner from './components/ui/OfflineBanner';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import ScriptsPage from './pages/ScriptsPage';
import ScriptEditorPage from './pages/ScriptEditorPage';
import NotesPage from './pages/NotesPage';
import NoteEditorPage from './pages/NoteEditorPage';
import SwipeFilePage from './pages/SwipeFilePage';
import SwipeFileDetailPage from './pages/SwipeFileDetailPage';
import HookScorerPage from './pages/HookScorerPage';
import ProfilePage from './pages/ProfilePage';
import InstagramLinkPage from './pages/InstagramLinkPage';
import SubscriptionPage from './pages/SubscriptionPage';

export default function App() {
  return (
    <AuthProvider>
      <OfflineProvider>
        <OfflineBanner />
        <Routes>
          {/* Public auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            {/* Onboarding (no bottom nav) */}
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* Main app with bottom nav */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/scripts" element={<ScriptsPage />} />
              <Route path="/scripts/:id" element={<ScriptEditorPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/notes/:id" element={<NoteEditorPage />} />
              <Route path="/swipe-file" element={<SwipeFilePage />} />
              <Route path="/swipe-file/:id" element={<SwipeFileDetailPage />} />
              <Route path="/hook-scorer" element={<HookScorerPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/instagram" element={<InstagramLinkPage />} />
              <Route path="/subscription" element={<SubscriptionPage />} />
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={
            <div className="flex items-center justify-center min-h-screen bg-surface-secondary">
              <div className="text-center">
                <h1 className="text-6xl font-extrabold text-primary-500 mb-2">404</h1>
                <p className="text-text-secondary">Page not found</p>
              </div>
            </div>
          } />
        </Routes>
      </OfflineProvider>
    </AuthProvider>
  );
}
