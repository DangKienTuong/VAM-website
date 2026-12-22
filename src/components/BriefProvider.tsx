'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface BriefItem {
  type: 'service' | 'program';
  id: string;
  slug: string;
  title: string;
  version?: number;
}

interface BriefContextValue {
  items: BriefItem[];
  toggleItem: (item: BriefItem) => void;
  hasItem: (type: 'service' | 'program', slug: string) => boolean;
  removeItem: (type: 'service' | 'program', slug: string) => void;
  clearBrief: () => void;
}

const BriefContext = createContext<BriefContextValue>({
  items: [],
  toggleItem: () => {},
  hasItem: () => false,
  removeItem: () => {},
  clearBrief: () => {},
});

const STORAGE_KEY = 'vam_brief_items_v2';

export function BriefProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BriefItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function persist(next: BriefItem[]) {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function toggleItem(item: BriefItem) {
    const exists = items.some((x) => x.type === item.type && x.slug === item.slug);
    if (exists) {
      persist(items.filter((x) => !(x.type === item.type && x.slug === item.slug)));
    } else {
      persist([...items, item]);
    }
  }

  function hasItem(type: 'service' | 'program', slug: string) {
    return items.some((x) => x.type === type && x.slug === slug);
  }

  function removeItem(type: 'service' | 'program', slug: string) {
    persist(items.filter((x) => !(x.type === type && x.slug === slug)));
  }

  function clearBrief() {
    persist([]);
  }

  return (
    <BriefContext.Provider value={{ items, toggleItem, hasItem, removeItem, clearBrief }}>
      {children}
    </BriefContext.Provider>
  );
}

export function useBrief() {
  return useContext(BriefContext);
}
