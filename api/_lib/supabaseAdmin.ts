import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdmin) return cachedAdmin;

  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Server misconfiguration: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables.'
    );
  }

  cachedAdmin = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedAdmin;
}

export function mapPromptPayloadToRow(prompt: Record<string, any>): Record<string, any> {
  const priceRaw = prompt.price;
  const isFree =
    prompt.isFree !== undefined
      ? Boolean(prompt.isFree)
      : priceRaw === 'Free' || priceRaw === 0 || priceRaw === undefined || priceRaw === null;
  const numPrice = isFree ? 0 : Number(priceRaw) || 0;
  const creatorHandle = String(prompt.creator?.handle || prompt.creatorHandle || 'promptstudio').replace(/^@+/, '');
  const creatorName = String(prompt.creator?.name || prompt.creatorName || 'PROMPT STUDIO');
  const template = String(prompt.promptTemplate || '');

  return {
    title: String(prompt.title || '').trim(),
    description: String(prompt.description || '').trim(),
    model: String(prompt.model || 'AI APP').trim(),
    category: String(prompt.category || 'ai').trim(),
    price: numPrice,
    is_free: isFree,
    image_url: prompt.imageUrl ? String(prompt.imageUrl).trim() : null,
    preview_video: prompt.previewVideo ? String(prompt.previewVideo).trim() : null,
    preview_video_tablet: prompt.previewVideoTablet ? String(prompt.previewVideoTablet).trim() : null,
    image_url_tablet: prompt.imageUrlTablet ? String(prompt.imageUrlTablet).trim() : null,
    preview_video_mobile: prompt.previewVideoMobile ? String(prompt.previewVideoMobile).trim() : null,
    image_url_mobile: prompt.imageUrlMobile ? String(prompt.imageUrlMobile).trim() : null,
    fallback_icon: String(prompt.fallbackIcon || 'Sparkles'),
    rating: Number(prompt.rating) || 5.0,
    reviews_count: Number(prompt.reviewsCount) || 0,
    downloads: String(prompt.downloads || '1'),
    uses: String(prompt.uses || '1'),
    likes: Number(prompt.likes) || 1,
    prompt_template: template,
    prompt_snippet: String(prompt.promptSnippet || (template ? `${template.slice(0, 140)}...` : '')),
    type_label: String(prompt.typeLabel || 'Interactive App').trim(),
    creator_name: creatorName,
    creator_handle: creatorHandle,
    creator_avatar_url:
      prompt.creator?.avatarUrl ||
      `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(creatorHandle)}&backgroundColor=1a1a18`,
    creator_id: prompt.creatorId ? String(prompt.creatorId) : null,
    is_popular: prompt.isPopular !== undefined ? Boolean(prompt.isPopular) : true,
    is_recent: true,
    key_features: Array.isArray(prompt.keyFeatures) ? prompt.keyFeatures : [],
  };
}
