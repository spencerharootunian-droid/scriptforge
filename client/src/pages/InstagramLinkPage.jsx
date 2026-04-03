import { useState, useEffect } from 'react';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import { getInstagramProfile, linkInstagram, unlinkInstagram, syncInstagram } from '../api/contentDna';

export default function InstagramLinkPage() {
  const [profile, setProfile] = useState(null);
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const data = await getInstagramProfile();
      setProfile(data);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleLink(e) {
    e.preventDefault();
    if (!handle.trim()) return;
    setLinking(true);
    setError('');
    try {
      const data = await linkInstagram(handle.trim());
      setProfile(data);
      setHandle('');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to link profile');
    }
    setLinking(false);
  }

  async function handleUnlink() {
    if (!confirm('Unlink your Instagram profile?')) return;
    await unlinkInstagram();
    setProfile(null);
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const data = await syncInstagram();
      setProfile(data);
    } catch { /* ignore */ }
    setSyncing(false);
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner size="lg" /></div>;

  return (
    <div>
      <TopBar title="Instagram" back />

      <div className="px-4 pt-3 space-y-4">
        {profile ? (
          <>
            <Card className="text-center">
              {profile.profile_pic_url && (
                <img src={profile.profile_pic_url} alt="" className="w-20 h-20 rounded-full mx-auto mb-3 object-cover" />
              )}
              <h2 className="font-bold text-text-primary text-lg">@{profile.instagram_handle}</h2>
              {profile.bio && <p className="text-sm text-text-secondary mt-1">{profile.bio}</p>}
              {profile.follower_count > 0 && (
                <p className="text-sm text-text-tertiary mt-1">
                  {profile.follower_count.toLocaleString()} followers
                </p>
              )}
              <p className="text-xs text-text-tertiary mt-2">
                Last synced: {profile.last_synced_at ? new Date(profile.last_synced_at).toLocaleDateString() : 'Never'}
              </p>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleSync} loading={syncing} variant="outline" className="flex-1">
                Re-sync
              </Button>
              <Button onClick={handleUnlink} variant="ghost" className="text-accent-500">
                Unlink
              </Button>
            </div>
          </>
        ) : (
          <Card className="space-y-4">
            <div className="text-center">
              <h2 className="font-bold text-text-primary text-lg mb-1">Connect Instagram</h2>
              <p className="text-sm text-text-secondary">
                Link your Instagram to analyze your best-performing content and build your Content DNA.
              </p>
            </div>

            <form onSubmit={handleLink} className="space-y-3">
              <Input
                label="Instagram Handle"
                placeholder="@yourhandle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                error={error}
              />
              <Button type="submit" loading={linking} className="w-full">
                Connect Profile
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
