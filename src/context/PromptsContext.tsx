import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '@clerk/react';
import { PromptItem, Creator } from '../types';
import { promptMetaItems as initialDummyPrompts } from '../data/promptsMeta';
import {
  supabase,
  isSupabaseConfigured,
  mapRowToPrompt,
} from '../lib/supabase';
import {
  getCachedVideo,
  setCachedVideo,
  getAllCachedVideos,
} from '../lib/mediaCache';

export const DEFAULT_STUDIO_CREATOR: Creator = {
  name: 'propromptstudio',
  handle: 'propromptstudio',
  avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=promptstudio&backgroundColor=1a1a18',
  followers: 'Studio Library',
  isVerified: true,
};

interface PromptsContextType {
  prompts: PromptItem[];
  isLoading: boolean;
  isSupabaseLive: boolean;
  addPrompt: (
    promptData: Partial<PromptItem> & {
      title: string;
      description: string;
      promptTemplate: string;
      category: string;
    }
  ) => Promise<PromptItem>;
  deletePrompt: (id: string) => Promise<void>;
  updatePrompt: (id: string, updated: Partial<PromptItem>) => Promise<void>;
  resetPrompts: () => Promise<void>;
  getPromptById: (id: string) => PromptItem | undefined;
  refreshPrompts: () => Promise<void>;
  fetchPromptVideo: (id: string) => Promise<string | null>;
  fetchPromptTemplateFallback: (id: string) => Promise<string | null>;
  trackPromptCopy: (id: string) => void;
  trackPromptView: (id: string) => void;
  getPromptPopularity: (prompt: PromptItem) => number;
}

const PromptsContext = createContext<PromptsContextType | undefined>(undefined);

const STORAGE_KEY = 'prompt_studio_prompts_v1';

export const PERMANENTLY_EXCLUDED_IDS = [
  'ab5fed01-7def-4fda-ae08-2e096d481928',
  'fb773d9d-3444-412d-b620-04f9cc3b6b92',
  'cb090fcf-9f6c-45ee-9dd5-820a7dcef230',
  'd044676f-9179-4394-b70c-c2f914501437', // Unwanted 'hello' / 'sdfg'
  'e05f043f-9092-49f2-b747-60e5b34f024a', // Unwanted 'Cloudflare R2 Test Prompt'
  'f7e4d51a-12ec-426d-97ef-57cce5149152', // SaaS Pricing Page That Converts
];

export const PERMANENTLY_EXCLUDED_TITLES = [
  'test',
  'agent grove system',
  'rls test',
  'cloudflare r2 test prompt',
  'hello',
];

export const PromptsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getToken } = useAuth();
  const [prompts, setPrompts] = useState<PromptItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const deletedIds: string[] = JSON.parse(
        localStorage.getItem('ps_deleted_prompt_ids') || '[]'
      );
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validCached = parsed.filter((p) => {
            const id = String(p.id);
            const title = (p.title || '').toLowerCase().trim();
            if (PERMANENTLY_EXCLUDED_IDS.includes(id) || deletedIds.includes(id)) return false;
            if (PERMANENTLY_EXCLUDED_TITLES.includes(title)) return false;
            return true;
          });
          // Merge with initialDummyPrompts to ensure all R2 CDN links are active immediately
          return validCached.map((p) => {
            if (!p.previewVideo || p.previewVideo.startsWith('data:')) {
              const prefix = p.id.slice(0, 8);
              const match = initialDummyPrompts.find(
                (init) =>
                  init.id === p.id ||
                  init.id.startsWith(prefix) ||
                  init.title.toLowerCase() === (p.title || '').toLowerCase()
              );
              if (match?.previewVideo) {
                return { ...p, previewVideo: match.previewVideo };
              }
            }
            return p;
          });
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached prompts:', e);
    }
    return initialDummyPrompts;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSupabaseLive, setIsSupabaseLive] = useState<boolean>(isSupabaseConfigured);

  // Columns to fetch initially — includes preview_video and responsive tablet/mobile R2 URLs
  const PROMPT_METADATA_COLUMNS =
    'id, title, description, model, category, price, is_free, image_url, preview_video, image_url_tablet, preview_video_tablet, image_url_mobile, preview_video_mobile, fallback_icon, rating, reviews_count, downloads, uses, likes, prompt_template, prompt_snippet, type_label, creator_name, creator_handle, creator_avatar_url, is_popular, is_recent, key_features, created_at';

  // Sync prompts to localStorage cache for offline/instant initial render (stripping heavy base64 video URLs to avoid QuotaExceededError)
  useEffect(() => {
    try {
      const sanitized = prompts.map((p) => {
        if (p.previewVideo && p.previewVideo.startsWith('data:')) {
          const { previewVideo, ...rest } = p;
          return rest;
        }
        return p;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch (e) {
      console.warn('Failed to persist prompts to cache:', e);
    }
  }, [prompts]);

  // High-speed parallel video queue with 3 concurrent workers and IndexedDB persistence
  const videoQueueRef = React.useRef<string[]>([]);
  const activeWorkersRef = React.useRef<number>(0);
  const fetchedVideosSetRef = React.useRef<Set<string>>(new Set());
  const MAX_CONCURRENT_WORKERS = 3;

  // Hydrate cached videos from IndexedDB only as an initial pre-fetch placeholder
  // (never mark fetchedVideosSetRef so live Supabase preview_video URLs always win).
  useEffect(() => {
    getAllCachedVideos().then((cachedMap) => {
      const keys = Object.keys(cachedMap);
      if (keys.length > 0) {
        setPrompts((prev) =>
          prev.map((p) =>
            !p.previewVideo && cachedMap[p.id] && !cachedMap[p.id].startsWith('data:')
              ? { ...p, previewVideo: cachedMap[p.id] }
              : p
          )
        );
      }
    });
  }, []);

  const processVideoQueue = useCallback(() => {
    if (!isSupabaseConfigured) return;

    while (
      activeWorkersRef.current < MAX_CONCURRENT_WORKERS &&
      videoQueueRef.current.length > 0
    ) {
      const nextId = videoQueueRef.current.shift();
      if (!nextId || fetchedVideosSetRef.current.has(nextId)) continue;

      activeWorkersRef.current++;

      (async () => {
        try {
          // Check IndexedDB cache first for instant 0ms load
          const cached = await getCachedVideo(nextId);
          if (cached) {
            fetchedVideosSetRef.current.add(nextId);
            setPrompts((prev) =>
              prev.map((p) => (p.id === nextId ? { ...p, previewVideo: cached } : p))
            );
            return;
          }

          // Otherwise fetch from Supabase with 3.5s timeout protection
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Fetch preview timeout')), 3500)
          );
          const fetchPromise = supabase
            .from('prompts')
            .select('id, preview_video')
            .eq('id', nextId)
            .single();

          const result: any = await Promise.race([fetchPromise, timeoutPromise]);
          const data = result?.data;
          const error = result?.error;

          if (!error && data?.preview_video) {
            fetchedVideosSetRef.current.add(nextId);
            setCachedVideo(nextId, data.preview_video);
            setPrompts((prev) =>
              prev.map((p) =>
                p.id === nextId ? { ...p, previewVideo: data.preview_video } : p
              )
            );
          }
        } catch (err) {
          console.warn('Fast video load notice for prompt:', nextId, err);
        } finally {
          activeWorkersRef.current--;
          processVideoQueue();
        }
      })();
    }
  }, []);

  // Fetch a single prompt video on-demand (used when viewing prompt details or card)
  const fetchPromptVideo = useCallback(
    async (id: string): Promise<string | null> => {
      if (!id) return null;
      // If prompt already in initial dummy data, assign it immediately
      const r2Match = initialDummyPrompts.find(
        (p) => p.id === id || p.id.startsWith(id.slice(0, 8))
      );
      if (r2Match?.previewVideo) {
        setPrompts((prev) =>
          prev.map((p) => (p.id === id && !p.previewVideo ? { ...p, previewVideo: r2Match.previewVideo } : p))
        );
        fetchedVideosSetRef.current.add(id);
        return r2Match.previewVideo;
      }

      if (!isSupabaseConfigured) return null;
      if (fetchedVideosSetRef.current.has(id)) return null;

      // High priority: put at front of queue so visible card loads immediately
      if (!videoQueueRef.current.includes(id)) {
        videoQueueRef.current.unshift(id);
      }
      processVideoQueue();
      return null;
    },
    [processVideoQueue]
  );

  // Fetch prompts directly from Supabase backend
  const fetchPromptsFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    try {
      // Step 1: Rapidly fetch all prompts metadata (<1 second response time)
      const { data, error } = await supabase
        .from('prompts')
        .select(PROMPT_METADATA_COLUMNS)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch notice:', error.message);
        setIsSupabaseLive(false);
        setIsLoading(false);
        return;
      }

      setIsSupabaseLive(true);
      if (data && Array.isArray(data)) {
        // Exclude initial test prompts and any deleted IDs
        const deletedIds: string[] = JSON.parse(
          localStorage.getItem('ps_deleted_prompt_ids') || '[]'
        );

        const validRows = data.filter((row: any) => {
          const id = String(row.id);
          const title = (row.title || '').toLowerCase().trim();
          if (PERMANENTLY_EXCLUDED_IDS.includes(id) || deletedIds.includes(id)) return false;
          if (PERMANENTLY_EXCLUDED_TITLES.includes(title)) return false;
          return true;
        });

        const mappedPrompts = validRows.map((row: any) => {
          const prompt = mapRowToPrompt(row);
          // If prompt does not have a preview video yet or has old base64, check if an R2 CDN video exists
          if (!prompt.previewVideo || prompt.previewVideo.startsWith('data:')) {
            const prefix = prompt.id.slice(0, 8);
            const r2Match = initialDummyPrompts.find(
              (p) =>
                p.id === prompt.id ||
                p.id.startsWith(prefix) ||
                p.title.toLowerCase() === prompt.title.toLowerCase()
            );
            if (r2Match?.previewVideo) {
              prompt.previewVideo = r2Match.previewVideo;
            }
          }
          return prompt;
        });

        // Supabase is the single source of truth when live — always prefer the fresh
        // preview_video and image_url from Supabase over stale localStorage/IndexedDB values.
        setPrompts((prev) => {
          return mappedPrompts.map((newP) => {
            if (newP.previewVideo && !newP.previewVideo.startsWith('data:')) {
              setCachedVideo(newP.id, newP.previewVideo);
              return newP;
            }
            const existing = prev.find((p) => p.id === newP.id);
            if (existing?.previewVideo && !existing.previewVideo.startsWith('data:')) {
              return { ...newP, previewVideo: existing.previewVideo };
            }
            return newP;
          });
        });
        setIsLoading(false);

        // Step 2: Queue only prompts that still lack a video into worker pool
        mappedPrompts.forEach((p) => {
          const id = String(p.id);
          if (p.previewVideo) {
            fetchedVideosSetRef.current.add(id);
          } else if (!fetchedVideosSetRef.current.has(id) && !videoQueueRef.current.includes(id)) {
            videoQueueRef.current.push(id);
          }
        });
        processVideoQueue();
      }
    } catch (err) {
      console.warn('Failed to load prompts from Supabase:', err);
      setIsSupabaseLive(false);
    } finally {
      setIsLoading(false);
    }
  }, [processVideoQueue]);

  // Initial fetch and Realtime subscription
  useEffect(() => {
    fetchPromptsFromSupabase();

    if (!isSupabaseConfigured) return;

    // Supabase Realtime channel to keep all users in sync automatically
    const channel = supabase
      .channel('public:prompts')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'prompts' },
        () => {
          fetchPromptsFromSupabase();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPromptsFromSupabase]);

  const getApiHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    try {
      const token = (await getToken({ skipCache: true })) || (await getToken());
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      try {
        const fallback = await getToken();
        if (fallback) headers.Authorization = `Bearer ${fallback}`;
      } catch {}
    }
    return headers;
  }, [getToken]);

  // Add new prompt via authenticated server-side /api/prompts endpoint
  const addPrompt = async (
    promptData: Partial<PromptItem> & {
      title: string;
      description: string;
      promptTemplate: string;
      category: string;
    }
  ): Promise<PromptItem> => {
    const headers = await getApiHeaders();
    const res = await fetch('/api/prompts', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ prompt: promptData }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok || !payload?.data) {
      throw new Error(payload?.error || `Failed to save prompt (HTTP ${res.status}).`);
    }

    const saved = mapRowToPrompt(payload.data);
    setPrompts((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    return saved;
  };

  // Delete prompt (and linked R2 media) via authenticated server-side /api/prompts endpoint
  const deletePrompt = async (id: string): Promise<void> => {
    const headers = await getApiHeaders();
    const res = await fetch('/api/prompts', {
      method: 'DELETE',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ id }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload?.error || `Failed to delete prompt (HTTP ${res.status}).`);
    }

    try {
      const deletedIds: string[] = JSON.parse(
        localStorage.getItem('ps_deleted_prompt_ids') || '[]'
      );
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem('ps_deleted_prompt_ids', JSON.stringify(deletedIds));
      }
    } catch (e) {
      console.warn('Failed to store deleted prompt id:', e);
    }

    setPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  // Update prompt (and clean up replaced R2 media) via authenticated server-side /api/prompts endpoint
  const updatePrompt = async (id: string, updated: Partial<PromptItem>): Promise<void> => {
    const headers = await getApiHeaders();
    const res = await fetch('/api/prompts', {
      method: 'PATCH',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ id, updated }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok || !payload?.data) {
      throw new Error(payload?.error || `Failed to update prompt (HTTP ${res.status}).`);
    }

    const updatedPrompt = mapRowToPrompt(payload.data);
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? updatedPrompt : p))
    );
  };

  // Clear all prompts (requires explicit server-side creator authentication)
  const resetPrompts = async (): Promise<void> => {
    const headers = await getApiHeaders();
    const res = await fetch('/api/prompts', {
      method: 'DELETE',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ confirmReset: 'DELETE_ALL_PROMPTS' }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload?.error || `Failed to reset prompts (HTTP ${res.status}).`);
    }

    setPrompts([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  const getPromptById = (id: string) => {
    if (!id) return undefined;
    const cleanId = id.includes('--') ? id.split('--').pop()! : id;
    if (PERMANENTLY_EXCLUDED_IDS.includes(cleanId) || PERMANENTLY_EXCLUDED_IDS.includes(id)) return undefined;
    return prompts.find((p) => p.id === cleanId || p.id === id);
  };

  // Engagement tracking: Copies & Views
  const [statsTick, setStatsTick] = useState<number>(0);
  const rpcUnavailableRef = React.useRef<boolean>(false);

  const trackPromptCopy = useCallback((id: string) => {
    try {
      const key = `ps_copies_${id}`;
      const current = parseInt(localStorage.getItem(key) || '0', 10);
      localStorage.setItem(key, String(current + 1));
      setStatsTick((t) => t + 1);

      // Optimistically update prompt uses in state
      setPrompts((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            const currentUses = parseInt(p.uses || '0', 10) || 0;
            return { ...p, uses: String(currentUses + 1) };
          }
          return p;
        })
      );

      // Best effort increment via restricted SECURITY DEFINER RPC (auto-disabled if RPC returns 404)
      if (isSupabaseConfigured && !rpcUnavailableRef.current) {
        Promise.resolve(supabase.rpc('increment_prompt_uses', { prompt_id: id }))
          .then(({ error }) => {
            if (error && (error.code === 'PGRST202' || String(error.message || '').includes('404'))) {
              rpcUnavailableRef.current = true;
            }
          })
          .catch(() => {
            rpcUnavailableRef.current = true;
          });
      }
    } catch (e) {
      console.warn('Could not record prompt copy:', e);
    }
  }, []);

  const fetchPromptTemplateFallback = useCallback(async (id: string): Promise<string | null> => {
    if (!id) return null;
    try {
      const mod = await import('../data/prompts');
      const match = mod.promptItems.find((p) => p.id === id);
      if (match?.promptTemplate) {
        setPrompts((prev) =>
          prev.map((p) =>
            p.id === id && !p.promptTemplate ? { ...p, promptTemplate: match.promptTemplate } : p
          )
        );
        return match.promptTemplate;
      }
    } catch (err) {
      console.warn('Could not load fallback prompt template:', err);
    }
    return null;
  }, []);

  const trackPromptView = useCallback((id: string) => {
    try {
      const key = `ps_views_${id}`;
      const current = parseInt(localStorage.getItem(key) || '0', 10);
      localStorage.setItem(key, String(current + 1));
      setStatsTick((t) => t + 1);
    } catch (e) {
      console.warn('Could not record prompt view:', e);
    }
  }, []);

  const getPromptPopularity = useCallback(
    (prompt: PromptItem): number => {
      // Base uses / downloads / likes
      const rawUses = parseInt(prompt.uses || '0', 10) || 0;
      const rawDownloads = parseInt(prompt.downloads || '0', 10) || 0;
      const likes = prompt.likes || 0;
      const isPopularBonus = prompt.isPopular ? 10 : 0;

      // Realtime local tracking
      let localCopies = 0;
      let localViews = 0;
      try {
        localCopies = parseInt(localStorage.getItem(`ps_copies_${prompt.id}`) || '0', 10);
        localViews = parseInt(localStorage.getItem(`ps_views_${prompt.id}`) || '0', 10);
      } catch {}

      // Popularity score formula: copies count for 5 points, uses count for 3, views for 1, downloads for 2, likes for 3
      return (
        localCopies * 5 +
        rawUses * 3 +
        localViews * 1 +
        rawDownloads * 2 +
        likes * 3 +
        isPopularBonus
      );
    },
    [statsTick] // recompute when stats tick updates
  );

  return (
    <PromptsContext.Provider
      value={{
        prompts,
        isLoading,
        isSupabaseLive,
        addPrompt,
        deletePrompt,
        updatePrompt,
        resetPrompts,
        getPromptById,
        refreshPrompts: fetchPromptsFromSupabase,
        fetchPromptVideo,
        fetchPromptTemplateFallback,
        trackPromptCopy,
        trackPromptView,
        getPromptPopularity,
      }}
    >
      {children}
    </PromptsContext.Provider>
  );
};

export const usePrompts = (): PromptsContextType => {
  const context = useContext(PromptsContext);
  if (!context) {
    throw new Error('usePrompts must be used within a PromptsProvider');
  }
  return context;
};
