import { useSyncExternalStore } from 'react';

// A small value shared by every component, kept in localStorage when it has a key
export const createStore = (key, initial) => {
  let value = initial;
  if (key) {
    try {
      value = JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      value = initial;
    }
  }
  const listeners = new Set();
  const get = () => value;
  const set = (next) => {
    value = typeof next === 'function' ? next(value) : next;
    if (key) localStorage.setItem(key, JSON.stringify(value));
    listeners.forEach((fn) => fn());
  };
  const subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
  return { get, set, useValue: () => useSyncExternalStore(subscribe, get) };
};

const toastStore = createStore(null, null);
export const useToast = toastStore.useValue;
let timer;
export const toast = (text) => {
  clearTimeout(timer);
  toastStore.set(text);
  timer = setTimeout(() => toastStore.set(null), 3500);
};

const themeStore = createStore('ss.theme', 'dark');
export const useTheme = () => [themeStore.useValue(), () => themeStore.set((t) => (t === 'dark' ? 'light' : 'dark'))];
