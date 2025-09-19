-- Create artists table with proper schema
CREATE TABLE public.artists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  website_url TEXT,
  soundcloud_token TEXT,
  soundcloud_refresh_token TEXT,
  spotify_token TEXT,
  spotify_refresh_token TEXT,
  youtube_token TEXT,
  youtube_refresh_token TEXT,
  apple_token TEXT,
  apple_refresh_token TEXT,
  platforms JSONB DEFAULT '{}',
  subscription_tier TEXT DEFAULT 'free',
  subscription_status TEXT DEFAULT 'active',
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  settings JSONB DEFAULT '{}',
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create fans table with proper schema
CREATE TABLE public.fans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  urn TEXT NOT NULL,
  username TEXT,
  display_name TEXT,
  city TEXT,
  country TEXT,
  timezone TEXT,
  metrics JSONB DEFAULT '{}',
  activity_log JSONB DEFAULT '[]',
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_sweep TIMESTAMP WITH TIME ZONE DEFAULT now(),
  interest_score DECIMAL(3,2) DEFAULT 0.5,
  obsess_prob DECIMAL(3,2) DEFAULT 0.0,
  show_up_prob DECIMAL(3,2) DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(artist_id, urn)
);

-- Enable Row Level Security on all tables
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fans ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for artists table
CREATE POLICY "Users can view their own artist profile" 
ON public.artists 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own artist profile" 
ON public.artists 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own artist profile" 
ON public.artists 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own artist profile" 
ON public.artists 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create RLS policies for fans table
CREATE POLICY "Artists can view their own fans" 
ON public.fans 
FOR SELECT 
USING (
  artist_id IN (
    SELECT id FROM public.artists WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Artists can create fans for their profile" 
ON public.fans 
FOR INSERT 
WITH CHECK (
  artist_id IN (
    SELECT id FROM public.artists WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Artists can update their own fans" 
ON public.fans 
FOR UPDATE 
USING (
  artist_id IN (
    SELECT id FROM public.artists WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Artists can delete their own fans" 
ON public.fans 
FOR DELETE 
USING (
  artist_id IN (
    SELECT id FROM public.artists WHERE user_id = auth.uid()
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_artists_updated_at
  BEFORE UPDATE ON public.artists
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_fans_updated_at
  BEFORE UPDATE ON public.fans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_artists_user_id ON public.artists(user_id);
CREATE INDEX idx_fans_artist_id ON public.fans(artist_id);
CREATE INDEX idx_fans_urn ON public.fans(urn);
CREATE INDEX idx_fans_interest_score ON public.fans(interest_score);
CREATE INDEX idx_fans_last_activity ON public.fans(last_activity);