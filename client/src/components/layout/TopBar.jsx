import { useNavigate } from 'react-router-dom';
import { cn } from '../../utils/cn';

export default function TopBar({ title, back, action, className }) {
  const navigate = useNavigate();

  return (
    <header className={cn('sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100', className)}>
      <div className="max-w-lg mx-auto flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          {back && (
            <button onClick={() => navigate(-1)} className="text-text-secondary hover:text-text-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <h1 className="text-lg font-bold text-text-primary">{title}</h1>
        </div>
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
