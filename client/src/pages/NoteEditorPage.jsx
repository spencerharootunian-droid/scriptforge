import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import ScriptEditor from '../components/editor/ScriptEditor';
import Spinner from '../components/ui/Spinner';
import { useSSE } from '../hooks/useSSE';
import { getNote, updateNote } from '../api/notes';

export default function NoteEditorPage() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [title, setTitle] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const { isStreaming, streamedText, startStream } = useSSE();

  useEffect(() => { loadNote(); }, [id]);

  async function loadNote() {
    setLoading(true);
    try {
      const data = await getNote(id);
      setNote(data);
      setTitle(data.title);
    } catch { /* ignore */ }
    setLoading(false);
  }

  const handleUpdate = useCallback(async ({ content, plainText }) => {
    setSaveStatus('saving');
    try {
      await updateNote(id, { content });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
    }
  }, [id]);

  async function handleTitleBlur() {
    if (title !== note?.title) {
      await updateNote(id, { title });
    }
  }

  async function handleChatSend(e) {
    e.preventDefault();
    if (!chatInput.trim() || isStreaming) return;
    const msg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setChatInput('');
    await startStream('/api/ai/chat', { message: msg, noteId: id });
  }

  // When streaming ends, add the response
  useEffect(() => {
    if (!isStreaming && streamedText) {
      setChatMessages((prev) => [...prev, { role: 'assistant', content: streamedText }]);
    }
  }, [isStreaming]);

  if (loading) return <div className="flex justify-center pt-20"><Spinner size="lg" /></div>;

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
            placeholder="Note title..."
          />
        }
        action={
          <button
            onClick={() => setChatOpen(!chatOpen)}
            className={`text-sm font-medium ${chatOpen ? 'text-primary-500' : 'text-text-tertiary'}`}
          >
            AI Chat
          </button>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className={`${chatOpen ? 'w-1/2' : 'w-full'} flex flex-col transition-all`}>
          <ScriptEditor content={note?.content} onUpdate={handleUpdate} saveStatus={saveStatus} />
        </div>

        {/* AI Chat Sidebar */}
        {chatOpen && (
          <div className="w-1/2 border-l border-gray-100 flex flex-col bg-surface-secondary">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-sm font-semibold text-text-primary">AI Brainstorm</p>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`text-sm ${msg.role === 'user' ? 'text-right' : ''}`}>
                  <div className={`inline-block max-w-[90%] rounded-xl px-3 py-2 ${
                    msg.role === 'user' ? 'bg-primary-500 text-white' : 'bg-white shadow-card text-text-primary'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isStreaming && streamedText && (
                <div className="text-sm">
                  <div className="inline-block max-w-[90%] rounded-xl px-3 py-2 bg-white shadow-card text-text-primary">
                    {streamedText}
                    <span className="inline-block w-1 h-3 bg-primary-500 animate-pulse ml-0.5" />
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={handleChatSend} className="px-3 py-2 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask AI anything..."
                  className="flex-1 bg-white border border-gray-200 rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isStreaming}
                  className="w-8 h-8 rounded-full gradient-primary text-white flex items-center justify-center disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
