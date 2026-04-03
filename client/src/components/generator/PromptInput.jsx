import { useState } from 'react';
import { cn } from '../../utils/cn';

export default function PromptInput({ onSend, disabled, placeholder }) {
  const [text, setText] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <div className="flex-1 relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder={placeholder || "I wanna make a video about..."}
          disabled={disabled}
          rows={1}
          className={cn(
            'w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 pr-12 text-sm text-text-primary',
            'placeholder:text-text-tertiary resize-none',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
            'disabled:opacity-50',
            'max-h-32 overflow-y-auto'
          )}
          style={{ minHeight: '48px' }}
        />
      </div>
      <button
        type="submit"
        disabled={!text.trim() || disabled}
        className={cn(
          'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all',
          text.trim() && !disabled
            ? 'gradient-primary text-white'
            : 'bg-gray-200 text-text-tertiary'
        )}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
        </svg>
      </button>
    </form>
  );
}
