import { cn } from '../../utils/cn';

export default function Card({ children, className, onClick, ...props }) {
  return (
    <div
      className={cn(
        'bg-white rounded-card shadow-card p-4 transition-shadow',
        onClick && 'cursor-pointer hover:shadow-card-hover',
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}
