import * as tf from '@tensorflow/tfjs';
import { pipeline } from '@huggingface/transformers';
import Fuse from 'fuse.js';
import { Matrix } from 'ml-matrix';

export interface SearchResult {
  item: any;
  score: number;
  method: string;
  relevance: number;
}

export interface HybridSearchConfig {
  enableFaiss: boolean;
  enableHNSW: boolean;
  enableSemantic: boolean;
  enableKeyword: boolean;
  enableFuzzy: boolean;
  enableNeuralGraph: boolean;
  weights: {
    faiss: number;
    hnsw: number;
    semantic: number;
    keyword: number;
    fuzzy: number;
    neuralGraph: number;
  };
  adaptiveWeighting: boolean;
}

export class HybridSearchEngine {
  private semanticModel: any;
  private faissIndex: any;
  private hnswIndex: any;
  private fuseIndex: Fuse<any>;
  private neuralGraph: Map<string, any>;
  private embeddings: Map<string, number[]>;
  private config: HybridSearchConfig;
  private adaptiveWeights: Map<string, number>;
  private performanceMetrics: Map<string, number>;

  constructor(config: HybridSearchConfig) {
    this.config = config;
    this.embeddings = new Map();
    this.neuralGraph = new Map();
    this.adaptiveWeights = new Map();
    this.performanceMetrics = new Map();
    this.initializeWeights();
  }

  private initializeWeights() {
    Object.entries(this.config.weights).forEach(([method, weight]) => {
      this.adaptiveWeights.set(method, weight);
      this.performanceMetrics.set(method, 0.5); // Initial neutral performance
    });
  }

  async initialize() {
    console.log('Initializing Hybrid Search Engine...');
    
    // Initialize semantic model
    if (this.config.enableSemantic) {
      this.semanticModel = await pipeline(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2',
        { device: 'webgpu', dtype: 'fp32' }
      );
      console.log('Semantic model initialized');
    }

    // Initialize TensorFlow for FAISS-like operations
    if (this.config.enableFaiss) {
      await tf.ready();
      console.log('TensorFlow initialized for FAISS operations');
    }

    console.log('Hybrid Search Engine ready');
  }

  // FAISS-like vector similarity search using TensorFlow
  private async faissSearch(query: string, data: any[], limit: number = 10): Promise<SearchResult[]> {
    if (!this.config.enableFaiss || !this.semanticModel) return [];

    try {
      const queryEmbedding = await this.getEmbedding(query);
      const similarities: { item: any; score: number }[] = [];

      for (const item of data) {
        const itemKey = this.getItemKey(item);
        let itemEmbedding = this.embeddings.get(itemKey);
        
        if (!itemEmbedding) {
          itemEmbedding = await this.getEmbedding(this.getSearchableText(item));
          this.embeddings.set(itemKey, itemEmbedding);
        }

        const similarity = this.cosineSimilarity(queryEmbedding, itemEmbedding);
        similarities.push({ item, score: similarity });
      }

      return similarities
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ item, score }) => ({
          item,
          score,
          method: 'faiss',
          relevance: score
        }));
    } catch (error) {
      console.error('FAISS search error:', error);
      return [];
    }
  }

  // HNSW approximate nearest neighbor search
  private async hnswSearch(query: string, data: any[], limit: number = 10): Promise<SearchResult[]> {
    if (!this.config.enableHNSW || !this.semanticModel) return [];

    try {
      const queryEmbedding = await this.getEmbedding(query);
      const candidates: { item: any; score: number; layer: number }[] = [];

      // Simplified HNSW implementation - in production, use a proper HNSW library
      const layers = this.buildHNSWLayers(data);
      
      for (let layer = layers.length - 1; layer >= 0; layer--) {
        const layerData = layers[layer];
        for (const item of layerData) {
          const itemKey = this.getItemKey(item);
          let itemEmbedding = this.embeddings.get(itemKey);
          
          if (!itemEmbedding) {
            itemEmbedding = await this.getEmbedding(this.getSearchableText(item));
            this.embeddings.set(itemKey, itemEmbedding);
          }

          const similarity = this.cosineSimilarity(queryEmbedding, itemEmbedding);
          candidates.push({ item, score: similarity, layer });
        }
      }

      return candidates
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ item, score }) => ({
          item,
          score,
          method: 'hnsw',
          relevance: score
        }));
    } catch (error) {
      console.error('HNSW search error:', error);
      return [];
    }
  }

  // Semantic search using transformer embeddings
  private async semanticSearch(query: string, data: any[], limit: number = 10): Promise<SearchResult[]> {
    if (!this.config.enableSemantic || !this.semanticModel) return [];

    try {
      const queryEmbedding = await this.getEmbedding(query);
      const semanticResults: { item: any; score: number }[] = [];

      for (const item of data) {
        const itemKey = this.getItemKey(item);
        let itemEmbedding = this.embeddings.get(itemKey);
        
        if (!itemEmbedding) {
          const text = this.getSearchableText(item);
          itemEmbedding = await this.getEmbedding(text);
          this.embeddings.set(itemKey, itemEmbedding);
        }

        const semanticScore = this.calculateSemanticRelevance(queryEmbedding, itemEmbedding, query, item);
        semanticResults.push({ item, score: semanticScore });
      }

      return semanticResults
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ item, score }) => ({
          item,
          score,
          method: 'semantic',
          relevance: score
        }));
    } catch (error) {
      console.error('Semantic search error:', error);
      return [];
    }
  }

  // Keyword search with TF-IDF scoring
  private keywordSearch(query: string, data: any[], limit: number = 10): SearchResult[] {
    if (!this.config.enableKeyword) return [];

    try {
      const queryTerms = this.tokenize(query.toLowerCase());
      const tfidfScores: { item: any; score: number }[] = [];

      for (const item of data) {
        const text = this.getSearchableText(item).toLowerCase();
        const termFreq = this.calculateTermFrequency(queryTerms, text);
        const tfidfScore = this.calculateTFIDF(termFreq, queryTerms, data);
        
        if (tfidfScore > 0) {
          tfidfScores.push({ item, score: tfidfScore });
        }
      }

      return tfidfScores
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ item, score }) => ({
          item,
          score,
          method: 'keyword',
          relevance: score
        }));
    } catch (error) {
      console.error('Keyword search error:', error);
      return [];
    }
  }

  // Fuzzy search using Fuse.js
  private fuzzySearch(query: string, data: any[], limit: number = 10): SearchResult[] {
    if (!this.config.enableFuzzy) return [];

    try {
      if (!this.fuseIndex) {
        const options = {
          keys: this.getFuzzySearchKeys(),
          threshold: 0.3,
          distance: 100,
          includeScore: true,
          shouldSort: true,
          ignoreLocation: true,
          findAllMatches: true,
          minMatchCharLength: 2
        };
        this.fuseIndex = new Fuse(data, options);
      }

      const fuzzyResults = this.fuseIndex.search(query, { limit });
      
      return fuzzyResults.map((result: any) => ({
        item: result.item,
        score: 1 - (result.score || 0),
        method: 'fuzzy',
        relevance: 1 - (result.score || 0)
      }));
    } catch (error) {
      console.error('Fuzzy search error:', error);
      return [];
    }
  }

  // Neural graph search for relationship-based results
  private neuralGraphSearch(query: string, data: any[], limit: number = 10): SearchResult[] {
    if (!this.config.enableNeuralGraph) return [];

    try {
      const graphResults: { item: any; score: number }[] = [];
      const queryEmbedding = this.embeddings.get(`query:${query}`);

      if (!queryEmbedding) return [];

      // Build neural graph connections
      this.buildNeuralGraph(data);

      for (const item of data) {
        const itemKey = this.getItemKey(item);
        const connections = this.neuralGraph.get(itemKey);
        
        if (connections) {
          const graphScore = this.calculateGraphRelevance(item, connections, query);
          if (graphScore > 0.1) {
            graphResults.push({ item, score: graphScore });
          }
        }
      }

      return graphResults
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ item, score }) => ({
          item,
          score,
          method: 'neuralGraph',
          relevance: score
        }));
    } catch (error) {
      console.error('Neural graph search error:', error);
      return [];
    }
  }

  // Main hybrid search method
  async search(query: string, data: any[], options: { limit?: number; method?: string } = {}): Promise<SearchResult[]> {
    const { limit = 20, method } = options;
    
    try {
      const allResults: SearchResult[] = [];
      const searchMethods = method ? [method] : Object.keys(this.config.weights);

      // Execute all enabled search methods in parallel
      const searchPromises = searchMethods.map(async (searchMethod) => {
        const weight = this.adaptiveWeights.get(searchMethod) || 0;
        if (weight === 0) return [];

        switch (searchMethod) {
          case 'faiss':
            return await this.faissSearch(query, data, limit);
          case 'hnsw':
            return await this.hnswSearch(query, data, limit);
          case 'semantic':
            return await this.semanticSearch(query, data, limit);
          case 'keyword':
            return this.keywordSearch(query, data, limit);
          case 'fuzzy':
            return this.fuzzySearch(query, data, limit);
          case 'neuralGraph':
            return this.neuralGraphSearch(query, data, limit);
          default:
            return [];
        }
      });

      const results = await Promise.all(searchPromises);
      results.forEach(methodResults => allResults.push(...methodResults));

      // Apply intelligent result fusion
      const fusedResults = this.fuseResults(allResults, query);
      
      // Update adaptive weights based on performance
      if (this.config.adaptiveWeighting) {
        this.updateAdaptiveWeights(fusedResults, query);
      }

      return fusedResults.slice(0, limit);
    } catch (error) {
      console.error('Hybrid search error:', error);
      return [];
    }
  }

  // Intelligent result fusion with reciprocal rank fusion and adaptive scoring
  private fuseResults(results: SearchResult[], query: string): SearchResult[] {
    const itemScores = new Map<string, { item: any; scores: Map<string, number>; totalScore: number }>();

    // Group results by item and collect scores from different methods
    for (const result of results) {
      const itemKey = this.getItemKey(result.item);
      
      if (!itemScores.has(itemKey)) {
        itemScores.set(itemKey, {
          item: result.item,
          scores: new Map(),
          totalScore: 0
        });
      }

      const itemData = itemScores.get(itemKey)!;
      const weight = this.adaptiveWeights.get(result.method) || 0;
      const weightedScore = result.score * weight;
      
      itemData.scores.set(result.method, weightedScore);
      itemData.totalScore += weightedScore;
    }

    // Apply reciprocal rank fusion
    const rankedResults = Array.from(itemScores.values())
      .map(itemData => {
        let rrfScore = 0;
        const k = 60; // RRF constant
        
        itemData.scores.forEach((score, method) => {
          const rank = this.getRankForMethod(itemData.item, method, results);
          rrfScore += 1 / (k + rank);
        });

        const diversityBonus = this.calculateDiversityBonus(itemData.item, query);
        const finalScore = (itemData.totalScore * 0.7) + (rrfScore * 0.2) + (diversityBonus * 0.1);

        return {
          item: itemData.item,
          score: finalScore,
          method: 'hybrid',
          relevance: finalScore
        };
      })
      .sort((a, b) => b.score - a.score);

    return rankedResults;
  }

  // Adaptive weight updating based on performance feedback
  private updateAdaptiveWeights(results: SearchResult[], query: string) {
    // Simple performance-based adaptation
    const methodPerformance = new Map<string, number>();
    
    results.forEach((result, index) => {
      const rank = index + 1;
      const performance = 1 / rank; // Higher rank = better performance
      
      if (!methodPerformance.has(result.method)) {
        methodPerformance.set(result.method, 0);
      }
      methodPerformance.set(result.method, methodPerformance.get(result.method)! + performance);
    });

    // Update adaptive weights with exponential moving average
    methodPerformance.forEach((performance, method) => {
      const currentWeight = this.adaptiveWeights.get(method) || 0;
      const newWeight = (currentWeight * 0.9) + (performance * 0.1);
      this.adaptiveWeights.set(method, Math.max(0.01, Math.min(1.0, newWeight)));
    });
  }

  // Helper methods
  private async getEmbedding(text: string): Promise<number[]> {
    try {
      const result = await this.semanticModel(text, { pooling: 'mean', normalize: true });
      return Array.from(result.data);
    } catch (error) {
      console.error('Embedding error:', error);
      return Array(384).fill(0); // Default embedding size
    }
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }

  private getItemKey(item: any): string {
    return item.id || item.urn || JSON.stringify(item);
  }

  private getSearchableText(item: any): string {
    if (typeof item === 'string') return item;
    
    const searchableFields = ['name', 'title', 'description', 'content', 'username', 'display_name', 'city', 'country'];
    const text = searchableFields
      .map(field => item[field])
      .filter(Boolean)
      .join(' ');
    
    return text || JSON.stringify(item);
  }

  private getFuzzySearchKeys(): string[] {
    return ['name', 'title', 'description', 'username', 'display_name', 'city', 'country'];
  }

  private tokenize(text: string): string[] {
    return text.toLowerCase().split(/\s+/).filter(token => token.length > 1);
  }

  private calculateTermFrequency(terms: string[], text: string): Map<string, number> {
    const freq = new Map<string, number>();
    const textTerms = this.tokenize(text);
    
    terms.forEach(term => {
      const count = textTerms.filter(t => t.includes(term) || term.includes(t)).length;
      freq.set(term, count);
    });
    
    return freq;
  }

  private calculateTFIDF(termFreq: Map<string, number>, terms: string[], data: any[]): number {
    let score = 0;
    const totalDocs = data.length;
    
    terms.forEach(term => {
      const tf = termFreq.get(term) || 0;
      if (tf > 0) {
        const docsWithTerm = data.filter(item => 
          this.getSearchableText(item).toLowerCase().includes(term)
        ).length;
        const idf = Math.log(totalDocs / (1 + docsWithTerm));
        score += tf * idf;
      }
    });
    
    return score;
  }

  private calculateSemanticRelevance(queryEmbedding: number[], itemEmbedding: number[], query: string, item: any): number {
    const cosineSim = this.cosineSimilarity(queryEmbedding, itemEmbedding);
    const textMatch = this.getSearchableText(item).toLowerCase().includes(query.toLowerCase()) ? 0.2 : 0;
    return cosineSim + textMatch;
  }

  private buildHNSWLayers(data: any[]): any[][] {
    // Simplified layer construction - in production, use proper HNSW implementation
    const layers: any[][] = [];
    const maxLayers = Math.ceil(Math.log2(data.length));
    
    for (let i = 0; i < maxLayers; i++) {
      const layerSize = Math.max(1, Math.floor(data.length / Math.pow(2, i)));
      layers.push(data.slice(0, layerSize));
    }
    
    return layers;
  }

  private buildNeuralGraph(data: any[]) {
    // Build connections based on similarity and relationships
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      const itemKey = this.getItemKey(item);
      const connections = new Set<string>();
      
      for (let j = 0; j < data.length; j++) {
        if (i !== j) {
          const otherItem = data[j];
          const similarity = this.calculateItemSimilarity(item, otherItem);
          
          if (similarity > 0.3) {
            connections.add(this.getItemKey(otherItem));
          }
        }
      }
      
      this.neuralGraph.set(itemKey, connections);
    }
  }

  private calculateGraphRelevance(item: any, connections: Set<string>, query: string): number {
    // Calculate relevance based on graph connections and query
    const directRelevance = this.getSearchableText(item).toLowerCase().includes(query.toLowerCase()) ? 0.5 : 0;
    const connectionRelevance = connections.size * 0.1;
    return Math.min(1.0, directRelevance + connectionRelevance);
  }

  private calculateItemSimilarity(item1: any, item2: any): number {
    const text1 = this.getSearchableText(item1).toLowerCase();
    const text2 = this.getSearchableText(item2).toLowerCase();
    
    const words1 = new Set(this.tokenize(text1));
    const words2 = new Set(this.tokenize(text2));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  private getRankForMethod(item: any, method: string, allResults: SearchResult[]): number {
    const methodResults = allResults.filter(r => r.method === method);
    const itemKey = this.getItemKey(item);
    
    for (let i = 0; i < methodResults.length; i++) {
      if (this.getItemKey(methodResults[i].item) === itemKey) {
        return i + 1;
      }
    }
    
    return methodResults.length + 1;
  }

  private calculateDiversityBonus(item: any, query: string): number {
    // Simple diversity calculation - can be enhanced with more sophisticated methods
    const text = this.getSearchableText(item);
    const uniqueWords = new Set(this.tokenize(text));
    return Math.min(0.2, uniqueWords.size * 0.01);
  }

  // Performance monitoring
  getPerformanceMetrics(): Map<string, number> {
    return new Map(this.performanceMetrics);
  }

  getAdaptiveWeights(): Map<string, number> {
    return new Map(this.adaptiveWeights);
  }

  resetAdaptiveWeights() {
    this.initializeWeights();
  }
}

// Default configuration
export const defaultHybridConfig: HybridSearchConfig = {
  enableFaiss: true,
  enableHNSW: true,
  enableSemantic: true,
  enableKeyword: true,
  enableFuzzy: true,
  enableNeuralGraph: true,
  weights: {
    faiss: 0.25,
    hnsw: 0.20,
    semantic: 0.25,
    keyword: 0.15,
    fuzzy: 0.10,
    neuralGraph: 0.05
  },
  adaptiveWeighting: true
};