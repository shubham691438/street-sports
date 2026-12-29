import { createStore } from './store';

export const savedStore = createStore('ss.saved', []);

export const useSaved = () => ({
  saved: savedStore.useValue(),
  toggle: (id) => savedStore.set((list) => (list.includes(id) ? list.filter((s) => s !== id) : [...list, id])),
});
