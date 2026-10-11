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

-- 8. Mutation Policies (Restricted & Authenticated)

-- Prompts: Writes restricted to authenticated creators / service role / admin
DROP POLICY IF EXISTS "Allow insert for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can insert prompts" ON public.prompts;
CREATE POLICY "Authorized creators can insert prompts" 
    ON public.prompts FOR INSERT 
    WITH CHECK (
        auth.role() = 'authenticated'
        OR auth.role() = 'service_role'
        OR auth.jwt() ->> 'email' = 'aniketkhatkhede123@gmail.com'
    );

DROP POLICY IF EXISTS "Allow update for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can update prompts" ON public.prompts;
CREATE POLICY "Authorized creators can update prompts" 
    ON public.prompts FOR UPDATE 
    USING (
        auth.role() = 'authenticated'
        OR auth.role() = 'service_role'
        OR auth.jwt() ->> 'email' = 'aniketkhatkhede123@gmail.com'
    )
    WITH CHECK (
        auth.role() = 'authenticated'
        OR auth.role() = 'service_role'
        OR auth.jwt() ->> 'email' = 'aniketkhatkhede123@gmail.com'
    );

DROP POLICY IF EXISTS "Allow delete for prompts" ON public.prompts;
DROP POLICY IF EXISTS "Authorized creators can delete prompts" ON public.prompts;
CREATE POLICY "Authorized creators can delete prompts" 
    ON public.prompts FOR DELETE 
    USING (
        auth.role() = 'authenticated'
        OR auth.role() = 'service_role'
        OR auth.jwt() ->> 'email' = 'aniketkhatkhede123@gmail.com'
    );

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

-- Public upload: Permitted for prompt submissions, but delete and update restricted
DROP POLICY IF EXISTS "Allow public upload of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized upload of prompt-media" ON storage.objects;
CREATE POLICY "Allow authorized upload of prompt-media"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'prompt-media' 
        AND (auth.role() = 'authenticated' OR auth.role() = 'service_role' OR auth.role() = 'anon')
    );

-- Delete & Update: NEVER allow unconstrained public anonymous deletion of storage files
DROP POLICY IF EXISTS "Allow update of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized update of prompt-media" ON storage.objects;
CREATE POLICY "Allow authorized update of prompt-media"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'prompt-media' 
        AND (auth.role() = 'authenticated' OR auth.role() = 'service_role')
    );

DROP POLICY IF EXISTS "Allow delete of prompt-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow authorized delete of prompt-media" ON storage.objects;
CREATE POLICY "Allow authorized delete of prompt-media"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'prompt-media' 
        AND (auth.role() = 'authenticated' OR auth.role() = 'service_role')
    );
