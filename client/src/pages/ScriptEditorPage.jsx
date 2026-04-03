import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import ScriptEditor from '../components/editor/ScriptEditor';
import Spinner from '../components/ui/Spinner';
import { getScript, updateScript } from '../api/scripts';

export default function ScriptEditorPage() {
  const { id } = useParams();
  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [title, setTitle] = useState('');

  useEffect(() => {
    loadScript();
  }, [id]);

  async function loadScript() {
    setLoading(true);
    try {
      const data = await getScript(id);
      setScript(data);
      setTitle(data.title);
    } catch { /* ignore */ }
    setLoading(false);
  }

  const handleUpdate = useCallback(async ({ content, plainText, wordCount }) => {
    setSaveStatus('saving');
    try {
      await updateScript(id, { content, plainText, wordCount });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
    }
  }, [id]);

  async function handleTitleBlur() {
    if (title !== script?.title) {
      await updateScript(id, { title });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <TopBar
        back
        title={
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="bg-transparent font-bold text-lg text-text-primary outline-none w-full"
            placeholder="Script title..."
          />
        }
      />
      <div className="flex-1 overflow-hidden">
        <ScriptEditor
          content={script?.content}
          onUpdate={handleUpdate}
          saveStatus={saveStatus}
        />
      </div>
    </div>
  );
}
