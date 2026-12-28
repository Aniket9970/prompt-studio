import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateCreator, setNoStoreHeaders } from './_lib/auth.js';
import { deleteR2Object } from './_lib/r2.js';
import { getSupabaseAdmin, mapPromptPayloadToRow } from './_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (!['POST', 'PATCH', 'DELETE'].includes(req.method || '')) {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateCreator(req, { requirePasskeyCookie: true });
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  try {
    const supabaseAdmin = getSupabaseAdmin();

    // CREATE (or idempotent upsert by exact title when body.upsert === true)
    if (req.method === 'POST') {
      const prompt = body.prompt || body;
      if (!prompt?.title || !prompt?.description || !prompt?.promptTemplate) {
        return res.status(400).json({ error: 'title, description, and promptTemplate are required.' });
      }

      const row = mapPromptPayloadToRow({
        ...prompt,
        creatorId: prompt.creatorId || auth.userId,
      });

      if (body.upsert === true) {
        const { data: existing } = await supabaseAdmin
          .from('prompts')
          .select('id, preview_video, image_url, preview_video_tablet, image_url_tablet, preview_video_mobile, image_url_mobile')
          .ilike('title', row.title)
          .limit(1)
          .maybeSingle();

        if (existing?.id) {
          const { data: updated, error } = await supabaseAdmin
            .from('prompts')
            .update({ ...row, updated_at: new Date().toISOString() })
            .eq('id', existing.id)
            .select()
            .single();

          if (error) return res.status(500).json({ error: error.message });

          // Clean up replaced R2 assets server-side
          const pairs: Array<[string | null | undefined, string | null | undefined]> = [
            [existing.preview_video, row.preview_video],
            [existing.image_url, row.image_url],
            [existing.preview_video_tablet, row.preview_video_tablet],
            [existing.image_url_tablet, row.image_url_tablet],
            [existing.preview_video_mobile, row.preview_video_mobile],
            [existing.image_url_mobile, row.image_url_mobile],
          ];
          for (const [oldUrl, newUrl] of pairs) {
            if (oldUrl && oldUrl !== newUrl) {
              await deleteR2Object(oldUrl).catch(() => {});
            }
          }

          return res.status(200).json({ action: 'updated', data: updated });
        }
      }

      const { data, error } = await supabaseAdmin
        .from('prompts')
        .insert([row])
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json({ action: 'created', data });
    }

    // UPDATE existing prompt by id
    if (req.method === 'PATCH') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      const updated = body.updated || body;
      if (!id) return res.status(400).json({ error: 'Prompt id is required.' });

      const { data: current } = await supabaseAdmin
        .from('prompts')
        .select('preview_video, image_url, preview_video_tablet, image_url_tablet, preview_video_mobile, image_url_mobile')
        .eq('id', id)
        .maybeSingle();

      const payload: Record<string, any> = { updated_at: new Date().toISOString() };
      if (updated.title !== undefined) payload.title = String(updated.title).trim();
      if (updated.description !== undefined) payload.description = String(updated.description).trim();
      if (updated.category !== undefined) payload.category = String(updated.category).trim();
      if (updated.model !== undefined) payload.model = String(updated.model).trim();
      if (updated.price !== undefined) {
        payload.price = typeof updated.price === 'number' ? updated.price : 0;
        payload.is_free = updated.price === 'Free' || updated.price === 0;
      }
      if (updated.imageUrl !== undefined) payload.image_url = updated.imageUrl || null;
      if (updated.previewVideo !== undefined) payload.preview_video = updated.previewVideo || null;
      if (updated.previewVideoTablet !== undefined) payload.preview_video_tablet = updated.previewVideoTablet || null;
      if (updated.imageUrlTablet !== undefined) payload.image_url_tablet = updated.imageUrlTablet || null;
      if (updated.previewVideoMobile !== undefined) payload.preview_video_mobile = updated.previewVideoMobile || null;
      if (updated.imageUrlMobile !== undefined) payload.image_url_mobile = updated.imageUrlMobile || null;
      if (updated.promptTemplate !== undefined) {
        const tpl = String(updated.promptTemplate);
        payload.prompt_template = tpl;
        payload.prompt_snippet = `${tpl.slice(0, 140)}...`;
      }
      if (updated.typeLabel !== undefined) payload.type_label = String(updated.typeLabel).trim();
      if (updated.isPopular !== undefined) payload.is_popular = Boolean(updated.isPopular);
      if (updated.creator?.name !== undefined) payload.creator_name = String(updated.creator.name).trim();
      if (updated.creator?.handle !== undefined) {
        payload.creator_handle = String(updated.creator.handle).replace(/^@+/, '').trim();
      }
      if (updated.keyFeatures !== undefined) payload.key_features = updated.keyFeatures;

      const { data, error } = await supabaseAdmin
        .from('prompts')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });

      const cleanupPairs: Array<[string | null | undefined, string | null | undefined, unknown]> = [
        [current?.preview_video, updated.previewVideo, updated.previewVideo],
        [current?.image_url, updated.imageUrl, updated.imageUrl],
        [current?.preview_video_tablet, updated.previewVideoTablet, updated.previewVideoTablet],
        [current?.image_url_tablet, updated.imageUrlTablet, updated.imageUrlTablet],
        [current?.preview_video_mobile, updated.previewVideoMobile, updated.previewVideoMobile],
        [current?.image_url_mobile, updated.imageUrlMobile, updated.imageUrlMobile],
      ];
      for (const [oldUrl, newUrl, rawVal] of cleanupPairs) {
        if (oldUrl && rawVal !== undefined && oldUrl !== newUrl) {
          await deleteR2Object(oldUrl).catch(() => {});
        }
      }

      return res.status(200).json({ data });
    }

    // DELETE single prompt (or explicit confirmed reset)
    if (req.method === 'DELETE') {
      if (body.confirmReset === 'DELETE_ALL_PROMPTS') {
        const { error } = await supabaseAdmin
          .from('prompts')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json({ deletedAll: true });
      }

      const id =
        (typeof body.id === 'string' && body.id.trim()) ||
        (typeof req.query.id === 'string' && req.query.id.trim()) ||
        '';
      if (!id) return res.status(400).json({ error: 'Prompt id is required.' });

      const { data: existing } = await supabaseAdmin
        .from('prompts')
        .select('preview_video, image_url, preview_video_tablet, image_url_tablet, preview_video_mobile, image_url_mobile')
        .eq('id', id)
        .maybeSingle();

      const { error } = await supabaseAdmin.from('prompts').delete().eq('id', id);
      if (error) return res.status(500).json({ error: error.message });

      for (const url of [
        existing?.preview_video,
        existing?.image_url,
        existing?.preview_video_tablet,
        existing?.image_url_tablet,
        existing?.preview_video_mobile,
        existing?.image_url_mobile,
      ]) {
        if (url) await deleteR2Object(url).catch(() => {});
      }

      return res.status(200).json({ deleted: true, id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Prompt API error.' });
  }
}
