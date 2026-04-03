export default function AutoSaveIndicator({ status }) {
  const labels = {
    saved: 'Saved',
    saving: 'Saving...',
    error: 'Save failed',
    idle: '',
  };

  const colors = {
    saved: 'text-green-500',
    saving: 'text-text-tertiary',
    error: 'text-accent-500',
    idle: 'text-text-tertiary',
  };

  if (!status || status === 'idle') return null;

  return (
    <span className={`text-xs font-medium ${colors[status]}`}>
      {labels[status]}
    </span>
  );
}
