import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { getContentDna, analyzeContentDna, getInstagramProfile } from '../api/contentDna';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dna, setDna] = useState(null);
  const [igProfile, setIgProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const [dnaData, igData] = await Promise.all([
        getContentDna(),
        getInstagramProfile(),
      ]);
      setDna(dnaData);
      setIgProfile(igData);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    try {
      const updated = await analyzeContentDna();
      setDna(updated);
    } catch { /* ignore */ }
    setAnalyzing(false);
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner size="lg" /></div>;

  const analysis = dna?.ai_analysis;

  return (
    <div>
      <TopBar title="Profile" />

      <div className="px-4 pt-3 space-y-4 pb-8">
        {/* User Info */}
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-lg">
              {user?.display_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h2 className="font-bold text-text-primary">{user?.display_name || 'Creator'}</h2>
              <p className="text-sm text-text-secondary">{user?.email}</p>
            </div>
          </div>
        </Card>

        {/* Content DNA */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-text-primary">Content DNA</h3>
            <Button size="sm" variant="outline" onClick={handleAnalyze} loading={analyzing}>
              {analysis ? 'Re-analyze' : 'Analyze My Content'}
            </Button>
          </div>

          {analysis ? (
            <div className="space-y-3">
              {/* Creator Type */}
              <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl p-4 text-center">
                <p className="text-xs text-text-tertiary mb-1">YOUR CREATOR TYPE</p>
                <p className="text-xl font-bold text-text-primary">{analysis.creatorType}</p>
              </div>

              {/* Voice Summary */}
              {(dna.voice_description || analysis.voiceSummary) && (
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">YOUR VOICE</p>
                  <p className="text-sm text-text-primary">{dna.voice_description || analysis.voiceSummary}</p>
                </div>
              )}

              {/* Hook Style */}
              {(dna.hook_style || analysis.hookStyle) && (
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">YOUR HOOK STYLE</p>
                  <p className="text-sm text-text-primary font-medium">{dna.hook_style || analysis.hookStyle}</p>
                </div>
              )}

              {/* Signature Phrases */}
              {analysis.signaturePhrases?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">PHRASES THAT MAKE YOU YOU</p>
                  <div className="flex flex-wrap gap-1">
                    {analysis.signaturePhrases.map((p, i) => (
                      <Badge key={i} variant="primary">"{p}"</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Tone Keywords */}
              {dna.tone_keywords?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">TONE</p>
                  <div className="flex flex-wrap gap-1">
                    {dna.tone_keywords.map((t, i) => <Badge key={i}>{t}</Badge>)}
                  </div>
                </div>
              )}

              {/* Content Pillars */}
              {dna.content_pillars?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">CONTENT PILLARS</p>
                  <div className="flex flex-wrap gap-1">
                    {dna.content_pillars.map((p, i) => <Badge key={i} variant="accent">{p}</Badge>)}
                  </div>
                </div>
              )}

              <p className="text-xs text-text-tertiary">
                Last updated: {dna.updated_at ? new Date(dna.updated_at).toLocaleDateString() : 'Never'}
              </p>
            </div>
          ) : (
            <p className="text-sm text-text-secondary">
              Write a few scripts or save some viral hooks to your swipe file, then tap "Analyze My Content" to build your Content DNA.
            </p>
          )}
        </Card>

        {/* Instagram Link */}
        <Card className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-text-primary">Instagram</h3>
            {igProfile ? (
              <p className="text-sm text-text-secondary">@{igProfile.instagram_handle} connected</p>
            ) : (
              <p className="text-sm text-text-secondary">Link your profile for better analysis</p>
            )}
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate('/profile/instagram')}>
            {igProfile ? 'Manage' : 'Connect'}
          </Button>
        </Card>

        {/* Hook Scorer Link */}
        <Card onClick={() => navigate('/hook-scorer')} className="flex items-center justify-between cursor-pointer">
          <div>
            <h3 className="font-semibold text-text-primary">Hook Scorer</h3>
            <p className="text-sm text-text-secondary">Score and improve your hooks with AI</p>
          </div>
          <svg className="w-5 h-5 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Card>

        {/* Subscription */}
        <Card onClick={() => navigate('/subscription')} className="flex items-center justify-between cursor-pointer">
          <div>
            <h3 className="font-semibold text-text-primary">Subscription</h3>
            <p className="text-sm text-text-secondary">Manage your plan</p>
          </div>
          <svg className="w-5 h-5 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Card>

        {/* Logout */}
        <Button variant="ghost" className="w-full text-accent-500" onClick={logout}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
