import { cn } from '../../utils/cn';

export default function ScoreRing({ score, size = 'md' }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-12 h-12 text-sm', lg: 'w-16 h-16 text-lg' };
  const color = score >= 8 ? 'text-green-500 border-green-500' :
                score >= 5 ? 'text-yellow-500 border-yellow-500' :
                'text-accent-500 border-accent-500';

  const circumference = 2 * Math.PI * 18;
  const progress = (score / 10) * circumference;

  return (
    <div className={cn('relative flex items-center justify-center', sizes[size])}>
      <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" fill="none" stroke="#e5e7eb" strokeWidth="3" />
        <circle
          cx="20" cy="20" r="18" fill="none"
          className={color.includes('green') ? 'stroke-green-500' : color.includes('yellow') ? 'stroke-yellow-500' : 'stroke-accent-500'}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
        />
      </svg>
      <span className={cn('font-bold', color)}>{score}</span>
    </div>
  );
}
