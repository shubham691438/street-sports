import { useSyncExternalStore } from 'react';

const KEY = 'ss.saved';
const listeners = new Set();
const snapshot = () => localStorage.getItem(KEY) || '[]';
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Saved tournaments are kept in the browser and shared by every card on the page
export const useSaved = () => {
  const saved = JSON.parse(useSyncExternalStore(subscribe, snapshot));
  const toggle = (id) => {
    const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((fn) => fn());
  };
  return { saved, toggle };
};
