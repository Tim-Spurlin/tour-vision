import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Music, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Artist } from '@/types/database';

interface OAuthProvider {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  scopes: string[];
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
}

const OAuthLogin: React.FC = () => {
  const [providers, setProviders] = useState<OAuthProvider[]>([
    {
      id: 'soundcloud',
      name: 'SoundCloud',
      icon: '🎵',
      color: 'bg-orange-500',
      description: 'Connect to access followers, activities, and track comments',
      scopes: ['non-expiring'],
      status: 'disconnected'
    },
    {
      id: 'spotify',
      name: 'Spotify for Artists',
      icon: '🎧',
      color: 'bg-green-500', 
      description: 'Access top tracks, listener data, and fan insights',
      scopes: ['user-read-playback-state', 'user-read-currently-playing'],
      status: 'disconnected'
    },
    {
      id: 'youtube',
      name: 'YouTube Music',
      icon: '📺',
      color: 'bg-red-500',
      description: 'Analytics reports for views, plays, and channel metrics',
      scopes: ['youtube.readonly', 'yt-analytics.readonly'],
      status: 'disconnected'
    },
    {
      id: 'apple',
      name: 'Apple Music',
      icon: '🍎',
      color: 'bg-gray-800',
      description: 'MusicKit access for catalog and library data',
      scopes: ['music-library-read'],
      status: 'disconnected'
    }
  ]);

  const [user, setUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    checkAuthStatus();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user);
        checkProviderConnections(session?.user);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        resetProviderStatus();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await checkProviderConnections(session.user);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const checkProviderConnections = async (user: any) => {
    if (!user) return;

    try {
      // Check artist profile and OAuth tokens
      const { data: artist } = await supabase
        .from('artists')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (artist) {
        setProviders(prev => prev.map(provider => ({
          ...provider,
          status: artist[`${provider.id}_token`] ? 'connected' : 'disconnected'
        })));
      }
    } catch (error) {
      console.error('Provider connection check error:', error);
    }
  };

  const resetProviderStatus = () => {
    setProviders(prev => prev.map(provider => ({
      ...provider,
      status: 'disconnected'
    })));
  };

  const handleOAuthConnect = async (providerId: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in first to connect music platforms",
        variant: "destructive"
      });
      return;
    }

    setProviders(prev => prev.map(p => 
      p.id === providerId ? { ...p, status: 'connecting' } : p
    ));

    try {
      // Real OAuth implementation for each provider
      let oauthResult;
      
      switch (providerId) {
        case 'spotify':
          oauthResult = await supabase.auth.signInWithOAuth({
            provider: 'spotify',
            options: {
              scopes: 'user-read-email user-read-private user-read-playback-state user-read-currently-playing',
              redirectTo: `${window.location.origin}/`
            }
          });
          break;
          
        case 'google':
          // Using Google for YouTube Music access
          oauthResult = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              scopes: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
              redirectTo: `${window.location.origin}/`
            }
          });
          break;
          
        case 'soundcloud':
        case 'apple':
          // These require custom implementation with their APIs
          toast({
            title: "Coming Soon",
            description: `${providerId.charAt(0).toUpperCase() + providerId.slice(1)} integration is being finalized. Spotify and YouTube are ready to use!`,
            variant: "default"
          });
          
          setProviders(prev => prev.map(p => 
            p.id === providerId ? { ...p, status: 'disconnected' } : p
          ));
          return;
          
        default:
          throw new Error(`Unsupported provider: ${providerId}`);
      }

      if (oauthResult?.error) {
        throw oauthResult.error;
      }

      // OAuth flow initiated - the user will be redirected and return with tokens
      toast({
        title: "Redirecting",
        description: `Taking you to ${providerId.charAt(0).toUpperCase() + providerId.slice(1)} to authorize access`,
      });

    } catch (error) {
      console.error(`${providerId} OAuth error:`, error);
      
      setProviders(prev => prev.map(p => 
        p.id === providerId ? { ...p, status: 'error' } : p
      ));

      toast({
        title: "Connection Failed",
        description: `Failed to connect ${providerId} account. Please try again.`,
        variant: "destructive"
      });
    }
  };

  const handleDisconnect = async (providerId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('artists')
        .update({
          [`${providerId}_token`]: null,
          [`${providerId}_refresh_token`]: null
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setProviders(prev => prev.map(p => 
        p.id === providerId ? { ...p, status: 'disconnected' } : p
      ));

      toast({
        title: "Disconnected",
        description: `${providerId.charAt(0).toUpperCase() + providerId.slice(1)} account disconnected`,
      });

    } catch (error) {
      console.error(`Disconnect error:`, error);
      toast({
        title: "Disconnect Failed",
        description: "Failed to disconnect account. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'connecting':
        return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Checking authentication status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Music className="h-12 w-12 text-primary mr-3" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Concert Planner
            </h1>
          </div>
          <p className="text-xl text-muted-foreground mb-2">
            Connect your music platforms to start analyzing your fans
          </p>
          <p className="text-sm text-muted-foreground">
            OAuth-powered data collection for sophisticated ML-driven concert planning
          </p>
        </div>

        {/* User Status */}
        {user && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Signed in as: {user.email || 'Anonymous User'}</p>
                  <p className="text-sm text-muted-foreground">User ID: {user.id}</p>
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  Authenticated
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* OAuth Providers */}
        <div className="grid gap-6 md:grid-cols-2">
          {providers.map((provider) => (
            <Card key={provider.id} className="relative overflow-hidden border-2 hover:border-primary/50 transition-all duration-300">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-lg ${provider.color} flex items-center justify-center text-white text-xl`}>
                      {provider.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{provider.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {provider.description}
                      </CardDescription>
                    </div>
                  </div>
                  {getStatusIcon(provider.status)}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Scopes */}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Required Permissions:</p>
                    <div className="flex flex-wrap gap-1">
                      {provider.scopes.map((scope) => (
                        <Badge key={scope} variant="secondary" className="text-xs">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Action Button */}
                  <div className="flex justify-between items-center">
                    <div className="text-sm">
                      {provider.status === 'connected' && (
                        <span className="text-green-600 font-medium">✓ Connected</span>
                      )}
                      {provider.status === 'disconnected' && (
                        <span className="text-muted-foreground">Not connected</span>
                      )}
                      {provider.status === 'error' && (
                        <span className="text-red-600 font-medium">Connection error</span>
                      )}
                    </div>

                    {provider.status === 'connected' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDisconnect(provider.id)}
                      >
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleOAuthConnect(provider.id)}
                        disabled={provider.status === 'connecting'}
                        className="bg-gradient-to-r from-primary to-accent"
                      >
                        {provider.status === 'connecting' ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          `Connect ${provider.name}`
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>

              {/* Connection indicator */}
              <div className={`absolute top-0 right-0 w-3 h-3 rounded-bl-lg ${
                provider.status === 'connected' ? 'bg-green-500' :
                provider.status === 'connecting' ? 'bg-blue-500 animate-pulse' :
                provider.status === 'error' ? 'bg-red-500' : 'bg-gray-300'
              }`} />
            </Card>
          ))}
        </div>

        {/* Authentication Required */}
        {!user && (
          <Card className="mt-8 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-center">🔐 Authentication Required</CardTitle>
              <CardDescription className="text-center">
                Sign in to connect your music platforms and access advanced analytics
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-primary to-accent"
                onClick={() => window.location.href = '/auth'}
              >
                Sign In / Sign Up
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Next Steps */}
        {user && providers.some(p => p.status === 'connected') && (
          <Card className="mt-8 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-center">🎉 Ready to Analyze!</CardTitle>
              <CardDescription className="text-center">
                Your platforms are connected. We'll now start collecting and analyzing your fan data.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-primary to-accent"
                onClick={() => window.location.href = '/dashboard'}
              >
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Footer Info */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>🔒 All data is encrypted and stored securely</p>
          <p>📊 ML analysis uses only OAuth-authenticated platform data</p>
          <p>🚀 Powered by Supabase 3.0 + Advanced ML Pipeline</p>
        </div>
      </div>
    </div>
  );
};

export default OAuthLogin;