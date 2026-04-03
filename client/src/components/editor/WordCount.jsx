export default function WordCount({ editor }) {
  if (!editor) return null;

  const chars = editor.storage.characterCount.characters();
  const words = editor.getText().split(/\s+/).filter(Boolean).length;

  return (
    <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between text-xs text-text-tertiary">
      <span>{words} words</span>
      <span>{chars} characters</span>
    </div>
  );
}
