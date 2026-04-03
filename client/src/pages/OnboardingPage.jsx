import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import client from '../api/client';

const steps = [
  {
    title: 'Turn any idea into a viral video script',
    description: 'Just describe your video idea and ScriptForge AI writes a scroll-stopping script with hook, body, and CTA.',
    icon: (
      <svg className="w-16 h-16 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      </svg>
    ),
  },
  {
    title: 'The Cursor for Content Creation',
    description: 'Edit scripts in a beautiful doc editor. Auto-saves, folders, and search — everything a creator needs.',
    icon: (
      <svg className="w-16 h-16 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Copy viral hooks and scripts from any video',
    description: 'Paste a TikTok, Instagram, or YouTube link. We extract the transcript, hook, and tell you exactly why it went viral.',
    icon: (
      <svg className="w-16 h-16 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
    ),
  },
  {
    title: 'ScriptForge continuously learns about you',
    description: 'Your Content DNA profile captures your voice, style, and hooks. Every script gets better because it sounds like YOU.',
    icon: (
      <svg className="w-16 h-16 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  async function handleFinish() {
    try {
      await client.put('/auth/me', { onboarding_completed: true });
    } catch { /* ignore */ }
    navigate('/');
  }

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === step ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-6">{current.icon}</div>

        {/* Text */}
        <h1 className="text-2xl font-extrabold text-text-primary mb-3 leading-tight">
          {current.title}
        </h1>
        <p className="text-text-secondary mb-8 leading-relaxed">
          {current.description}
        </p>

        {/* Action */}
        <Button
          onClick={isLast ? handleFinish : () => setStep(step + 1)}
          className="w-full"
          size="lg"
        >
          {isLast ? 'Start Now' : 'Continue'}
        </Button>

        {!isLast && (
          <button
            onClick={handleFinish}
            className="mt-3 text-sm text-text-tertiary hover:text-text-secondary"
          >
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
