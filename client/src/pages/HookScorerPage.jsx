import { useState, useEffect } from 'react';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ScoreRing from '../components/ui/ScoreRing';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { scoreHook, listHookScores, deleteHookScore } from '../api/hooks';
import { formatDate } from '../utils/formatDate';

export default function HookScorerPage() {
  const [hookText, setHookText] = useState('');
  const [scoring, setScoring] = useState(false);
  const [latestResult, setLatestResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(); }, []);

  async function loadHistory() {
    setLoading(true);
    try {
      const hooks = await listHookScores({ sort: 'created_at', order: 'desc' });
      setHistory(hooks);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleScore(e) {
    e.preventDefault();
    if (!hookText.trim() || scoring) return;
    setScoring(true);
    setLatestResult(null);
    try {
      const result = await scoreHook(hookText.trim());
      setLatestResult(result);
      setHistory((prev) => [result, ...prev]);
      setHookText('');
    } catch { /* ignore */ }
    setScoring(false);
  }

  async function handleDelete(id) {
    await deleteHookScore(id);
    setHistory((prev) => prev.filter((h) => h.id !== id));
    if (latestResult?.id === id) setLatestResult(null);
  }

  return (
    <div>
      <TopBar title="Hook Scorer" back />

      <div className="px-4 pt-3 space-y-4 pb-8">
        {/* Input */}
        <form onSubmit={handleScore} className="space-y-2">
          <textarea
            value={hookText}
            onChange={(e) => setHookText(e.target.value)}
            placeholder="Type or paste a hook to score it..."
            rows={3}
            className="w-full bg-white border border-gray-200 rounded-input px-4 py-3 text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          />
          <Button type="submit" loading={scoring} className="w-full">
            Score This Hook
          </Button>
        </form>

        {/* Latest Result */}
        {latestResult && (
          <Card className="border-l-4 border-primary-500 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-primary-600 mb-1">HOOK SCORE</p>
                <p className="text-sm font-medium text-text-primary">"{latestResult.hook_text}"</p>
              </div>
              <ScoreRing score={latestResult.score} size="lg" />
            </div>

            <p className="text-sm text-text-secondary">{latestResult.feedback}</p>

            {latestResult.suggestions?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-text-secondary mb-2">SUGGESTED REWRITES</p>
                <div className="space-y-2">
                  {latestResult.suggestions.map((s, i) => (
                    <div key={i} className="bg-surface-tertiary rounded-lg px-3 py-2 text-sm text-text-primary">
                      {i + 1}. {s}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* History */}
        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-2">Score History</h3>
          {loading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : history.length === 0 ? (
            <EmptyState title="No scored hooks yet" description="Type a hook above to get AI feedback" />
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <Card key={h.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <ScoreRing score={h.score} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm text-text-primary truncate">{h.hook_text}</p>
                      <p className="text-xs text-text-tertiary">{formatDate(h.created_at)}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(h.id)} className="text-text-tertiary hover:text-accent-500 ml-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
