import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Search, Settings, Brain, Target, Zap, Network, Filter, TrendingUp } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import useHybridSearch from '@/hooks/useHybridSearch';
import { SearchResult } from '@/lib/hybrid-search';

export interface HybridSearchInterfaceProps {
  data: any[];
  onResultSelect?: (result: SearchResult) => void;
  className?: string;
}

const HybridSearchInterface: React.FC<HybridSearchInterfaceProps> = ({
  data,
  onResultSelect,
  className = ""
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['all']);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const {
    isInitialized,
    isSearching,
    results,
    error,
    performanceMetrics,
    adaptiveWeights,
    initializeSearch,
    search,
    updateConfig,
    resetAdaptiveWeights,
    getConfig
  } = useHybridSearch({
    autoInit: true,
    config: {
      enableFaiss: true,
      enableHNSW: true,
      enableSemantic: true,
      enableKeyword: true,
      enableFuzzy: true,
      enableNeuralGraph: true,
      adaptiveWeighting: true
    }
  });

  const [configWeights, setConfigWeights] = useState({
    faiss: 25,
    hnsw: 20,
    semantic: 25,
    keyword: 15,
    fuzzy: 10,
    neuralGraph: 5
  });

  const handleSearch = useCallback(async () => {
    if (!query.trim() || !isInitialized) return;

    try {
      const searchOptions = selectedMethods.includes('all') 
        ? {} 
        : { method: selectedMethods[0] };

      const searchResults = await search(query, data, { 
        limit: 50,
        ...searchOptions
      });
      
      setSearchResults(searchResults);
    } catch (err) {
      toast({
        title: "Search Error",
        description: "Failed to perform search. Please try again.",
        variant: "destructive"
      });
    }
  }, [query, data, isInitialized, search, selectedMethods]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleWeightChange = (method: string, value: number[]) => {
    const newWeights = { ...configWeights, [method]: value[0] };
    setConfigWeights(newWeights);
    
    // Update search engine config
    updateConfig({
      weights: {
        faiss: newWeights.faiss / 100,
        hnsw: newWeights.hnsw / 100,
        semantic: newWeights.semantic / 100,
        keyword: newWeights.keyword / 100,
        fuzzy: newWeights.fuzzy / 100,
        neuralGraph: newWeights.neuralGraph / 100
      }
    });
  };

  const toggleMethod = (method: string) => {
    if (method === 'all') {
      setSelectedMethods(['all']);
    } else {
      const newMethods = selectedMethods.includes('all') 
        ? [method]
        : selectedMethods.includes(method)
          ? selectedMethods.filter(m => m !== method)
          : [...selectedMethods.filter(m => m !== 'all'), method];
      
      setSelectedMethods(newMethods.length === 0 ? ['all'] : newMethods);
    }
  };

  const getMethodColor = (method: string) => {
    const colors: Record<string, string> = {
      faiss: 'bg-blue-500',
      hnsw: 'bg-green-500',
      semantic: 'bg-purple-500',
      keyword: 'bg-orange-500',
      fuzzy: 'bg-pink-500',
      neuralGraph: 'bg-indigo-500',
      hybrid: 'bg-gradient-to-r from-primary to-accent'
    };
    return colors[method] || 'bg-gray-500';
  };

  const getMethodIcon = (method: string) => {
    const icons: Record<string, React.ReactNode> = {
      faiss: <Target className="h-4 w-4" />,
      hnsw: <Network className="h-4 w-4" />,
      semantic: <Brain className="h-4 w-4" />,
      keyword: <Search className="h-4 w-4" />,
      fuzzy: <Filter className="h-4 w-4" />,
      neuralGraph: <Zap className="h-4 w-4" />,
      hybrid: <TrendingUp className="h-4 w-4" />
    };
    return icons[method] || <Search className="h-4 w-4" />;
  };

  useEffect(() => {
    if (results.length > 0) {
      setSearchResults(results);
    }
  }, [results]);

  if (!isInitialized) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="text-center">
            <Brain className="h-8 w-8 animate-pulse mx-auto mb-4" />
            <p className="text-muted-foreground">Initializing hybrid search engine...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            <p>Search engine error: {error}</p>
            <Button onClick={initializeSearch} className="mt-2">
              Retry Initialization
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Search Interface */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Hybrid Search Engine
              </CardTitle>
              <CardDescription>
                Advanced multi-method search with FAISS, HNSW, semantic, fuzzy, and neural graph algorithms
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <Settings className="h-4 w-4 mr-2" />
              {showAdvanced ? 'Hide' : 'Show'} Advanced
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search fans, locations, behaviors, or any data..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
            </div>
            <Button 
              onClick={handleSearch}
              disabled={!query.trim() || isSearching}
              className="bg-gradient-to-r from-primary to-accent"
            >
              {isSearching ? (
                <>
                  <Brain className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </Button>
          </div>

          {/* Method Selection */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedMethods.includes('all') ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleMethod('all')}
              className="h-8"
            >
              All Methods
            </Button>
            {['faiss', 'hnsw', 'semantic', 'keyword', 'fuzzy', 'neuralGraph'].map((method) => (
              <Button
                key={method}
                variant={selectedMethods.includes(method) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleMethod(method)}
                className="h-8 capitalize"
              >
                {getMethodIcon(method)}
                <span className="ml-1">{method}</span>
              </Button>
            ))}
          </div>

          {/* Advanced Configuration */}
          {showAdvanced && (
            <Card className="border-dashed">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Advanced Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Weight Controls */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Method Weights</h4>
                  {Object.entries(configWeights).map(([method, weight]) => (
                    <div key={method} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="capitalize flex items-center gap-2">
                          {getMethodIcon(method)}
                          {method}
                        </Label>
                        <Badge variant="outline">{weight}%</Badge>
                      </div>
                      <Slider
                        value={[weight]}
                        onValueChange={(value) => handleWeightChange(method, value)}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Performance Metrics */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Performance Metrics</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Array.from(performanceMetrics.entries()).map(([method, metric]) => (
                      <div key={method} className="flex justify-between">
                        <span className="capitalize">{method}:</span>
                        <span>{Math.round(metric * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" size="sm" onClick={resetAdaptiveWeights}>
                    Reset Weights
                  </Button>
                  <div className="flex items-center space-x-2">
                    <Switch id="adaptive" defaultChecked />
                    <Label htmlFor="adaptive" className="text-xs">Adaptive Learning</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      <Tabs defaultValue="results" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="results">Results ({searchResults.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="methods">Method Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="results" className="space-y-4">
          {searchResults.length > 0 ? (
            <div className="space-y-3">
              {searchResults.map((result, index) => (
                <Card 
                  key={index} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => onResultSelect?.(result)}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getMethodColor(result.method)} variant="secondary">
                            {getMethodIcon(result.method)}
                            <span className="ml-1 capitalize">{result.method}</span>
                          </Badge>
                          <Badge variant="outline">
                            Score: {Math.round(result.score * 100)}%
                          </Badge>
                        </div>
                        
                        <div className="text-sm space-y-1">
                          {typeof result.item === 'object' ? (
                            <div className="space-y-1">
                              {result.item.name && (
                                <p><strong>Name:</strong> {result.item.name}</p>
                              )}
                              {result.item.username && (
                                <p><strong>Username:</strong> {result.item.username}</p>
                              )}
                              {result.item.city && (
                                <p><strong>Location:</strong> {result.item.city}, {result.item.country}</p>
                              )}
                              {result.item.urn && (
                                <p className="text-muted-foreground font-mono text-xs">
                                  {result.item.urn}
                                </p>
                              )}
                            </div>
                          ) : (
                            <p>{String(result.item)}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        <Progress value={result.relevance * 100} className="w-16" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2" />
                  <p>No search results yet</p>
                  <p className="text-sm">Try searching for fan names, locations, or behaviors</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Adaptive Weights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from(adaptiveWeights.entries()).map(([method, weight]) => (
                    <div key={method} className="flex items-center justify-between">
                      <span className="text-sm capitalize flex items-center gap-2">
                        {getMethodIcon(method)}
                        {method}
                      </span>
                      <div className="flex items-center gap-2">
                        <Progress value={weight * 100} className="w-16" />
                        <span className="text-xs w-10 text-right">
                          {Math.round(weight * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Search Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Results:</span>
                    <span>{searchResults.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Data Points:</span>
                    <span>{data.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Score:</span>
                    <span>
                      {searchResults.length > 0 
                        ? Math.round((searchResults.reduce((sum, r) => sum + r.score, 0) / searchResults.length) * 100)
                        : 0
                      }%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Top Method:</span>
                    <span className="capitalize">
                      {Array.from(adaptiveWeights.entries())
                        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="methods" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {['faiss', 'hnsw', 'semantic', 'keyword', 'fuzzy', 'neuralGraph'].map((method) => {
              const methodResults = searchResults.filter(r => r.method === method);
              const avgScore = methodResults.length > 0 
                ? methodResults.reduce((sum, r) => sum + r.score, 0) / methodResults.length 
                : 0;

              return (
                <Card key={method}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      {getMethodIcon(method)}
                      <span className="capitalize">{method}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Results:</span>
                      <span>{methodResults.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Avg Score:</span>
                      <span>{Math.round(avgScore * 100)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Weight:</span>
                      <span>{Math.round((adaptiveWeights.get(method) || 0) * 100)}%</span>
                    </div>
                    <Progress value={avgScore * 100} className="mt-2" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HybridSearchInterface;