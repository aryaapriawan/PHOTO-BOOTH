import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Memory, TapeType, PinType } from '../types';
import { memories as initialStaticMemories } from '../data/memories';
import {
  fetchRemoteMemories,
  saveRemoteMemory,
  uploadPhotoToSupabase,
  isSupabaseConfigured,
  getSupabaseConfig,
  saveSupabaseConfig,
} from '../lib/supabase';

const LOCAL_CUSTOM_MEMORIES_KEY = 'our_little_universe_custom_memories';

export interface NewMemoryInput {
  title: string;
  date: string;
  description: string;
  photoFile?: File | null;
  photoDataUrl?: string;
  note?: string;
  location?: string;
  chapter?: string;
  chapterTitle?: string;
  tape?: TapeType;
  pin?: PinType;
  stamp?: string;
}

interface MemoryContextType {
  memories: Memory[];
  isLoading: boolean;
  isSupabaseConnected: boolean;
  supabaseUrl: string;
  supabaseKey: string;
  saveCredentials: (url: string, key: string) => void;
  addNewMemory: (input: NewMemoryInput) => Promise<boolean>;
  refreshMemories: () => Promise<void>;
}

const MemoryContext = createContext<MemoryContextType | null>(null);

export const useMemories = () => {
  const context = useContext(MemoryContext);
  if (!context) {
    throw new Error('useMemories must be used within a MemoryProvider');
  }
  return context;
};

export const MemoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [memories, setMemories] = useState<Memory[]>(() => {
    // Combine static memories with any cached local memories on first render
    if (typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem(LOCAL_CUSTOM_MEMORIES_KEY);
        if (local) {
          const parsed: Memory[] = JSON.parse(local);
          const staticIds = new Set(initialStaticMemories.map((m) => m.id));
          const extra = parsed.filter((m) => !staticIds.has(m.id));
          return [...initialStaticMemories, ...extra];
        }
      } catch (e) {}
    }
    return initialStaticMemories;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(() => isSupabaseConfigured());
  const [supabaseConfig, setSupabaseConfigState] = useState(() => getSupabaseConfig());

  // Load from Supabase on mount
  const refreshMemories = useCallback(async () => {
    setIsSupabaseConnected(isSupabaseConfigured());
    if (!isSupabaseConfigured()) return;

    setIsLoading(true);
    try {
      const remote = await fetchRemoteMemories();
      if (remote.length > 0) {
        setMemories(() => {
          const staticMap = new Map(initialStaticMemories.map((m) => [m.id, m]));

          // Retain all 1..24 static memories, and append/override with remote
          const merged: Memory[] = [...initialStaticMemories];

          // Any memory with ID not in static 1..24 is appended
          remote.forEach((r) => {
            if (!staticMap.has(r.id)) {
              merged.push(r);
            }
          });

          // Sort by ID ascending
          merged.sort((a, b) => a.id - b.id);
          return merged;
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMemories();
  }, [refreshMemories]);

  const saveCredentials = (url: string, key: string) => {
    saveSupabaseConfig(url, key);
    setSupabaseConfigState({ url, key });
    setIsSupabaseConnected(Boolean(url && key));
    setTimeout(() => refreshMemories(), 300);
  };

  const addNewMemory = async (input: NewMemoryInput): Promise<boolean> => {
    try {
      setIsLoading(true);

      // 1. Upload photo to Supabase Storage (or convert to base64)
      let imageUrl = input.photoDataUrl || '';
      if (input.photoFile) {
        imageUrl = await uploadPhotoToSupabase(input.photoFile);
      }

      if (!imageUrl) {
        throw new Error('Foto tidak valid');
      }

      // 2. Calculate next sequential ID and layout attributes
      const currentMaxId = memories.reduce((max, m) => Math.max(max, m.id), 0);
      const newId = currentMaxId + 1;

      const position: 'left' | 'right' = newId % 2 === 1 ? 'left' : 'right';
      const rotation = position === 'left' ? -2.5 - Math.random() * 1.5 : 2.5 + Math.random() * 1.5;
      const chapter = input.chapter || (newId > 24 ? '05' : '01');
      const chapterTitle = input.chapterTitle || 'Our Endless Journey';

      const newMemory: Memory = {
        id: newId,
        chapter,
        chapterTitle,
        title: input.title,
        date: input.date,
        description: input.description,
        image: imageUrl,
        position,
        rotation,
        note: input.note || input.title,
        tape: input.tape || 'pink',
        tapeAngle: position === 'left' ? -3 : 3,
        pin: input.pin || 'brass',
        stamp: input.stamp || 'NEW MOMENT',
        location: input.location || '',
      };

      // 3. Save to Supabase table
      if (isSupabaseConfigured()) {
        await saveRemoteMemory(newMemory);
      }

      // 4. Save to local storage cache
      if (typeof window !== 'undefined') {
        const local = localStorage.getItem(LOCAL_CUSTOM_MEMORIES_KEY);
        const existing: Memory[] = local ? JSON.parse(local) : [];
        existing.push(newMemory);
        localStorage.setItem(LOCAL_CUSTOM_MEMORIES_KEY, JSON.stringify(existing));
      }

      // 5. Update state
      setMemories((prev) => [...prev, newMemory]);

      return true;
    } catch (err) {
      console.error('Error adding new memory:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MemoryContext.Provider
      value={{
        memories,
        isLoading,
        isSupabaseConnected,
        supabaseUrl: supabaseConfig.url,
        supabaseKey: supabaseConfig.key,
        saveCredentials,
        addNewMemory,
        refreshMemories,
      }}
    >
      {children}
    </MemoryContext.Provider>
  );
};

