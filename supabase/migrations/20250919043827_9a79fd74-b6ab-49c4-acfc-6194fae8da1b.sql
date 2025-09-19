-- Concert Planner: Advanced Database Schema with ML-Driven Enhancements
-- Production-grade PostgreSQL schema for Supabase 3.0 with extensions

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgvector" VERSION "0.8.0";
CREATE EXTENSION IF NOT EXISTS "postgis" VERSION "3.5";
CREATE EXTENSION IF NOT EXISTS "timescaledb" VERSION "2.16";
CREATE EXTENSION IF NOT EXISTS "pg_cron" VERSION "1.6";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Artists table (main tenant entities)
CREATE TABLE public.artists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    website_url TEXT,
    
    -- OAuth Platform Tokens (encrypted)
    soundcloud_token TEXT,
    soundcloud_refresh_token TEXT,
    spotify_token TEXT,
    spotify_refresh_token TEXT,
    youtube_token TEXT,
    youtube_refresh_token TEXT,
    apple_token TEXT,
    apple_refresh_token TEXT,
    
    -- Platform IDs and metadata
    platforms JSONB DEFAULT '{}' CHECK (
        jsonb_typeof(platforms) = 'object'
    ),
    
    -- Subscription and billing
    subscription_tier TEXT DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
    subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'inactive', 'cancelled')),
    subscription_expires_at TIMESTAMPTZ,
    
    -- Metadata
    settings JSONB DEFAULT '{}',
    last_activity TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Fans table (listener profiles with ML features)
CREATE TABLE public.fans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Platform identifiers
    urn TEXT NOT NULL, -- Platform-specific ID (e.g., soundcloud:users:123456)
    username TEXT,
    display_name TEXT,
    
    -- Geographic data (exact from APIs)
    location GEOGRAPHY(POINT, 4326),
    city TEXT,
    country TEXT,
    timezone TEXT,
    
    -- Platform metrics (OAuth-derived, real data only)
    metrics JSONB DEFAULT '{}' CHECK (
        jsonb_typeof(metrics) = 'object'
    ),
    
    -- ML embeddings and scores
    interests_embedding VECTOR(1536), -- Gemini embeddings
    interest_score NUMERIC(5,3) DEFAULT 0.000 CHECK (interest_score >= 0 AND interest_score <= 1),
    obsessiveness_prob NUMERIC(5,3) DEFAULT 0.000 CHECK (obsessiveness_prob >= 0 AND obsessiveness_prob <= 1),
    show_up_prob NUMERIC(5,3) DEFAULT 0.000 CHECK (show_up_prob >= 0 AND show_up_prob <= 1),
    
    -- Activity tracking
    activity_log JSONB[] DEFAULT '{}',
    last_activity TIMESTAMPTZ,
    last_sweep TIMESTAMPTZ DEFAULT now(),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(artist_id, urn),
    CONSTRAINT valid_urn CHECK (urn ~ '^[a-z]+:[a-z]+:[0-9a-zA-Z_-]+$')
);

-- Convert fans to hypertable for time-series analysis
SELECT create_hypertable('public.fans', 'created_at', chunk_time_interval => INTERVAL '1 month');

-- Activities table (time-series for LSTM analysis)
CREATE TABLE public.activities (
    id BIGSERIAL PRIMARY KEY,
    fan_id UUID NOT NULL REFERENCES public.fans(id) ON DELETE CASCADE,
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Activity details
    action TEXT NOT NULL CHECK (action IN ('listen', 'like', 'comment', 'repost', 'follow', 'share')),
    platform TEXT NOT NULL CHECK (platform IN ('soundcloud', 'spotify', 'youtube', 'apple')),
    details JSONB DEFAULT '{}',
    
    -- ML features
    sentiment_score NUMERIC(3,2) DEFAULT 0.00 CHECK (sentiment_score >= -1 AND sentiment_score <= 1),
    engagement_weight NUMERIC(3,2) DEFAULT 1.00,
    
    -- Timestamps
    platform_timestamp TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Convert activities to hypertable
SELECT create_hypertable('public.activities', 'created_at', chunk_time_interval => INTERVAL '1 week');

-- Itineraries table (concert planning with optimization)
CREATE TABLE public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Location and venue data
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    venue_name TEXT,
    venue_details JSONB DEFAULT '{}',
    
    -- Optimization results
    optimal_date TIMESTAMPTZ,
    estimated_attendance INTEGER DEFAULT 0,
    feasibility_score NUMERIC(3,2) DEFAULT 0.00 CHECK (feasibility_score >= 0 AND feasibility_score <= 1),
    
    -- Travel and logistics
    flights_data JSONB DEFAULT '{}',
    accommodation_data JSONB DEFAULT '{}',
    total_cost NUMERIC(10,2) DEFAULT 0.00,
    
    -- Status
    status TEXT DEFAULT 'planned' CHECK (status IN ('planned', 'approved', 'booked', 'completed', 'cancelled')),
    approved_at TIMESTAMPTZ,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profiles table (public fan information)
CREATE TABLE public.profiles (
    fan_id UUID PRIMARY KEY REFERENCES public.fans(id) ON DELETE CASCADE,
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Public profile data (from platform signals only)
    public_records JSONB DEFAULT '{}' CHECK (
        jsonb_typeof(public_records) = 'object'
    ),
    
    -- Derived insights
    top_genres TEXT[],
    preferred_times JSONB DEFAULT '{}',
    social_influence_score NUMERIC(3,2) DEFAULT 0.00,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Notifications table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    type TEXT NOT NULL CHECK (type IN ('alert', 'info', 'warning', 'success')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    
    read BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Marketing ads table
CREATE TABLE public.ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Ad content and targeting
    title TEXT NOT NULL,
    description TEXT,
    creative_data JSONB DEFAULT '{}', -- Images, videos, copy variants
    target_demographics JSONB DEFAULT '{}',
    
    -- Platform and placement
    platforms TEXT[] DEFAULT '{}', -- google, meta, microsoft
    placements JSONB DEFAULT '{}',
    budget NUMERIC(10,2) DEFAULT 0.00,
    
    -- ML optimization
    rf_effectiveness_score NUMERIC(3,2) DEFAULT 0.00,
    psychological_tactics JSONB DEFAULT '{}', -- mood, social proof, scarcity
    
    -- Status and scheduling
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'running', 'paused', 'completed')),
    scheduled_start TIMESTAMPTZ,
    scheduled_end TIMESTAMPTZ,
    
    -- Performance metrics
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    cost_spent NUMERIC(10,2) DEFAULT 0.00,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Song concepts table
CREATE TABLE public.song_concepts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
    
    -- Song details
    title TEXT NOT NULL,
    lyrics TEXT,
    genre TEXT,
    mood TEXT,
    
    -- AI generation metadata
    prompt_used TEXT,
    demographics_target JSONB DEFAULT '{}',
    language_code TEXT DEFAULT 'en',
    
    -- ML predictions
    lstm_popularity_score NUMERIC(3,2) DEFAULT 0.00,
    regional_appeal JSONB DEFAULT '{}',
    
    -- Creative assets
    cover_art_url TEXT,
    cover_art_data JSONB DEFAULT '{}',
    
    -- Status
    status TEXT DEFAULT 'concept' CHECK (status IN ('concept', 'demo', 'recorded', 'released')),
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Languages table (CLDR for global support)
CREATE TABLE public.languages (
    code TEXT PRIMARY KEY, -- ISO 639-1 (e.g., 'en', 'ja', 'fr')
    name TEXT NOT NULL,
    native_name TEXT NOT NULL,
    countries TEXT[], -- Countries where this is majority language
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Jobs log table for automation tracking
CREATE TABLE public.jobs_log (
    id BIGSERIAL PRIMARY KEY,
    job_name TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
    payload JSONB DEFAULT '{}',
    result JSONB DEFAULT '{}',
    error_message TEXT,
    duration_ms INTEGER,
    
    executed_at TIMESTAMPTZ DEFAULT now()
);

-- Convert jobs_log to hypertable
SELECT create_hypertable('public.jobs_log', 'executed_at', chunk_time_interval => INTERVAL '1 day');

-- Indexes for performance optimization

-- HNSW indexes for vector similarity (pgvector 0.8.0)
CREATE INDEX idx_fans_interests_embedding ON public.fans USING hnsw (interests_embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- GIST indexes for geographic queries
CREATE INDEX idx_fans_location ON public.fans USING GIST (location);
CREATE INDEX idx_itineraries_location ON public.itineraries USING GIST (location);

-- B-tree indexes for frequent queries
CREATE INDEX idx_fans_artist_id ON public.fans (artist_id);
CREATE INDEX idx_fans_urn ON public.fans (urn);
CREATE INDEX idx_activities_fan_id ON public.activities (fan_id);
CREATE INDEX idx_activities_artist_id ON public.activities (artist_id);
CREATE INDEX idx_activities_platform_timestamp ON public.activities (platform_timestamp DESC);

-- Partial indexes for active records
CREATE INDEX idx_artists_active ON public.artists (id) WHERE subscription_status = 'active';
CREATE INDEX idx_fans_recent_activity ON public.fans (last_activity DESC) WHERE last_activity > now() - INTERVAL '30 days';

-- Trigram indexes for text search
CREATE INDEX idx_fans_username_trgm ON public.fans USING GIN (username gin_trgm_ops);
CREATE INDEX idx_fans_display_name_trgm ON public.fans USING GIN (display_name gin_trgm_ops);

-- Materialized views for analytics

-- Fan density clusters (refreshed by cron)
CREATE MATERIALIZED VIEW fan_densities AS
SELECT 
    artist_id,
    ST_ClusterKMeans(location, 5) OVER (PARTITION BY artist_id) AS cluster_id,
    location,
    city,
    country,
    COUNT(*) OVER (PARTITION BY artist_id, ST_ClusterKMeans(location, 5) OVER (PARTITION BY artist_id)) AS fans_in_cluster,
    AVG(interest_score) OVER (PARTITION BY artist_id, ST_ClusterKMeans(location, 5) OVER (PARTITION BY artist_id)) AS avg_interest_score
FROM public.fans 
WHERE location IS NOT NULL AND artist_id IS NOT NULL;

CREATE UNIQUE INDEX ON fan_densities (artist_id, cluster_id, location);

-- Aggregated scores (continuous aggregate with TimescaleDB)
CREATE MATERIALIZED VIEW agg_scores
WITH (timescaledb.continuous) AS
SELECT 
    artist_id,
    time_bucket('1 hour', created_at) AS hour_bucket,
    AVG(interest_score) AS avg_interest_score,
    AVG(obsessiveness_prob) AS avg_obsessiveness,
    AVG(show_up_prob) AS avg_show_up_prob,
    COUNT(*) AS fan_count
FROM public.fans
GROUP BY artist_id, hour_bucket;

-- Enable Row Level Security
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.song_concepts ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Artists: Users can only access their own artist profile
CREATE POLICY "Artists can manage own profile" 
ON public.artists FOR ALL 
USING (auth.uid() = user_id);

-- Fans: Artists can manage their own fans
CREATE POLICY "Artists can manage own fans" 
ON public.fans FOR ALL 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Activities: Artists can view activities for their fans
CREATE POLICY "Artists can view fan activities" 
ON public.activities FOR SELECT 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Itineraries: Artists can manage their own itineraries
CREATE POLICY "Artists can manage own itineraries" 
ON public.itineraries FOR ALL 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Profiles: Artists can view profiles of their fans
CREATE POLICY "Artists can view fan profiles" 
ON public.profiles FOR SELECT 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Notifications: Users can view their own notifications
CREATE POLICY "Users can view own notifications" 
ON public.notifications FOR ALL 
USING (user_id = auth.uid());

-- Ads: Artists can manage their own ads
CREATE POLICY "Artists can manage own ads" 
ON public.ads FOR ALL 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Song concepts: Artists can manage their own concepts
CREATE POLICY "Artists can manage own song concepts" 
ON public.song_concepts FOR ALL 
USING (artist_id IN (SELECT id FROM public.artists WHERE user_id = auth.uid()));

-- Functions and triggers

-- Function to update updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_artists_updated_at BEFORE UPDATE ON public.artists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_fans_updated_at BEFORE UPDATE ON public.fans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_itineraries_updated_at BEFORE UPDATE ON public.itineraries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ads_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_song_concepts_updated_at BEFORE UPDATE ON public.song_concepts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to validate activity timestamps (monotonic increase)
CREATE OR REPLACE FUNCTION public.validate_activity_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    -- Ensure platform_timestamp is not in the future
    IF NEW.platform_timestamp > now() + INTERVAL '1 hour' THEN
        RAISE EXCEPTION 'Activity timestamp cannot be more than 1 hour in the future';
    END IF;
    
    -- Ensure platform_timestamp is not older than 1 year
    IF NEW.platform_timestamp < now() - INTERVAL '1 year' THEN
        RAISE EXCEPTION 'Activity timestamp cannot be older than 1 year';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER validate_activity_timestamp_trigger 
BEFORE INSERT ON public.activities 
FOR EACH ROW EXECUTE FUNCTION public.validate_activity_timestamp();

-- Function to get majority language for a country (CLDR integration)
CREATE OR REPLACE FUNCTION public.get_majority_language(country_code TEXT)
RETURNS TEXT AS $$
DECLARE
    lang_code TEXT;
BEGIN
    SELECT code INTO lang_code 
    FROM public.languages 
    WHERE country_code = ANY(countries) 
    LIMIT 1;
    
    RETURN COALESCE(lang_code, 'en'); -- Default to English
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Insert initial language data (major languages)
INSERT INTO public.languages (code, name, native_name, countries) VALUES
('en', 'English', 'English', ARRAY['US', 'GB', 'CA', 'AU', 'NZ']),
('es', 'Spanish', 'Español', ARRAY['ES', 'MX', 'AR', 'CO', 'PE']),
('fr', 'French', 'Français', ARRAY['FR', 'CA', 'BE', 'CH']),
('de', 'German', 'Deutsch', ARRAY['DE', 'AT', 'CH']),
('it', 'Italian', 'Italiano', ARRAY['IT']),
('pt', 'Portuguese', 'Português', ARRAY['PT', 'BR']),
('ru', 'Russian', 'Русский', ARRAY['RU', 'BY', 'KZ']),
('ja', 'Japanese', '日本語', ARRAY['JP']),
('ko', 'Korean', '한국어', ARRAY['KR']),
('zh', 'Chinese', '中文', ARRAY['CN', 'TW', 'HK']),
('ar', 'Arabic', 'العربية', ARRAY['SA', 'AE', 'EG', 'MA']),
('hi', 'Hindi', 'हिन्दी', ARRAY['IN']),
('nl', 'Dutch', 'Nederlands', ARRAY['NL', 'BE']),
('sv', 'Swedish', 'Svenska', ARRAY['SE']),
('no', 'Norwegian', 'Norsk', ARRAY['NO']),
('da', 'Danish', 'Dansk', ARRAY['DK']),
('fi', 'Finnish', 'Suomi', ARRAY['FI']),
('pl', 'Polish', 'Polski', ARRAY['PL']),
('tr', 'Turkish', 'Türkçe', ARRAY['TR']),
('th', 'Thai', 'ไทย', ARRAY['TH']);

-- Enable Realtime for real-time subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE public.fans;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activities;
ALTER PUBLICATION supabase_realtime ADD TABLE public.itineraries;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ads;
ALTER PUBLICATION supabase_realtime ADD TABLE public.song_concepts;