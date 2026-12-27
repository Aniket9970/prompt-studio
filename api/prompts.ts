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
          .select('id, preview_video, image_url')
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
          if (existing.preview_video && existing.preview_video !== row.preview_video) {
            await deleteR2Object(existing.preview_video).catch(() => {});
          }
          if (existing.image_url && existing.image_url !== row.image_url) {
            await deleteR2Object(existing.image_url).catch(() => {});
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
        .select('preview_video, image_url')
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

      if (
        current?.preview_video &&
        updated.previewVideo !== undefined &&
        current.preview_video !== updated.previewVideo
      ) {
        await deleteR2Object(current.preview_video).catch(() => {});
      }
      if (
        current?.image_url &&
        updated.imageUrl !== undefined &&
        current.image_url !== updated.imageUrl
      ) {
        await deleteR2Object(current.image_url).catch(() => {});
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
        .select('preview_video, image_url')
        .eq('id', id)
        .maybeSingle();

      const { error } = await supabaseAdmin.from('prompts').delete().eq('id', id);
      if (error) return res.status(500).json({ error: error.message });

      if (existing?.preview_video) {
        await deleteR2Object(existing.preview_video).catch(() => {});
      }
      if (existing?.image_url) {
        await deleteR2Object(existing.image_url).catch(() => {});
      }

      return res.status(200).json({ deleted: true, id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Prompt API error.' });
  }
}
