import { useState, useRef, useCallback } from 'react';
const API_BASE = import.meta.env.VITE_API_URL || '';

export function useSSE() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const startStream = useCallback(async (url, body) => {
    setIsStreaming(true);
    setStreamedText('');
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}${url}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error?.message || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let conversationId = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.type === 'delta') {
              setStreamedText((prev) => prev + event.text);
            } else if (event.type === 'done') {
              conversationId = event.conversationId;
            } else if (event.type === 'error') {
              setError(event.message);
            }
          } catch {
            // Ignore malformed events
          }
        }
      }

      setIsStreaming(false);
      return conversationId;
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
      setIsStreaming(false);
      return null;
    }
  }, []);

  const stopStream = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return { isStreaming, streamedText, error, startStream, stopStream, setStreamedText };
}
