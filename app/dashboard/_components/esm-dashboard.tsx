'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Eye, 
  BarChart3, 
  Clock,
  Target,
  Zap,
  Shield,
  Activity
} from 'lucide-react';

interface ESMStock {
  symbol: string;
  companyName: string;
  currentStage: 'stage1' | 'stage2' | null;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  volatility12m: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  lastUpdate: string;
}

interface ESMPrediction {
  symbol: string;
  predictionType: 'entry_stage1' | 'entry_stage2' | 'exit';
  confidence: number;
  factors: string[];
  recommendations: string[];
  predictedDate?: string;
}

interface DashboardStats {
  totalStocksTracked: number;
  stage1Count: number;
  stage2Count: number;
  highRiskCount: number;
  predictionAccuracy: number;
  lastUpdateTime: string;
}

export function ESMDashboard({ userId }: { userId: string }) {
  // TODO: Use userId for personalized data fetching
  console.log('Dashboard user:', userId);
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [esmStocks, setEsmStocks] = useState<ESMStock[]>([]);
  const [predictions, setPredictions] = useState<ESMPrediction[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Simulate API calls with mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStats({
        totalStocksTracked: 247,
        stage1Count: 32,
        stage2Count: 8,
        highRiskCount: 15,
        predictionAccuracy: 73.5,
        lastUpdateTime: new Date().toLocaleString(),
      });

      setEsmStocks([
        {
          symbol: 'RELIANCE',
          companyName: 'Reliance Industries Limited',
          currentStage: null,
          currentPrice: 2456.70,
          change: 23.45,
          changePercent: 0.96,
          volume: 1250000,
          volatility12m: 0.0423,
          riskLevel: 'MEDIUM',
          lastUpdate: '2 hours ago',
        },
        {
          symbol: 'SMALLCAP1',
          companyName: 'Small Cap Company 1 Ltd',
          currentStage: 'stage1',
          currentPrice: 145.30,
          change: -8.20,
          changePercent: -5.34,
          volume: 890000,
          volatility12m: 0.0876,
          riskLevel: 'HIGH',
          lastUpdate: '1 hour ago',
        },
        {
          symbol: 'MICROCAP2',
          companyName: 'Micro Cap Industries Ltd',
          currentStage: 'stage2',
          currentPrice: 67.85,
          change: 2.15,
          changePercent: 3.27,
          volume: 2100000,
          volatility12m: 0.1234,
          riskLevel: 'HIGH',
          lastUpdate: '30 mins ago',
        },
      ]);

      setPredictions([
        {
          symbol: 'POTENTIAL1',
          predictionType: 'entry_stage1',
          confidence: 78.5,
          factors: ['12-month volatility exceeds threshold', 'Volume spike detected', 'Market cap below ₹500 crores'],
          recommendations: ['Monitor closely for ESM inclusion', 'Consider reducing position size'],
          predictedDate: '2025-08-15',
        },
        {
          symbol: 'EXITCAND1',
          predictionType: 'exit',
          confidence: 65.2,
          factors: ['Decreasing volatility trend', 'Stable price movement for 30 days'],
          recommendations: ['Potential breakout opportunity', 'Watch for ESM removal announcement'],
          predictedDate: '2025-08-20',
        },
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageColor = (stage: string | null) => {
    switch (stage) {
      case 'stage1': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'stage2': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'HIGH': return 'bg-red-100 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stocks Tracked</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStocksTracked}</div>
            <p className="text-xs text-muted-foreground">
              Active monitoring
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ESM Stage 1</CardTitle>
            <Shield className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats?.stage1Count}</div>
            <p className="text-xs text-muted-foreground">
              Trade-for-trade segment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ESM Stage 2</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats?.stage2Count}</div>
            <p className="text-xs text-muted-foreground">
              Periodic call auction
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prediction Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.predictionAccuracy}%</div>
            <Progress value={stats?.predictionAccuracy} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stocks">ESM Stocks</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Run Analysis
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Update Data
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  View Watchlist
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Risk Alerts
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Sentiment</CardTitle>
                <CardDescription>Overall ESM market conditions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Risk Level</span>
                    <Badge className={getRiskColor('MEDIUM')}>MEDIUM</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Market Direction</span>
                    <Badge variant="outline">Neutral</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Volatility Trend</span>
                    <Badge variant="outline">Stable</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="stocks" className="space-y-4">
          <div className="space-y-4">
            {esmStocks.map((stock) => (
              <Card key={stock.symbol}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{stock.symbol}</CardTitle>
                      <CardDescription>{stock.companyName}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getStageColor(stock.currentStage)}>
                        {stock.currentStage ? `ESM ${stock.currentStage.replace('stage', 'Stage ')}` : 'Normal'}
                      </Badge>
                      <Badge className={getRiskColor(stock.riskLevel)}>
                        {stock.riskLevel}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Price</p>
                      <p className="text-lg font-semibold">₹{stock.currentPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Change</p>
                      <p className={`text-lg font-semibold flex items-center gap-1 ${
                        stock.change >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stock.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        {stock.changePercent.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Volume</p>
                      <p className="text-lg font-semibold">{stock.volume.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">12M Volatility</p>
                      <p className="text-lg font-semibold">{(stock.volatility12m * 100).toFixed(2)}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          <div className="space-y-4">
            {predictions.map((prediction, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{prediction.symbol}</CardTitle>
                      <CardDescription>
                        {prediction.predictionType.replace('_', ' ').toUpperCase()}
                      </CardDescription>
                    </div>
                    <Badge variant={prediction.confidence > 70 ? 'default' : 'secondary'}>
                      {prediction.confidence.toFixed(1)}% Confidence
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Contributing Factors:</h4>
                      <ul className="space-y-1">
                        {prediction.factors.map((factor, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="w-1 h-1 bg-current rounded-full mt-2 flex-shrink-0"></span>
                            {factor}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {prediction.recommendations.map((rec, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="w-1 h-1 bg-current rounded-full mt-2 flex-shrink-0"></span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {prediction.predictedDate && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Predicted Date: {new Date(prediction.predictedDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Alert>
              <TrendingUp className="h-4 w-4" />
              <AlertTitle>Breakout Opportunities</AlertTitle>
              <AlertDescription>
                2 stocks showing signs of potential ESM exit. Consider monitoring EXITCAND1 and STABLE2 for breakout trades.
              </AlertDescription>
            </Alert>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Risk Warnings</AlertTitle>
              <AlertDescription>
                5 stocks at high risk of ESM entry. Review positions in VOLATILE1, RISKY2, and others in your watchlist.
              </AlertDescription>
            </Alert>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Trading Insights Summary</CardTitle>
              <CardDescription>Key insights based on current market analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-semibold">Market Stability</h4>
                  <p className="text-sm text-muted-foreground">
                    Overall volatility is within normal ranges. Good time for strategic position building.
                  </p>
                </div>
                <div className="border-l-4 border-yellow-500 pl-4">
                  <h4 className="font-semibold">Sector Concentration</h4>
                  <p className="text-sm text-muted-foreground">
                    Small-cap technology and pharma stocks showing higher ESM inclusion rates.
                  </p>
                </div>
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">Prediction Accuracy</h4>
                  <p className="text-sm text-muted-foreground">
                    Our model maintains 73.5% accuracy. Consider this when making trading decisions.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Last Updated */}
      <div className="text-sm text-muted-foreground text-center">
        Last updated: {stats?.lastUpdateTime}
      </div>
    </div>
  );
}