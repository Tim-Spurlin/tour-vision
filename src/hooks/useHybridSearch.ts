import { useState, useCallback, useRef, useEffect } from 'react';
import { HybridSearchEngine, SearchResult, HybridSearchConfig, defaultHybridConfig } from '@/lib/hybrid-search';

export interface UseHybridSearchOptions {
  config?: Partial<HybridSearchConfig>;
  autoInit?: boolean;
}

export const useHybridSearch = (options: UseHybridSearchOptions = {}) => {
  const { config = {}, autoInit = true } = options;
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<Map<string, number>>(new Map());
  const [adaptiveWeights, setAdaptiveWeights] = useState<Map<string, number>>(new Map());
  
  const searchEngineRef = useRef<HybridSearchEngine | null>(null);
  const searchConfigRef = useRef<HybridSearchConfig>({
    ...defaultHybridConfig,
    ...config
  });

  // Initialize the search engine
  const initializeSearch = useCallback(async () => {
    if (searchEngineRef.current) return;

    try {
      setError(null);
      const engine = new HybridSearchEngine(searchConfigRef.current);
      await engine.initialize();
      
      searchEngineRef.current = engine;
      setIsInitialized(true);
      setPerformanceMetrics(engine.getPerformanceMetrics());
      setAdaptiveWeights(engine.getAdaptiveWeights());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize search engine';
      setError(errorMessage);
      console.error('Search engine initialization error:', err);
    }
  }, []);

  // Perform search
  const search = useCallback(async (
    query: string, 
    data: any[], 
    searchOptions: { limit?: number; method?: string } = {}
  ): Promise<SearchResult[]> => {
    if (!searchEngineRef.current) {
      throw new Error('Search engine not initialized');
    }

    setIsSearching(true);
    setError(null);

    try {
      const searchResults = await searchEngineRef.current.search(query, data, searchOptions);
      setResults(searchResults);
      setPerformanceMetrics(searchEngineRef.current.getPerformanceMetrics());
      setAdaptiveWeights(searchEngineRef.current.getAdaptiveWeights());
      return searchResults;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed';
      setError(errorMessage);
      console.error('Search error:', err);
      return [];
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Update search configuration
  const updateConfig = useCallback((newConfig: Partial<HybridSearchConfig>) => {
    searchConfigRef.current = {
      ...searchConfigRef.current,
      ...newConfig
    };
    
    // Reinitialize if already initialized
    if (searchEngineRef.current) {
      searchEngineRef.current = null;
      setIsInitialized(false);
      if (autoInit) {
        initializeSearch();
      }
    }
  }, [autoInit, initializeSearch]);

  // Reset adaptive weights
  const resetAdaptiveWeights = useCallback(() => {
    if (searchEngineRef.current) {
      searchEngineRef.current.resetAdaptiveWeights();
      setAdaptiveWeights(searchEngineRef.current.getAdaptiveWeights());
    }
  }, []);

  // Get current configuration
  const getConfig = useCallback(() => {
    return { ...searchConfigRef.current };
  }, []);

  // Auto-initialize on mount if enabled
  useEffect(() => {
    if (autoInit && !isInitialized && !searchEngineRef.current) {
      initializeSearch();
    }
  }, [autoInit, isInitialized, initializeSearch]);

  return {
    // State
    isInitialized,
    isSearching,
    results,
    error,
    performanceMetrics,
    adaptiveWeights,
    
    // Actions
    initializeSearch,
    search,
    updateConfig,
    resetAdaptiveWeights,
    getConfig,
    
    // Utils
    clearResults: () => setResults([]),
    clearError: () => setError(null)
  };
};

export default useHybridSearch;