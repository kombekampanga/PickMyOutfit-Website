import { useSyncExternalStore } from 'react';
import headUrl from './assets/stickers/bobblehead.png';

// Every star picture in assets/stickers/stars becomes an option in the Stickers section
const starModules = import.meta.glob('./assets/stickers/stars/*.png', { eager: true, as: 'url' }) as Record<string, string>;

export interface StarOption {
  id: string;
  url: string;
}

// The bobble head is the first sticker in the section, then all the stars
export const BOBBLE_HEAD_ID = 'bobblehead';

export const starOptions: StarOption[] = [
  { id: BOBBLE_HEAD_ID, url: headUrl },
  ...Object.keys(starModules)
    .sort()
    .map(path => ({ id: path.split('/').pop() as string, url: starModules[path] })),
];

// Some stickers are placed tilted and/or bigger than the default size
// rotate: degrees (negative leans left), scale: 1 is the normal size
// wobble: hovers a bit further over and wobbles from side to side while it is being dragged
export const starLook: Record<string, { rotate?: number; scale?: number; wobble?: boolean }> = {
  [BOBBLE_HEAD_ID]: { rotate: -6, scale: 1.22, wobble: true },
  'star24.png': { rotate: 10, scale: 1.25 },  // silver K leans right
  'star25.png': { rotate: -10, scale: 1.25 }, // purple K leans left
  'star26.png': { scale: 1.4 },               // photo
};

export interface PlacedSticker {
  uid: string;
  starId: string;
  x: number;
  y: number;
}

// Positions are measured from the top left corner of the wardrobe window, so the stickers travel with it
const STORAGE_KEY = 'pickmyoutfit.windowStickers';

const getWindowSize = () => {
  const dialog = document.querySelector('.wardrobe-window')?.closest('[role="dialog"]');
  const rect = dialog?.getBoundingClientRect();
  return { width: rect?.width ?? 800, height: rect?.height ?? 640 };
};

const load = (): PlacedSticker[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved)) {
        // ignore stickers whose picture no longer exists
        return saved.filter(s => typeof s.x === 'number' && typeof s.y === 'number' && starOptions.some(o => o.id === s.starId));
      }
    }
  } catch {
    // a broken saved value just means starting fresh
  }
  // first visit: the bobble head starts near the top right, out of the way of the wardrobe
  return [{ uid: 'first-bobble-head', starId: BOBBLE_HEAD_ID, x: Math.max(0, Math.min(800, window.innerWidth) - 60), y: 60 }];
};

// The stickers that are on the page right now. The last one is on top.
let placed: PlacedSticker[] = load();
const listeners = new Set<() => void>();

const update = (next: PlacedSticker[]) => {
  placed = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(placed));
  listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const usePlacedStickers = () => useSyncExternalStore(subscribe, () => placed);

// Drop a copy of the star near the middle of the wardrobe window
export const addSticker = (starId: string) => {
  const jitter = () => (Math.random() - 0.5) * 300;
  const { width, height } = getWindowSize();
  update([...placed, {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    starId,
    x: Math.max(0, width / 2 - 45 + jitter()),
    y: Math.max(0, height / 2 - 45 + jitter()),
  }]);
};

export const moveSticker = (uid: string, x: number, y: number) => {
  update(placed.map(s => (s.uid === uid ? { ...s, x, y } : s)));
};

export const bringToFront = (uid: string) => {
  const sticker = placed.find(s => s.uid === uid);
  if (sticker && placed[placed.length - 1] !== sticker) {
    update([...placed.filter(s => s.uid !== uid), sticker]);
  }
};

export const removeSticker = (uid: string) => update(placed.filter(s => s.uid !== uid));

export const removeAllStickers = () => update([]);
