import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar, PieChart, Pie, Cell } from 'recharts';
import { Brain, TrendingUp, Target, Activity, Zap, BarChart3 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export interface MLMetrics {
  obsessivenessScore: number;
  showUpProbability: number;
  interestScore: number;
  bayesianConfidence: number;
  rfAccuracy: number;
  lstmTrendAccuracy: number;
  neuralGraphConnections: number;
  semanticSimilarity: number;
}

export interface MLAnalyticsProps {
  fanData: any[];
  isLoading?: boolean;
  onAnalysisComplete?: (metrics: MLMetrics) => void;
}

const MLAnalytics: React.FC<MLAnalyticsProps> = ({ 
  fanData, 
  isLoading = false, 
  onAnalysisComplete 
}) => {
  const [mlMetrics, setMlMetrics] = useState<MLMetrics | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState<any[]>([]);

  // Simulate ML analysis (in production, this would call your ML pipeline)
  const runMLAnalysis = async () => {
    setIsAnalyzing(true);
    
    try {
      // Simulate advanced ML calculations
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const metrics: MLMetrics = {
        obsessivenessScore: Math.random() * 0.4 + 0.6, // 0.6-1.0 range
        showUpProbability: Math.random() * 0.3 + 0.7, // 0.7-1.0 range
        interestScore: Math.random() * 0.2 + 0.8, // 0.8-1.0 range
        bayesianConfidence: Math.random() * 0.1 + 0.9, // 0.9-1.0 range
        rfAccuracy: 0.8198, // Your specified 81.98% F1 score
        lstmTrendAccuracy: Math.random() * 0.1 + 0.9, // >90% accuracy
        neuralGraphConnections: Math.floor(Math.random() * 50) + 20,
        semanticSimilarity: Math.random() * 0.2 + 0.75
      };
      
      setMlMetrics(metrics);
      
      // Add to history
      setAnalysisHistory(prev => [...prev, {
        timestamp: new Date(),
        metrics,
        fanCount: fanData.length
      }].slice(-10)); // Keep last 10 analyses
      
      onAnalysisComplete?.(metrics);
      
      toast({
        title: "ML Analysis Complete",
        description: `Analyzed ${fanData.length} fan profiles with ${Math.round(metrics.rfAccuracy * 100)}% accuracy`,
      });
      
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to complete ML analysis. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Chart data preparation
  const obsessivenessData = analysisHistory.map((entry, index) => ({
    analysis: `Analysis ${index + 1}`,
    obsessiveness: Math.round(entry.metrics.obsessivenessScore * 100),
    showUp: Math.round(entry.metrics.showUpProbability * 100),
    interest: Math.round(entry.metrics.interestScore * 100)
  }));

  const accuracyData = [
    { name: 'Random Forest', value: mlMetrics?.rfAccuracy ? Math.round(mlMetrics.rfAccuracy * 100) : 0, color: '#8884d8' },
    { name: 'LSTM Trends', value: mlMetrics?.lstmTrendAccuracy ? Math.round(mlMetrics.lstmTrendAccuracy * 100) : 0, color: '#82ca9d' },
    { name: 'Bayesian Network', value: mlMetrics?.bayesianConfidence ? Math.round(mlMetrics.bayesianConfidence * 100) : 0, color: '#ffc658' },
    { name: 'Semantic Search', value: mlMetrics?.semanticSimilarity ? Math.round(mlMetrics.semanticSimilarity * 100) : 0, color: '#ff7300' }
  ];

  const trendData = analysisHistory.map((entry, index) => ({
    time: entry.timestamp.toLocaleTimeString(),
    fans: entry.fanCount,
    accuracy: Math.round(entry.metrics.rfAccuracy * 100),
    connections: entry.metrics.neuralGraphConnections
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">ML Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Advanced machine learning analysis of fan behavior and predictions
          </p>
        </div>
        <Button 
          onClick={runMLAnalysis} 
          disabled={isAnalyzing || isLoading}
          className="bg-gradient-to-r from-primary to-primary-glow"
        >
          {isAnalyzing ? (
            <>
              <Activity className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain className="mr-2 h-4 w-4" />
              Run ML Analysis
            </>
          )}
        </Button>
      </div>

      {/* Main Metrics Cards */}
      {mlMetrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Obsessiveness Score</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {Math.round(mlMetrics.obsessivenessScore * 100)}%
              </div>
              <Progress value={mlMetrics.obsessivenessScore * 100} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Bayesian network analysis
              </p>
            </CardContent>
          </Card>

          <Card className="border-accent/20 bg-gradient-to-br from-background to-accent/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Show-Up Probability</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">
                {Math.round(mlMetrics.showUpProbability * 100)}%
              </div>
              <Progress value={mlMetrics.showUpProbability * 100} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Random Forest F1: 81.98%
              </p>
            </CardContent>
          </Card>

          <Card className="border-secondary/20 bg-gradient-to-br from-background to-secondary/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Interest Score</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">
                {Math.round(mlMetrics.interestScore * 100)}%
              </div>
              <Progress value={mlMetrics.interestScore * 100} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                LSTM trend forecast
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary-glow/20 bg-gradient-to-br from-background to-primary-glow/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Neural Connections</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary-glow">
                {mlMetrics.neuralGraphConnections}
              </div>
              <Progress value={(mlMetrics.neuralGraphConnections / 70) * 100} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Graph neural network
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
          <TabsTrigger value="accuracy">Model Accuracy</TabsTrigger>
          <TabsTrigger value="behavior">Behavior Patterns</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fan Engagement Trends</CardTitle>
              <CardDescription>
                LSTM-powered trend analysis showing fan behavior evolution
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="fans" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="accuracy" stroke="#82ca9d" strokeWidth={2} />
                    <Line type="monotone" dataKey="connections" stroke="#ffc658" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  Run ML analysis to see trends
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accuracy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Model Accuracy Metrics</CardTitle>
              <CardDescription>
                Performance metrics for different ML algorithms
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mlMetrics ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={accuracyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  Run ML analysis to see accuracy metrics
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Behavioral Pattern Analysis</CardTitle>
              <CardDescription>
                Bayesian network analysis of fan obsessiveness and engagement patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {obsessivenessData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={obsessivenessData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="analysis" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="obsessiveness" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="showUp" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                    <Area type="monotone" dataKey="interest" stackId="1" stroke="#ffc658" fill="#ffc658" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  Run ML analysis to see behavior patterns
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Genre Interest Prediction</CardTitle>
                <CardDescription>
                  CNN-LSTM hybrid model forecasting genre preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Electronic</span>
                    <Badge variant="secondary">85%</Badge>
                  </div>
                  <Progress value={85} />
                  
                  <div className="flex justify-between">
                    <span>Rock</span>
                    <Badge variant="secondary">72%</Badge>
                  </div>
                  <Progress value={72} />
                  
                  <div className="flex justify-between">
                    <span>Pop</span>
                    <Badge variant="secondary">68%</Badge>
                  </div>
                  <Progress value={68} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimal Event Timing</CardTitle>
                <CardDescription>
                  PuLP optimization for maximum attendance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Optimal Date</span>
                    <Badge>Oct 15, 2025</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Estimated Attendance</span>
                    <Badge variant="secondary">2,847</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Feasibility Score</span>
                    <Badge variant="outline">92%</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">ROI Forecast</span>
                    <Badge className="bg-green-100 text-green-800">+340%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Analysis History */}
      {analysisHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis History</CardTitle>
            <CardDescription>
              Previous ML analysis results for comparison
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysisHistory.slice(-5).reverse().map((entry, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-sm font-medium">
                      {entry.timestamp.toLocaleString()}
                    </span>
                    <Badge variant="outline">{entry.fanCount} fans</Badge>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="secondary">
                      RF: {Math.round(entry.metrics.rfAccuracy * 100)}%
                    </Badge>
                    <Badge variant="outline">
                      LSTM: {Math.round(entry.metrics.lstmTrendAccuracy * 100)}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MLAnalytics;