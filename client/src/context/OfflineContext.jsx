import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getQueue, dequeue, clearQueue } from '../utils/offlineQueue';
import client from '../api/client';

const OfflineContext = createContext(null);

export function OfflineProvider({ children }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    function handleOnline() { setIsOnline(true); }
    function handleOffline() { setIsOnline(false); }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncQueue = useCallback(async () => {
    const queue = getQueue();
    if (queue.length === 0 || syncing) return;

    setSyncing(true);
    try {
      for (const op of queue) {
        try {
          await client({ method: op.method, url: op.url, data: op.data });
          dequeue();
        } catch {
          break; // Stop on first failure
        }
      }
    } finally {
      setSyncing(false);
    }
  }, [syncing]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline) syncQueue();
  }, [isOnline]);

  return (
    <OfflineContext.Provider value={{ isOnline, syncing, syncQueue }}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  const context = useContext(OfflineContext);
  if (!context) throw new Error('useOffline must be used within OfflineProvider');
  return context;
}
