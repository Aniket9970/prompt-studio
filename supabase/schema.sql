-- ==============================================================================
-- PROMPT STUDIO - Supabase Database Schema (Idempotent / Safe to re-run)
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Prompts Table
CREATE TABLE IF NOT EXISTS public.prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT 'GPT-4o',
    category TEXT NOT NULL DEFAULT 'all',
    price NUMERIC(10, 2) DEFAULT 0.00,
    is_free BOOLEAN DEFAULT true,
    image_url TEXT,
    preview_video TEXT,
    preview_video_tablet TEXT,
    image_url_tablet TEXT,
    preview_video_mobile TEXT,
    image_url_mobile TEXT,
    fallback_icon TEXT DEFAULT 'Sparkles',
    rating NUMERIC(2, 1) DEFAULT 5.0,
    reviews_count INT DEFAULT 0,
    downloads TEXT DEFAULT '0',
    uses TEXT DEFAULT '0',
    likes INT DEFAULT 0,
    prompt_template TEXT,
    prompt_snippet TEXT,
    type_label TEXT,
    creator_name TEXT NOT NULL DEFAULT 'Prompt Studio',
    creator_handle TEXT NOT NULL DEFAULT '@promptstudio',
    creator_avatar_url TEXT,
    creator_id TEXT, -- Clerk User ID
    is_popular BOOLEAN DEFAULT false,
    is_recent BOOLEAN DEFAULT true,
    key_features JSONB DEFAULT '[]'::jsonb
);

-- 3. Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    prompt_id UUID REFERENCES public.prompts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL, -- Clerk User ID
    author TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    content TEXT NOT NULL,
    avatar_url TEXT
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id TEXT NOT NULL, -- Clerk User ID
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'Completed',
    payment_method TEXT DEFAULT 'Card',
    items JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 5. Saved / Favorited Prompts Table
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id TEXT NOT NULL, -- Clerk User ID
    prompt_id UUID REFERENCES public.prompts(id) ON DELETE CASCADE,
    UNIQUE(user_id, prompt_id)
);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- 7. Public Read Policies (Safe drop and recreate)
DROP POLICY IF EXISTS "Public prompts are viewable by everyone" ON public.prompts;
CREATE POLICY "Public prompts are viewable by everyone" 
    ON public.prompts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public reviews are viewable by everyone" ON public.reviews;
CREATE POLICY "Public reviews are viewable by everyone" 
    ON public.reviews FOR SELECT USING (true);

-- Orders: Privacy Protected. Only the owning user or service role can read their orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" 
    ON public.orders FOR SELECT 
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

-- Favorites: Privacy Protected. Only the owning user or service role can read favorites
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites" 
    ON public.favorites FOR SELECT 
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

-- 8. Mutation Policies (Strictly Service-Role Server-Side Only for Catalog & Storage)

-- Prompts: All INSERT / UPDATE / DELETE mutations run exclusively through our
-- authenticated Vercel server API (/api/prompts) using SUPABASE_SERVICE_ROLE_KEY.
-- Uses modern TO service_role clauses (never deprecated auth.role()).
DROP POLICY IF EXISTS "Allow insert for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can insert prompts" ON public.prompts;
DROP POLICY IF EXISTS "Service role can insert prompts" ON public.prompts;
CREATE POLICY "Service role can insert prompts" 
    ON public.prompts FOR INSERT 
    TO service_role
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can update prompts" ON public.prompts;
DROP POLICY IF EXISTS "Service role can update prompts" ON public.prompts;
CREATE POLICY "Service role can update prompts" 
    ON public.prompts FOR UPDATE 
    TO service_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can delete prompts" ON public.prompts;
DROP POLICY IF EXISTS "Service role can delete prompts" ON public.prompts;
CREATE POLICY "Service role can delete prompts" 
    ON public.prompts FOR DELETE 
    TO service_role
    USING (true);

-- Reviews: Insert restricted to authenticated user matching user_id
DROP POLICY IF EXISTS "Allow insert for reviews" ON public.reviews;
CREATE POLICY "Users can insert reviews" 
    ON public.reviews FOR INSERT 
    WITH CHECK (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

-- Orders: Can only be placed for the current user or guest checkout
DROP POLICY IF EXISTS "Allow insert for orders" ON public.orders;
CREATE POLICY "Users can create their own orders" 
    ON public.orders FOR INSERT 
    WITH CHECK (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
        OR user_id = 'guest'
    );

DROP POLICY IF EXISTS "Users can delete their own orders" ON public.orders;
CREATE POLICY "Users can delete their own orders" 
    ON public.orders FOR DELETE 
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

-- Favorites: Restricted to current user
DROP POLICY IF EXISTS "Allow insert for favorites" ON public.favorites;
CREATE POLICY "Users can insert their own favorites" 
    ON public.favorites FOR INSERT 
    WITH CHECK (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

DROP POLICY IF EXISTS "Allow delete for favorites" ON public.favorites;
CREATE POLICY "Users can delete their own favorites" 
    ON public.favorites FOR DELETE 
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

-- ==============================================================================
-- 9. Storage Setup for Video & Image Media (Bucket: prompt-media)
-- ==============================================================================
-- Creates the public storage bucket so videos and images upload to Cloud Storage CDN
-- instead of bloating the database with heavy base64 strings.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'prompt-media',
    'prompt-media',
    true,
    52428800, -- 50 MB per file limit
    ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Public access policies for prompt-media storage bucket
DROP POLICY IF EXISTS "Allow public download of prompt-media" ON storage.objects;
CREATE POLICY "Allow public download of prompt-media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'prompt-media');

-- Storage writes: Strictly restricted to service_role (never allow anonymous public uploads)
DROP POLICY IF EXISTS "Public media upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow public upload of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized upload of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload prompt-media" ON storage.objects;
CREATE POLICY "Service role can upload prompt-media"
    ON storage.objects FOR INSERT
    TO service_role
    WITH CHECK (bucket_id = 'prompt-media');

DROP POLICY IF EXISTS "Allow update of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized update of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update prompt-media" ON storage.objects;
CREATE POLICY "Service role can update prompt-media"
    ON storage.objects FOR UPDATE
    TO service_role
    USING (bucket_id = 'prompt-media');

DROP POLICY IF EXISTS "Allow delete of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized delete of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete prompt-media" ON storage.objects;
CREATE POLICY "Service role can delete prompt-media"
    ON storage.objects FOR DELETE
    TO service_role
    USING (bucket_id = 'prompt-media');

-- ==============================================================================
-- 10. Subscriptions Table (Server-Tracked 30-Day Free Trial + Stripe $9/mo Pro)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
    user_id TEXT PRIMARY KEY,
    email TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    status TEXT NOT NULL DEFAULT 'free' CHECK (status IN ('free', 'trialing', 'active', 'past_due', 'canceled', 'expired')),
    trial_started_at TIMESTAMP WITH TIME ZONE,
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT UNIQUE,
    stripe_price_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer ON public.subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_sub ON public.subscriptions(stripe_subscription_id);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own subscription" ON public.subscriptions;
CREATE POLICY "Users can view their own subscription"
    ON public.subscriptions FOR SELECT
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

DROP POLICY IF EXISTS "Service role manages subscriptions" ON public.subscriptions;
CREATE POLICY "Service role manages subscriptions"
    ON public.subscriptions FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Restricted SECURITY DEFINER RPC for prompt copy tracking
CREATE OR REPLACE FUNCTION public.increment_prompt_uses(prompt_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.prompts
    SET uses = (COALESCE(NULLIF(regexp_replace(uses, '[^0-9]', '', 'g'), ''), '0')::INT + 1)::TEXT
    WHERE id = prompt_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_prompt_uses(UUID) TO anon, authenticated, service_role;

-- 9. Newsletter Subscribers (Strictly private — service_role only)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    email TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL DEFAULT 'footer',
    referrer TEXT,
    user_agent TEXT
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role can manage newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Service role can manage newsletter subscribers"
    ON public.newsletter_subscribers FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ==============================================================================
-- 11. MCP API Keys Table (Hashed Personal API Keys for Remote MCP Server)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.mcp_api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id TEXT NOT NULL, -- Clerk User ID
    name TEXT NOT NULL DEFAULT 'Default Key',
    key_prefix TEXT NOT NULL, -- Display-only prefix (e.g. pps_live_xxxxxxxx)
    key_hash TEXT NOT NULL UNIQUE, -- SHA-256 hex digest of full API key
    last_used_at TIMESTAMP WITH TIME ZONE,
    request_count BIGINT NOT NULL DEFAULT 0,
    revoked_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_mcp_api_keys_user_id ON public.mcp_api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_mcp_api_keys_key_hash ON public.mcp_api_keys(key_hash);

ALTER TABLE public.mcp_api_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own MCP API keys" ON public.mcp_api_keys;
CREATE POLICY "Users can view their own MCP API keys"
    ON public.mcp_api_keys FOR SELECT
    USING (
        auth.jwt() ->> 'sub' = user_id
        OR auth.role() = 'service_role'
        OR (auth.role() = 'authenticated' AND (auth.uid())::text = user_id)
    );

DROP POLICY IF EXISTS "Service role manages MCP API keys" ON public.mcp_api_keys;
CREATE POLICY "Service role manages MCP API keys"
    ON public.mcp_api_keys FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
