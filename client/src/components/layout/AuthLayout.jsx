import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';

export default function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-text-primary">
            Script<span className="text-primary-500">Forge</span>
          </h1>
          <p className="mt-2 text-text-secondary">AI-powered video script writing</p>
        </div>
        <div className="bg-white rounded-card shadow-card p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
