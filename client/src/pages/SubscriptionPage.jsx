import { useState, useEffect } from 'react';
import TopBar from '../components/layout/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { getSubscription, createCheckout, createPortal, getUsage } from '../api/stripe';

export default function SubscriptionPage() {
  const [sub, setSub] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [yearly, setYearly] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const [subData, usageData] = await Promise.all([getSubscription(), getUsage()]);
      setSub(subData);
      setUsage(usageData);
    } catch { /* ignore */ }
    setLoading(false);
  }

  async function handleUpgrade() {
    try {
      // Use env-configured price IDs — these are placeholders
      const priceId = yearly ? 'STRIPE_PRO_YEARLY_PRICE_ID' : 'STRIPE_PRO_MONTHLY_PRICE_ID';
      const url = await createCheckout(priceId);
      window.location.href = url;
    } catch { /* ignore */ }
  }

  async function handleManage() {
    try {
      const url = await createPortal();
      window.location.href = url;
    } catch { /* ignore */ }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner size="lg" /></div>;

  const isPro = sub?.plan === 'pro';

  return (
    <div>
      <TopBar title="Subscription" back />

      <div className="px-4 pt-3 space-y-4 pb-8">
        {/* Current Plan */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Current Plan</p>
              <p className="text-xl font-bold text-text-primary">{isPro ? 'Pro' : 'Free'}</p>
            </div>
            <Badge variant={isPro ? 'success' : 'default'}>{sub?.status || 'active'}</Badge>
          </div>
          {usage && !isPro && (
            <div className="mt-3">
              <div className="flex justify-between text-sm text-text-secondary mb-1">
                <span>AI Generations</span>
                <span>{usage.used} / {usage.limit}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (usage.used / usage.limit) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </Card>

        {isPro ? (
          <Button onClick={handleManage} variant="outline" className="w-full">
            Manage Subscription
          </Button>
        ) : (
          <>
            {/* Plan Toggle */}
            <div className="flex items-center justify-center gap-3">
              <span className={`text-sm font-medium ${!yearly ? 'text-text-primary' : 'text-text-tertiary'}`}>Monthly</span>
              <button
                onClick={() => setYearly(!yearly)}
                className={`relative w-12 h-6 rounded-full transition-colors ${yearly ? 'bg-primary-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${yearly ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
              <span className={`text-sm font-medium ${yearly ? 'text-text-primary' : 'text-text-tertiary'}`}>
                Yearly <Badge variant="accent">Save 70%</Badge>
              </span>
            </div>

            {/* Pricing Cards */}
            <div className="space-y-3">
              {/* Free */}
              <Card className="border border-gray-200">
                <h3 className="font-bold text-text-primary text-lg">Free</h3>
                <p className="text-3xl font-extrabold text-text-primary mt-1">$0</p>
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  <li>3 script generations per day</li>
                  <li>Basic script editor</li>
                  <li>Manual notes</li>
                </ul>
              </Card>

              {/* Pro */}
              <Card className="border-2 border-primary-500 relative">
                <Badge variant="primary" className="absolute -top-2 right-4">RECOMMENDED</Badge>
                <h3 className="font-bold text-text-primary text-lg">Pro</h3>
                <div className="mt-1">
                  <span className="text-3xl font-extrabold text-text-primary">
                    {yearly ? '$5.83' : '$19.99'}
                  </span>
                  <span className="text-text-secondary text-sm">/month</span>
                </div>
                {yearly && (
                  <p className="text-xs text-text-tertiary">$69.99/year — billed annually</p>
                )}
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  <li>Unlimited AI script generations</li>
                  <li>Video scraping + virality analysis</li>
                  <li>Hook scorer with AI feedback</li>
                  <li>Content DNA creator profile</li>
                  <li>Instagram profile analysis</li>
                  <li>AI chat in notes</li>
                  <li>Offline sync</li>
                </ul>
                <Button onClick={handleUpgrade} className="w-full mt-4" size="lg">
                  Start 7-Day Free Trial
                </Button>
                <p className="text-xs text-text-tertiary text-center mt-2">Cancel anytime</p>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
