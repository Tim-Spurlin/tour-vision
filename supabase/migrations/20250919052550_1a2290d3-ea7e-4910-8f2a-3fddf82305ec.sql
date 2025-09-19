-- Enable Spotify OAuth provider
-- This requires manual configuration in Supabase dashboard

-- Enable Google OAuth provider for YouTube access  
-- This requires manual configuration in Supabase dashboard

-- Create edge function for handling OAuth callbacks and token management
CREATE OR REPLACE FUNCTION public.handle_oauth_callback()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update artist profile when OAuth tokens are received
  INSERT INTO public.artists (
    user_id,
    email,
    name,
    platforms,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    '{}',
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET
    updated_at = NOW(),
    last_activity = NOW();
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user OAuth sign-ins
CREATE OR REPLACE TRIGGER on_auth_user_created_oauth
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  WHEN (NEW.raw_app_meta_data->>'provider' IN ('spotify', 'google'))
  EXECUTE FUNCTION public.handle_oauth_callback();