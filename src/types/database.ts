// Temporary types until Supabase regenerates the types file
export interface Artist {
  id: string;
  user_id: string;
  email: string;
  name: string;
  bio?: string;
  avatar_url?: string;
  website_url?: string;
  soundcloud_token?: string;
  soundcloud_refresh_token?: string;
  spotify_token?: string;
  spotify_refresh_token?: string;
  youtube_token?: string;
  youtube_refresh_token?: string;
  apple_token?: string;
  apple_refresh_token?: string;
  platforms?: any;
  subscription_tier?: string;
  subscription_status?: string;
  subscription_expires_at?: string;
  settings?: any;
  last_activity?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Fan {
  id: string;
  artist_id: string;
  urn: string;
  username?: string;
  display_name?: string;
  city?: string;
  country?: string;
  timezone?: string;
  metrics?: any;
  activity_log?: any[];
  last_activity?: string;
  last_sweep?: string;
  interest_score?: number;
  obsess_prob?: number;
  show_up_prob?: number;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseResponse<T> {
  data: T | null;
  error: any;
}