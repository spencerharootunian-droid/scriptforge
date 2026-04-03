import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ScoreRing from '../components/ui/ScoreRing';
import Spinner from '../components/ui/Spinner';
import { getSwipeEntry, analyzeAndSave } from '../api/swipeFile';

export default function SwipeFileDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadEntry();
  }, [id]);

  async function loadEntry() {
    setLoading(true);
    try {
      const data = await getSwipeEntry(id);
      setEntry(data);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    try {
      const updated = await analyzeAndSave(id);
      setEntry(updated);
    } catch { /* ignore */ }
    setAnalyzing(false);
  }

  function handleUseHook() {
    // Navigate to home with hook pre-filled via state
    navigate('/', { state: { hookText: entry.hook_text, fromSwipeFile: entry.id } });
  }

  function handleGenerateFromThis() {
    navigate('/', { state: { swipeFileId: entry.id, referenceTranscript: entry.transcript } });
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner size="lg" /></div>;
  if (!entry) return <div className="text-center pt-20 text-text-secondary">Entry not found</div>;

  const analysis = entry.virality_analysis;

  return (
    <div>
      <TopBar title="Swipe File Detail" back />

      <div className="px-4 pt-3 space-y-4 pb-8">
        {/* Header */}
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={entry.platform || 'default'}>{entry.platform}</Badge>
            {entry.creator_name && <span className="text-sm text-text-secondary">@{entry.creator_name}</span>}
          </div>
          <h2 className="font-bold text-text-primary">{entry.title || 'Untitled'}</h2>
          {entry.source_url && (
            <a href={entry.source_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-500 hover:underline mt-1 block truncate">
              {entry.source_url}
            </a>
          )}
        </Card>

        {/* Hook */}
        {entry.hook_text && (
          <Card className="border-l-4 border-primary-500">
            <p className="text-xs font-medium text-primary-600 mb-1">HOOK</p>
            <p className="text-text-primary font-medium">{entry.hook_text}</p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={handleUseHook}>Use This Hook</Button>
              <Button size="sm" variant="outline" onClick={handleGenerateFromThis}>Generate Script Like This</Button>
            </div>
          </Card>
        )}

        {/* Transcript */}
        {entry.transcript && (
          <Card>
            <p className="text-xs font-medium text-text-secondary mb-2">FULL TRANSCRIPT</p>
            <p className="text-sm text-text-primary whitespace-pre-wrap leading-relaxed">{entry.transcript}</p>
          </Card>
        )}

        {/* Caption & Hashtags */}
        {(entry.caption || entry.hashtags?.length > 0) && (
          <Card>
            {entry.caption && (
              <>
                <p className="text-xs font-medium text-text-secondary mb-1">CAPTION</p>
                <p className="text-sm text-text-primary mb-2">{entry.caption}</p>
              </>
            )}
            {entry.hashtags?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {entry.hashtags.map((tag, i) => (
                  <Badge key={i} variant="primary">{tag}</Badge>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Virality Analysis */}
        {analysis ? (
          <Card>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-text-secondary">VIRALITY ANALYSIS</p>
              <ScoreRing score={entry.virality_score} size="md" />
            </div>
            <p className="text-sm text-text-primary mb-3">{analysis.summary}</p>

            <div className="grid grid-cols-3 gap-3 mb-3">
              {[
                { label: 'Hook', score: analysis.hookStrength },
                { label: 'Pacing', score: analysis.pacing },
                { label: 'CTA', score: analysis.ctaEffectiveness },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <ScoreRing score={item.score} size="sm" />
                  <p className="text-xs text-text-tertiary mt-1">{item.label}</p>
                </div>
              ))}
            </div>

            {analysis.emotionalTriggers?.length > 0 && (
              <div className="mb-2">
                <p className="text-xs text-text-tertiary mb-1">Emotional Triggers</p>
                <div className="flex flex-wrap gap-1">
                  {analysis.emotionalTriggers.map((t, i) => <Badge key={i}>{t}</Badge>)}
                </div>
              </div>
            )}

            {analysis.keyTakeaways?.length > 0 && (
              <div>
                <p className="text-xs text-text-tertiary mb-1">Key Takeaways</p>
                <ul className="text-sm text-text-primary space-y-1">
                  {analysis.keyTakeaways.map((t, i) => <li key={i}>• {t}</li>)}
                </ul>
              </div>
            )}
          </Card>
        ) : (
          <Button onClick={handleAnalyze} loading={analyzing} className="w-full" variant="accent">
            Analyze Why This Went Viral
          </Button>
        )}
      </div>
    </div>
  );
}
