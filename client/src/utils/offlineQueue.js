import { getItem, setItem } from './storage';

const QUEUE_KEY = 'scriptforge_offline_queue';

export function enqueue(operation) {
  const queue = getItem(QUEUE_KEY) || [];
  queue.push({
    ...operation,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  });
  setItem(QUEUE_KEY, queue);
}

export function dequeue() {
  const queue = getItem(QUEUE_KEY) || [];
  const item = queue.shift();
  setItem(QUEUE_KEY, queue);
  return item;
}

export function getQueue() {
  return getItem(QUEUE_KEY) || [];
}

export function clearQueue() {
  setItem(QUEUE_KEY, []);
}

export function removeFromQueue(id) {
  const queue = getItem(QUEUE_KEY) || [];
  setItem(QUEUE_KEY, queue.filter((item) => item.id !== id));
}
