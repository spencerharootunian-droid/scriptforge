import { cn } from '../../utils/cn';

const chips = [
  { key: 'write-hook', label: 'Write a hook...' },
  { key: 'revise-script', label: 'Revise this script...' },
  { key: 'make-shorter', label: 'Make it shorter' },
  { key: 'punch-up-cta', label: 'Punch up the CTA' },
];

export default function QuickActionChips({ active, onSelect, disabled }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {chips.map((chip) => (
        <button
          key={chip.key}
          onClick={() => onSelect(active === chip.key ? null : chip.key)}
          disabled={disabled}
          className={cn(
            'whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
            'disabled:opacity-50',
            active === chip.key
              ? 'bg-primary-500 text-white border-primary-500'
              : 'bg-white text-text-secondary border-gray-200 hover:border-primary-300'
          )}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
