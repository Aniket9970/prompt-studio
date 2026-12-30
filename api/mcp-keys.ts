import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setNoStoreHeaders } from './_lib/auth.js';
import { authenticateClerkUser } from './_lib/dodo.js';
import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';
import {
  generateMcpApiKey,
  isMissingTableError,
  resolveSubscriptionAccess,
} from './_lib/mcpAuth.js';

const MAX_ACTIVE_KEYS = 5;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (!['GET', 'POST', 'DELETE'].includes(req.method || '')) {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateClerkUser(req);
  if (auth.ok === false) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const access = await resolveSubscriptionAccess(supabaseAdmin, auth.userId);

    // LIST active keys
    if (req.method === 'GET') {
      const { data: keys, error } = await supabaseAdmin
        .from('mcp_api_keys')
        .select('id, name, key_prefix, created_at, last_used_at, request_count')
        .eq('user_id', auth.userId)
        .is('revoked_at', null)
        .order('created_at', { ascending: false });

      if (isMissingTableError(error)) {
        return res.status(503).json({
          error:
            'MCP API keys table is not initialized yet. Run Section 11 of supabase/schema.sql in Supabase SQL Editor.',
          code: 'TABLE_MISSING',
          access,
        });
      }

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json({
        keys: keys || [],
        access,
        maxKeys: MAX_ACTIVE_KEYS,
      });
    }

    // CREATE new API key
    if (req.method === 'POST') {
      const body =
        typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const rawName =
        typeof body.name === 'string' && body.name.trim()
          ? body.name.trim()
          : 'Cursor / Claude / Antigravity';
      const name = rawName.slice(0, 60);

      const { count, error: countErr } = await supabaseAdmin
        .from('mcp_api_keys')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', auth.userId)
        .is('revoked_at', null);

      if (isMissingTableError(countErr)) {
        return res.status(503).json({
          error:
            'MCP API keys table is not initialized yet. Run Section 11 of supabase/schema.sql in Supabase SQL Editor.',
          code: 'TABLE_MISSING',
          access,
        });
      }

      if (countErr) {
        return res.status(500).json({ error: countErr.message });
      }

      if ((count || 0) >= MAX_ACTIVE_KEYS) {
        return res.status(400).json({
          error: `Maximum of ${MAX_ACTIVE_KEYS} active API keys reached. Revoke an unused key first.`,
        });
      }

      const { rawKey, keyPrefix, keyHash } = generateMcpApiKey();

      const { data: inserted, error: insertErr } = await supabaseAdmin
        .from('mcp_api_keys')
        .insert([
          {
            user_id: auth.userId,
            name,
            key_prefix: keyPrefix,
            key_hash: keyHash,
          },
        ])
        .select('id, name, key_prefix, created_at, last_used_at, request_count')
        .single();

      if (insertErr) {
        if (isMissingTableError(insertErr)) {
          return res.status(503).json({
            error:
              'MCP API keys table is not initialized yet. Run Section 11 of supabase/schema.sql in Supabase SQL Editor.',
            code: 'TABLE_MISSING',
            access,
          });
        }
        return res.status(500).json({ error: insertErr.message });
      }

      return res.status(201).json({
        key: inserted,
        rawKey,
        access,
      });
    }

    // REVOKE API key
    if (req.method === 'DELETE') {
      const body =
        typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const id =
        (typeof req.query.id === 'string' && req.query.id.trim()) ||
        (typeof body.id === 'string' && body.id.trim()) ||
        '';

      if (!id) {
        return res.status(400).json({ error: 'API key id is required.' });
      }

      const { data: updated, error } = await supabaseAdmin
        .from('mcp_api_keys')
        .update({
          revoked_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', auth.userId)
        .is('revoked_at', null)
        .select('id')
        .maybeSingle();

      if (isMissingTableError(error)) {
        return res.status(503).json({
          error:
            'MCP API keys table is not initialized yet. Run Section 11 of supabase/schema.sql in Supabase SQL Editor.',
          code: 'TABLE_MISSING',
          access,
        });
      }

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      if (!updated) {
        return res.status(404).json({ error: 'API key not found or already revoked.' });
      }

      return res.status(200).json({ revoked: true, id: updated.id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'MCP API keys error.' });
  }
}
