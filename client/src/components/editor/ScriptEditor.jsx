import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Highlight from '@tiptap/extension-highlight';
import Underline from '@tiptap/extension-underline';
import { useEffect, useCallback, useRef } from 'react';
import EditorToolbar from './EditorToolbar';
import WordCount from './WordCount';
import AutoSaveIndicator from './AutoSaveIndicator';

export default function ScriptEditor({ content, onUpdate, saveStatus }) {
  const debounceRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Start writing your script...' }),
      CharacterCount,
      Highlight,
      Underline,
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      // Debounce auto-save
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onUpdate({
          content: editor.getJSON(),
          plainText: editor.getText(),
          wordCount: editor.getText().split(/\s+/).filter(Boolean).length,
        });
      }, 1000);
    },
  });

  // Update content from outside (e.g., when script loads)
  useEffect(() => {
    if (editor && content && !editor.isDestroyed) {
      const currentJSON = JSON.stringify(editor.getJSON());
      const newJSON = JSON.stringify(content);
      if (currentJSON !== newJSON) {
        editor.commands.setContent(content);
      }
    }
  }, [content, editor]);

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <EditorToolbar editor={editor} />
        <AutoSaveIndicator status={saveStatus} />
      </div>
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
      <WordCount editor={editor} />
    </div>
  );
}
