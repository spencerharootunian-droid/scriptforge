import { useOffline } from '../../context/OfflineContext';

export default function OfflineBanner() {
  const { isOnline, syncing } = useOffline();

  if (isOnline && !syncing) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 text-center text-xs font-medium py-1 ${
      syncing ? 'bg-primary-500 text-white' : 'bg-yellow-500 text-white'
    }`}>
      {syncing ? 'Syncing changes...' : 'You are offline — changes will sync when reconnected'}
    </div>
  );
}
