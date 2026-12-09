import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Memory } from '../types';

const STORAGE_URL_KEY = 'our_little_universe_supabase_url';
const STORAGE_KEY_KEY = 'our_little_universe_supabase_key';

const DEFAULT_SUPABASE_URL = 'https://xwfnbgukxaktuobazzon.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_1x9PA2_HD93Z9tTtzzYKqw_DlI_x3zS';

let supabaseClientInstance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  const envUrl = ((import.meta as any).env?.VITE_SUPABASE_URL as string) || DEFAULT_SUPABASE_URL;
  const envKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || DEFAULT_SUPABASE_KEY;

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_URL_KEY) || '' : '';
  const localKey = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_KEY) || '' : '';

  let rawUrl = (localUrl || envUrl || DEFAULT_SUPABASE_URL).trim();
  // Strip trailing slashes and /rest/v1 if user accidentally includes it
  rawUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');

  return {
    url: rawUrl,
    key: (localKey || envKey || DEFAULT_SUPABASE_KEY).trim(),
  };
};

export const getSupabaseClient = (): SupabaseClient => {
  if (!supabaseClientInstance) {
    const { url, key } = getSupabaseConfig();
    supabaseClientInstance = createClient(url, key, {
      realtime: {
        params: {
          eventsPerSecond: 15,
        },
      },
    });
  }
  return supabaseClientInstance;
};

export const isSupabaseConfigured = (): boolean => {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key && url.startsWith('http'));
};

export const saveSupabaseConfig = (url: string, key: string) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_URL_KEY, url.trim().replace(/\/$/, ''));
  localStorage.setItem(STORAGE_KEY_KEY, key.trim());
};

/**
 * Fetch all memories from Supabase PostgreSQL table 'memories'
 */
export const fetchRemoteMemories = async (): Promise<Memory[]> => {
  const { url, key } = getSupabaseConfig();
  if (!isSupabaseConfigured()) return [];

  try {
    const res = await fetch(`${url}/rest/v1/memories?select=*&order=id.asc`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    });

    if (!res.ok) {
      console.warn('Failed to fetch from Supabase:', res.status, res.statusText);
      return [];
    }

    const data = await res.json();
    return data.map((item: any) => ({
      id: Number(item.id),
      chapter: item.chapter || '05',
      chapterTitle: item.chapter_title || 'Our Endless Journey',
      title: item.title,
      date: item.date,
      description: item.description,
      image: item.image,
      position: item.position || 'left',
      rotation: Number(item.rotation) || 0,
      note: item.note || '',
      tape: item.tape || 'pink',
      tapeAngle: Number(item.tape_angle) || -3,
      pin: item.pin || 'brass',
      stamp: item.stamp || 'NEW MEMORY',
      location: item.location || '',
    }));
  } catch (err) {
    console.warn('Error connecting to Supabase:', err);
    return [];
  }
};

/**
 * Upload a photo file to Supabase Storage bucket 'memory-photos'
 * Returns the public URL of the uploaded image
 */
export const uploadPhotoToSupabase = async (file: File): Promise<string> => {
  const { url, key } = getSupabaseConfig();
  if (!isSupabaseConfigured()) {
    // Fallback: convert to base64 data URL if Supabase not configured
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  try {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `memory_${Date.now()}_${Math.random().toString(36).substring(2, 6)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const uploadRes = await fetch(`${url}/storage/v1/object/memory-photos/${filePath}`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': file.type,
      },
      body: file,
    });

    if (!uploadRes.ok) {
      console.warn('Storage upload error, falling back to base64:', await uploadRes.text());
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    // Return public URL from Supabase Storage
    return `${url}/storage/v1/object/public/memory-photos/${filePath}`;
  } catch (err) {
    console.warn('Error in uploadPhotoToSupabase, fallback to base64:', err);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

/**
 * Save new memory into Supabase 'memories' table
 */
export const saveRemoteMemory = async (memory: Memory): Promise<boolean> => {
  const { url, key } = getSupabaseConfig();
  if (!isSupabaseConfigured()) return false;

  try {
    const payload = {
      id: memory.id,
      chapter: memory.chapter,
      chapter_title: memory.chapterTitle,
      title: memory.title,
      date: memory.date,
      description: memory.description,
      image: memory.image,
      position: memory.position,
      rotation: memory.rotation,
      note: memory.note,
      tape: memory.tape,
      tape_angle: memory.tapeAngle,
      pin: memory.pin,
      stamp: memory.stamp,
      location: memory.location,
    };

    const res = await fetch(`${url}/rest/v1/memories`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    });

    return res.ok;
  } catch (err) {
    console.warn('Error saving to Supabase:', err);
    return false;
  }
};

/**
 * SQL Schema template for user to copy-paste into Supabase SQL Editor
 */
export const SUPABASE_SQL_SCHEMA = `-- ========================================================
-- SKEMA DATABASE 'OUR LITTLE UNIVERSE' (ARYA & PUPUT)
-- Copy seluruh isi script ini dan jalankan di Supabase SQL Editor
-- ========================================================

-- 1. BIKIN TABEL MEMORIES UNTUK MENYIMPAN FOTO & KISAH BARU
CREATE TABLE IF NOT EXISTS public.memories (
  id BIGINT PRIMARY KEY,
  chapter TEXT DEFAULT '05',
  chapter_title TEXT DEFAULT 'Our Endless Journey',
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  description TEXT,
  image TEXT NOT NULL,
  position TEXT DEFAULT 'left',
  rotation NUMERIC DEFAULT 0,
  note TEXT,
  tape TEXT DEFAULT 'pink',
  tape_angle NUMERIC DEFAULT -3,
  pin TEXT DEFAULT 'brass',
  stamp TEXT DEFAULT 'LOVE STORY',
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ATUR ROW LEVEL SECURITY (RLS) & AKSES PUBLIK (ANON / PUBLISHABLE)
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read memories" ON public.memories;
CREATE POLICY "Allow public read memories" ON public.memories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert memories" ON public.memories;
CREATE POLICY "Allow public insert memories" ON public.memories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update memories" ON public.memories;
CREATE POLICY "Allow public update memories" ON public.memories FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete memories" ON public.memories;
CREATE POLICY "Allow public delete memories" ON public.memories FOR DELETE USING (true);

-- 3. BIKIN BUCKET STORAGE 'memory-photos' UNTUK MENAMPUNG FILE GAMBAR
INSERT INTO storage.buckets (id, name, public) 
VALUES ('memory-photos', 'memory-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 4. BUKA AKSES PUBLIC UNTUK STORAGE 'memory-photos'
DROP POLICY IF EXISTS "Allow public storage select" ON storage.objects;
CREATE POLICY "Allow public storage select" ON storage.objects 
FOR SELECT USING (bucket_id = 'memory-photos');

DROP POLICY IF EXISTS "Allow public storage upload" ON storage.objects;
CREATE POLICY "Allow public storage upload" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'memory-photos');

DROP POLICY IF EXISTS "Allow public storage update" ON storage.objects;
CREATE POLICY "Allow public storage update" ON storage.objects 
FOR UPDATE USING (bucket_id = 'memory-photos');

DROP POLICY IF EXISTS "Allow public storage delete" ON storage.objects;
CREATE POLICY "Allow public storage delete" ON storage.objects 
FOR DELETE USING (bucket_id = 'memory-photos');
`;

