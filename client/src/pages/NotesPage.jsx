import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { listNotes, createNote, deleteNote } from '../api/notes';
import { formatDate } from '../utils/formatDate';
import { truncate } from '../utils/truncate';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => { load(); }, [search]);

  async function load() {
    setLoading(true);
    try {
      const data = await listNotes({ search: search || undefined });
      setNotes(data);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleNew() {
    try {
      const note = await createNote();
      navigate(`/notes/${note.id}`);
    } catch { /* ignore */ }
  }

  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this note?')) return;
    await deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div>
      <TopBar
        title="Notes"
        action={
          <button onClick={handleNew} className="text-primary-500 font-semibold text-sm">+ New</button>
        }
      />

      <div className="px-4 pt-3 space-y-3">
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface-tertiary border border-gray-200 rounded-input px-4 py-2.5 text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : notes.length === 0 ? (
          <EmptyState
            title="No notes yet"
            description="Create a note to start brainstorming ideas"
            actionLabel="New Note"
            onAction={handleNew}
          />
        ) : (
          <div className="space-y-2">
            {notes.map((note) => (
              <Card key={note.id} onClick={() => navigate(`/notes/${note.id}`)} className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {note.is_pinned && <span className="text-primary-500 text-xs">📌</span>}
                    <h3 className="font-semibold text-text-primary truncate">{note.title}</h3>
                  </div>
                  <p className="text-sm text-text-secondary mt-0.5 line-clamp-2">{truncate(note.plain_text, 120)}</p>
                  <p className="text-xs text-text-tertiary mt-1">{formatDate(note.updated_at)}</p>
                </div>
                <button onClick={(e) => handleDelete(e, note.id)} className="text-text-tertiary hover:text-accent-500 ml-2 mt-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
