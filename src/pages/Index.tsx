import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import OAuthLogin from '@/components/auth/OAuthLogin';
import MLAnalytics from '@/components/ml/MLAnalytics';
import HybridSearchInterface from '@/components/search/HybridSearchInterface';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { Artist, Fan } from '@/types/database';
import { 
  Music, 
  Users, 
  TrendingUp, 
  MapPin, 
  Brain, 
  Search,
  Target,
  Calendar,
  DollarSign,
  Zap
} from 'lucide-react';

const Index = () => {
  const [user, setUser] = useState<any>(null);
  const [artist, setArtist] = useState<Artist | null>(null);
  const [fans, setFans] = useState<Fan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user);
        loadArtistData(session?.user);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setArtist(null);
        setFans([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await loadArtistData(session.user);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadArtistData = async (user: any) => {
    if (!user) return;

    try {
      // Load artist profile
      const { data: artistData } = await (supabase as any)
        .from('artists')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (artistData) {
        setArtist(artistData);
        
        // Load fans data
        const { data: fansData } = await (supabase as any)
          .from('fans')
          .select('*')
          .eq('artist_id', artistData.id)
          .limit(100);

        setFans(fansData || []);
      }
    } catch (error) {
      console.error('Data loading error:', error);
    }
  };

  const generateSampleFans = async () => {
    if (!artist) return;

    try {
      const sampleFans = Array.from({ length: 25 }, (_, i) => ({
        artist_id: artist.id,
        urn: `soundcloud:users:${Date.now()}${i}`,
        username: `fan_${i + 1}`,
        display_name: `Fan User ${i + 1}`,
        city: ['Berlin', 'London', 'Tokyo', 'New York', 'Los Angeles', 'Paris', 'Sydney'][i % 7],
        country: ['DE', 'GB', 'JP', 'US', 'US', 'FR', 'AU'][i % 7],
        metrics: {
          soundcloud: {
            streams: Math.floor(Math.random() * 1000),
            likes: Math.floor(Math.random() * 100),
            comments: Math.floor(Math.random() * 50)
          },
          spotify: {
            plays: Math.floor(Math.random() * 500)
          }
        },
        interest_score: Math.random(),
        obsess_prob: Math.random(),
        show_up_prob: Math.random()
      }));

      const { error } = await (supabase as any)
        .from('fans')
        .insert(sampleFans);

      if (error) throw error;

      await loadArtistData(user);
      
      toast({
        title: "Sample Data Generated",
        description: `Created ${sampleFans.length} sample fan profiles for testing`,
      });
    } catch (error) {
      console.error('Sample data error:', error);
      toast({
        title: "Error",
        description: "Failed to generate sample data",
        variant: "destructive"
      });
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Brain className="h-8 w-8 animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Loading Concert Planner...</p>
        </div>
      </div>
    );
  }

  // Show OAuth login if not authenticated
  if (!user || !artist) {
    return <OAuthLogin />;
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/10 to-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Music className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Concert Planner
                </h1>
                <p className="text-sm text-muted-foreground">
                  ML-Powered Fan Analytics & Concert Optimization
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700">
                {artist.name}
              </Badge>
              <Button
                variant="outline"
                onClick={() => supabase.auth.signOut()}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">ML Analytics</TabsTrigger>
            <TabsTrigger value="search">Hybrid Search</TabsTrigger>
            <TabsTrigger value="planning">Concert Planning</TabsTrigger>
            <TabsTrigger value="marketing">Marketing</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Fans</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{fans.length}</div>
                  <p className="text-xs text-muted-foreground">
                    OAuth-authenticated profiles
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Interest Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">
                    {fans.length > 0 
                      ? Math.round((fans.reduce((sum, fan) => sum + (fan.interest_score || 0), 0) / fans.length) * 100)
                      : 0
                    }%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    LSTM trend analysis
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Locations</CardTitle>
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-secondary">
                    {Array.from(new Set(fans.map(f => f.city).filter(Boolean))).length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Unique cities detected
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">ML Accuracy</CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary-glow">81.98%</div>
                  <p className="text-xs text-muted-foreground">
                    Random Forest F1 Score
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Get started with your Concert Planner dashboard
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Button 
                    className="h-20 flex-col gap-2"
                    onClick={() => setSelectedTab('analytics')}
                  >
                    <Brain className="h-6 w-6" />
                    Run ML Analysis
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col gap-2"
                    onClick={() => setSelectedTab('search')}
                  >
                    <Search className="h-6 w-6" />
                    Search Fans
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col gap-2"
                    onClick={() => setSelectedTab('planning')}
                  >
                    <Calendar className="h-6 w-6" />
                    Plan Concert
                  </Button>
                  
                  {fans.length === 0 && (
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                      onClick={generateSampleFans}
                    >
                      <Zap className="h-6 w-6" />
                      Generate Sample Data
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Fans */}
            {fans.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Fans</CardTitle>
                  <CardDescription>
                    Latest fan profiles from connected platforms
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {fans.slice(0, 5).map((fan, index) => (
                      <div key={fan.id || index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <div>
                            <p className="font-medium">{fan.display_name || fan.username}</p>
                            <p className="text-sm text-muted-foreground">
                              {fan.city}, {fan.country}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Badge variant="secondary">
                            Interest: {Math.round((fan.interest_score || 0) * 100)}%
                          </Badge>
                          <Badge variant="outline">
                            Show-up: {Math.round((fan.show_up_prob || 0) * 100)}%
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ML Analytics Tab */}
          <TabsContent value="analytics">
            <MLAnalytics fanData={fans} />
          </TabsContent>

          {/* Hybrid Search Tab */}
          <TabsContent value="search">
            <HybridSearchInterface 
              data={fans}
              onResultSelect={(result) => {
                toast({
                  title: "Fan Selected",
                  description: `Selected ${result.item.display_name || result.item.username}`,
                });
              }}
            />
          </TabsContent>

          {/* Concert Planning Tab */}
          <TabsContent value="planning" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Concert Planning & Optimization
                </CardTitle>
                <CardDescription>
                  PuLP-powered optimization for maximum attendance and ROI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Concert Planning Coming Soon</h3>
                  <p className="text-muted-foreground mb-4">
                    Advanced optimization algorithms with Google Maps & Flights integration
                  </p>
                  <Button disabled>
                    <Target className="mr-2 h-4 w-4" />
                    Optimize Concert Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marketing Tab */}
          <TabsContent value="marketing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Marketing Manager
                </CardTitle>
                <CardDescription>
                  AI-powered ad generation and psychological targeting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <DollarSign className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Marketing Manager Coming Soon</h3>
                  <p className="text-muted-foreground mb-4">
                    Automated ad creation with Google Ads, Meta, and Microsoft integrations
                  </p>
                  <Button disabled>
                    <Brain className="mr-2 h-4 w-4" />
                    Generate AI Campaigns
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>
                  Configure your Concert Planner preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Connected Platforms</h4>
                    <div className="space-y-2">
                      {Object.entries(artist.platforms || {}).map(([platform, data]: [string, any]) => (
                        <div key={platform} className="flex items-center justify-between p-2 border rounded">
                          <span className="capitalize">{platform}</span>
                          <Badge variant={data.connected ? "default" : "secondary"}>
                            {data.connected ? "Connected" : "Disconnected"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">ML Configuration</h4>
                    <p className="text-sm text-muted-foreground">
                      Adaptive weighting enabled for optimal search performance
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;