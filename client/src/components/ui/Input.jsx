import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

const Input = forwardRef(function Input({ label, error, className, ...props }, ref) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-primary mb-1.5">{label}</label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full bg-surface-tertiary border border-gray-200 rounded-input px-4 py-3 text-text-primary',
          'placeholder:text-text-tertiary',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'transition-all duration-200',
          error && 'border-accent-500 focus:ring-accent-500',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-accent-500">{error}</p>}
    </div>
  );
});

export default Input;
