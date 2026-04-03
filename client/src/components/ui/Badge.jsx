import { cn } from '../../utils/cn';

const variants = {
  default: 'bg-surface-tertiary text-text-secondary',
  primary: 'bg-primary-100 text-primary-600',
  accent: 'bg-accent-100 text-accent-600',
  success: 'bg-green-100 text-green-700',
  youtube: 'bg-red-100 text-red-600',
  tiktok: 'bg-gray-900 text-white',
  instagram: 'bg-gradient-to-r from-purple-100 to-pink-100 text-pink-600',
};

export default function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}
