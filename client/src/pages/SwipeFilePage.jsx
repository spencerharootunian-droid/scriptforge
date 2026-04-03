import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ScoreRing from '../components/ui/ScoreRing';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { listSwipeEntries, extractFromUrl, createSwipeEntry, deleteSwipeEntry } from '../api/swipeFile';
import { truncate } from '../utils/truncate';
import { formatDate } from '../utils/formatDate';

const platformBadge = { youtube: 'youtube', tiktok: 'tiktok', instagram: 'instagram', other: 'default' };

export default function SwipeFilePage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => { load(); }, [filter]);

  async function load() {
    setLoading(true);
    try {
      const data = await listSwipeEntries({ platform: filter || undefined });
      setEntries(data.entries);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleScrape(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setScraping(true);
    setScrapeError('');
    try {
      const extracted = await extractFromUrl(url.trim());
      const entry = await createSwipeEntry({
        sourceUrl: url.trim(),
        ...extracted,
      });
      setUrl('');
      setEntries((prev) => [entry, ...prev]);
    } catch (err) {
      setScrapeError(err.response?.data?.error?.message || 'Failed to scrape URL');
    }
    setScraping(false);
  }

  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this swipe file entry?')) return;
    await deleteSwipeEntry(id);
    setEntries((prev) => prev.filter((en) => en.id !== id));
  }

  return (
    <div>
      <TopBar title="Swipe File" />

      <div className="px-4 pt-3 space-y-4">
        {/* URL Input */}
        <form onSubmit={handleScrape} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Paste a TikTok, Instagram, or YouTube URL..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 bg-white border border-gray-200 rounded-input px-4 py-2.5 text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <Button type="submit" loading={scraping} size="md">
              Scrape
            </Button>
          </div>
          {scrapeError && (
            <p className="text-sm text-accent-500">{scrapeError}</p>
          )}
        </form>

        {/* Platform Filter */}
        <div className="flex gap-2">
          {['', 'tiktok', 'instagram', 'youtube'].map((p) => (
            <button
              key={p}
              onClick={() => setFilter(p)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                filter === p ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-text-secondary border-gray-200'
              }`}
            >
              {p || 'All'}
            </button>
          ))}
        </div>

        {/* Entries Grid */}
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : entries.length === 0 ? (
          <EmptyState
            title="No swipe file entries"
            description="Paste a TikTok, Instagram, or YouTube URL above to start building your swipe file"
          />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {entries.map((entry) => (
              <Card key={entry.id} onClick={() => navigate(`/swipe-file/${entry.id}`)} className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={platformBadge[entry.platform] || 'default'}>
                        {entry.platform || 'other'}
                      </Badge>
                      {entry.virality_score && <ScoreRing score={entry.virality_score} size="sm" />}
                    </div>
                    <h3 className="font-semibold text-text-primary text-sm truncate">
                      {entry.title || 'Untitled'}
                    </h3>
                    {entry.creator_name && (
                      <p className="text-xs text-text-tertiary">@{entry.creator_name}</p>
                    )}
                  </div>
                  <button onClick={(e) => handleDelete(e, entry.id)} className="text-text-tertiary hover:text-accent-500 ml-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {entry.hook_text && (
                  <div className="bg-primary-50 rounded-lg px-3 py-2">
                    <p className="text-xs font-medium text-primary-600 mb-0.5">Hook</p>
                    <p className="text-sm text-text-primary">{truncate(entry.hook_text, 150)}</p>
                  </div>
                )}

                <p className="text-xs text-text-tertiary">{formatDate(entry.created_at)}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
