const formats = [
  { value: 'short-form', label: 'Short-form (Reels/TikTok)' },
  { value: 'youtube-short', label: 'YouTube Short' },
  { value: 'long-form', label: 'Long-form' },
];

export default function FormatDropdown({ value, onChange, disabled }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="bg-white border border-gray-200 rounded-input px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      {formats.map((f) => (
        <option key={f.value} value={f.value}>
          {f.label}
        </option>
      ))}
    </select>
  );
}
