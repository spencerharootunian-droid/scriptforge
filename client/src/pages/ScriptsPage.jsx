import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import { listScripts, createScript, listFolders, createFolder, deleteScript } from '../api/scripts';
import { formatDate } from '../utils/formatDate';
import { truncate } from '../utils/truncate';

export default function ScriptsPage() {
  const [scripts, setScripts] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFolder, setActiveFolder] = useState(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const navigate = useNavigate();

  useEffect(() => { load(); }, [activeFolder, search]);

  async function load() {
    setLoading(true);
    try {
      const [scriptData, folderData] = await Promise.all([
        listScripts({ folderId: activeFolder, search: search || undefined }),
        listFolders(),
      ]);
      setScripts(scriptData.scripts);
      setFolders(folderData);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleNewScript() {
    try {
      const script = await createScript({ title: 'Untitled Script', folderId: activeFolder });
      navigate(`/scripts/${script.id}`);
    } catch { /* ignore */ }
  }

  async function handleNewFolder() {
    if (!folderName.trim()) return;
    await createFolder({ name: folderName.trim() });
    setFolderName('');
    setShowNewFolder(false);
    load();
  }

  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this script?')) return;
    await deleteScript(id);
    load();
  }

  return (
    <div>
      <TopBar
        title="Scripts"
        action={
          <button onClick={handleNewScript} className="text-primary-500 font-semibold text-sm">
            + New
          </button>
        }
      />

      <div className="px-4 pt-3 space-y-3">
        {/* Search */}
        <input
          type="text"
          placeholder="Search scripts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface-tertiary border border-gray-200 rounded-input px-4 py-2.5 text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        {/* Folders */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveFolder(null)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              !activeFolder ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-text-secondary border-gray-200'
            }`}
          >
            All
          </button>
          {folders.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFolder(f.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                activeFolder === f.id ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-text-secondary border-gray-200'
              }`}
            >
              <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: f.color }} />
              {f.name} ({f.script_count})
            </button>
          ))}
          <button
            onClick={() => setShowNewFolder(true)}
            className="whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium border border-dashed border-gray-300 text-text-tertiary hover:text-text-secondary"
          >
            + Folder
          </button>
        </div>

        {/* Scripts List */}
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : scripts.length === 0 ? (
          <EmptyState
            title="No scripts yet"
            description="Create your first script or generate one with AI"
            actionLabel="Create Script"
            onAction={handleNewScript}
          />
        ) : (
          <div className="space-y-2">
            {scripts.map((s) => (
              <Card key={s.id} onClick={() => navigate(`/scripts/${s.id}`)} className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-text-primary truncate">{s.title}</h3>
                    {s.is_favorite && <span className="text-accent-400 text-xs">★</span>}
                  </div>
                  <p className="text-sm text-text-secondary mt-0.5 line-clamp-2">{truncate(s.plain_text, 120)}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-text-tertiary">
                    <span>{formatDate(s.updated_at)}</span>
                    <span>{s.word_count} words</span>
                    {s.script_type && <span className="bg-surface-tertiary px-2 py-0.5 rounded-full">{s.script_type}</span>}
                  </div>
                </div>
                <button onClick={(e) => handleDelete(e, s.id)} className="text-text-tertiary hover:text-accent-500 ml-2 mt-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* New Folder Modal */}
      <Modal isOpen={showNewFolder} onClose={() => setShowNewFolder(false)} title="New Folder">
        <div className="space-y-4">
          <Input label="Folder name" value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g., TikTok Scripts" />
          <Button onClick={handleNewFolder} className="w-full">Create Folder</Button>
        </div>
      </Modal>
    </div>
  );
}
