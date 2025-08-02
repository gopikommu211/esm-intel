import { stockDataProvider, StockPriceData } from './stock-data';

export interface ESMPrediction {
  symbol: string;
  predictionType: 'entry_stage1' | 'entry_stage2' | 'exit' | 'stage_change';
  predictedStage: 'stage1' | 'stage2' | null;
  confidence: number; // 0-100
  factors: string[];
  predictedDate?: Date;
  currentMetrics: {
    volatility3m: number;
    volatility6m: number;
    volatility12m: number;
    volumeSpike: boolean;
    marketCapThreshold: boolean;
    priceMovement: number;
  };
  recommendations: string[];
}

export interface MarketSentiment {
  overallVolatility: number;
  microSmallCapThreshold: number;
  marketDirection: 'bullish' | 'bearish' | 'neutral';
  riskLevel: 'low' | 'medium' | 'high';
}

export class ESMPredictionEngine {
  private readonly MICRO_SMALL_CAP_THRESHOLD = 500; // ₹500 crores
  private readonly VOLATILITY_THRESHOLDS = {
    stage1Entry: 0.05,  // 5% standard deviation
    stage2Entry: 0.08,  // 8% standard deviation
    exit: 0.02,         // 2% standard deviation for exit
  };

  async predictESMTransition(symbol: string): Promise<ESMPrediction | null> {
    try {
      console.log(`Analyzing ESM prediction for ${symbol}...`);

      // Get comprehensive data
      const historicalData = await stockDataProvider.getHistoricalData(symbol, 365);
      const currentData = await stockDataProvider.getCurrentMarketData(symbol);
      const esmCriteria = await stockDataProvider.checkESMCriteria(symbol);

      if (!historicalData.length || !currentData) {
        return null;
      }

      const metrics = await this.calculateAdvancedMetrics(historicalData, currentData);
      const prediction = this.generatePrediction(symbol, esmCriteria, metrics);

      return prediction;
    } catch (error) {
      console.error(`Error predicting ESM transition for ${symbol}:`, error);
      return null;
    }
  }

  private async calculateAdvancedMetrics(
    historicalData: StockPriceData[], 
    currentData: any
  ) {
    const recentData = historicalData.slice(-30); // Last 30 days
    const avgVolume = recentData.reduce((sum, d) => sum + d.volume, 0) / recentData.length;
    const currentVolume = currentData.volume || 0;
    
    // Calculate recent price movement
    const priceMovement = recentData.length > 1 ? 
      ((recentData[recentData.length - 1].close - recentData[0].close) / recentData[0].close) * 100 : 0;
    
    // Volume spike detection (current volume > 2x average)
    const volumeSpike = currentVolume > (avgVolume * 2);
    
    // Market cap check
    const marketCapThreshold = currentData.marketCap ? 
      (currentData.marketCap / 10000000) < this.MICRO_SMALL_CAP_THRESHOLD : false; // Convert to crores
    
    // Price volatility trends
    const volatilityTrend = this.calculateVolatilityTrend(historicalData);
    
    return {
      avgVolume,
      currentVolume,
      volumeSpike,
      marketCapThreshold,
      priceMovement,
      volatilityTrend,
    };
  }

  private calculateVolatilityTrend(data: StockPriceData[]): 'increasing' | 'decreasing' | 'stable' {
    if (data.length < 60) return 'stable';
    
    const recent30Days = data.slice(-30);
    const previous30Days = data.slice(-60, -30);
    
    const recentVolatility = stockDataProvider.calculateVolatility(recent30Days, 'highLow');
    const previousVolatility = stockDataProvider.calculateVolatility(previous30Days, 'highLow');
    
    const change = (recentVolatility - previousVolatility) / previousVolatility;
    
    if (change > 0.2) return 'increasing';
    if (change < -0.2) return 'decreasing';
    return 'stable';
  }

  private generatePrediction(
    symbol: string, 
    esmCriteria: any, 
    metrics: any
  ): ESMPrediction {
    const factors: string[] = [];
    let confidence = 0;
    let predictionType: ESMPrediction['predictionType'] = 'entry_stage1';
    let predictedStage: ESMPrediction['predictedStage'] = 'stage1';
    const recommendations: string[] = [];

    // Analyze volatility patterns
    if (esmCriteria.volatility12m > this.VOLATILITY_THRESHOLDS.stage2Entry) {
      predictionType = 'entry_stage2';
      predictedStage = 'stage2';
      confidence += 30;
      factors.push('12-month volatility exceeds Stage 2 threshold');
      recommendations.push('High risk - consider avoiding or reducing position');
    } else if (esmCriteria.volatility6m > this.VOLATILITY_THRESHOLDS.stage1Entry) {
      predictionType = 'entry_stage1';
      predictedStage = 'stage1';
      confidence += 25;
      factors.push('6-month volatility indicates potential Stage 1 entry');
      recommendations.push('Medium risk - monitor closely for ESM inclusion');
    }

    // Volume analysis
    if (metrics.volumeSpike) {
      confidence += 15;
      factors.push('Unusual volume spike detected');
      recommendations.push('Volume surge may indicate institutional activity');
    }

    // Market cap threshold
    if (metrics.marketCapThreshold) {
      confidence += 20;
      factors.push('Market cap below ₹500 crores (ESM eligible)');
      recommendations.push('Company falls under ESM framework scope');
    }

    // Price movement analysis
    if (Math.abs(metrics.priceMovement) > 20) {
      confidence += 10;
      factors.push(`Significant price movement: ${metrics.priceMovement.toFixed(2)}%`);
      if (metrics.priceMovement > 0) {
        recommendations.push('Strong upward momentum - monitor for ESM inclusion');
      } else {
        recommendations.push('Sharp decline - potential ESM candidate');
      }
    }

    // Volatility trend
    if (metrics.volatilityTrend === 'increasing') {
      confidence += 15;
      factors.push('Volatility trend is increasing');
      recommendations.push('Rising volatility increases ESM probability');
    } else if (metrics.volatilityTrend === 'decreasing') {
      if (predictionType.includes('entry')) {
        predictionType = 'exit';
        predictedStage = null;
        confidence = Math.max(confidence - 20, 10);
        factors.push('Decreasing volatility suggests potential ESM exit');
        recommendations.push('Stabilizing volatility may lead to ESM removal');
      }
    }

    // Confidence adjustment
    confidence = Math.min(confidence, 95); // Cap at 95%
    confidence = Math.max(confidence, 5);  // Floor at 5%

    // Predicted date (rough estimate)
    const predictedDate = new Date();
    predictedDate.setDate(predictedDate.getDate() + Math.floor(confidence / 2)); // Days ahead based on confidence

    return {
      symbol,
      predictionType,
      predictedStage,
      confidence: Number(confidence.toFixed(1)),
      factors,
      predictedDate,
      currentMetrics: {
        volatility3m: esmCriteria.volatility3m,
        volatility6m: esmCriteria.volatility6m,
        volatility12m: esmCriteria.volatility12m,
        volumeSpike: metrics.volumeSpike,
        marketCapThreshold: metrics.marketCapThreshold,
        priceMovement: Number(metrics.priceMovement.toFixed(2)),
      },
      recommendations,
    };
  }

  async batchPredictStocks(symbols: string[]): Promise<ESMPrediction[]> {
    const predictions: ESMPrediction[] = [];
    
    console.log(`Running batch ESM predictions for ${symbols.length} symbols...`);
    
    for (const symbol of symbols) {
      try {
        const prediction = await this.predictESMTransition(symbol);
        if (prediction) {
          predictions.push(prediction);
        }
      } catch (error) {
        console.error(`Failed to predict for ${symbol}:`, error);
      }
    }
    
    return predictions.sort((a, b) => b.confidence - a.confidence);
  }

  async getMarketSentiment(): Promise<MarketSentiment> {
    try {
      // Analyze a sample of stocks to gauge overall market sentiment
      const sampleSymbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
      const predictions = await this.batchPredictStocks(sampleSymbols);
      
      const avgVolatility = predictions.reduce((sum, p) => 
        sum + p.currentMetrics.volatility12m, 0) / predictions.length;
      
      const highRiskCount = predictions.filter(p => 
        p.predictionType.includes('entry') && p.confidence > 70).length;
      
      const marketDirection = avgVolatility > 0.06 ? 'bearish' : 
                             avgVolatility < 0.03 ? 'bullish' : 'neutral';
      
      const riskLevel = highRiskCount > predictions.length * 0.6 ? 'high' :
                       highRiskCount > predictions.length * 0.3 ? 'medium' : 'low';
      
      return {
        overallVolatility: Number(avgVolatility.toFixed(4)),
        microSmallCapThreshold: this.MICRO_SMALL_CAP_THRESHOLD,
        marketDirection,
        riskLevel,
      };
    } catch (error) {
      console.error('Error calculating market sentiment:', error);
      return {
        overallVolatility: 0,
        microSmallCapThreshold: this.MICRO_SMALL_CAP_THRESHOLD,
        marketDirection: 'neutral',
        riskLevel: 'medium',
      };
    }
  }

  generateTradingInsights(predictions: ESMPrediction[]): {
    breakoutOpportunities: ESMPrediction[];
    riskWarnings: ESMPrediction[];
    watchList: ESMPrediction[];
    summary: string;
  } {
    const breakoutOpportunities = predictions.filter(p => 
      p.predictionType === 'exit' && p.confidence > 60);
    
    const riskWarnings = predictions.filter(p => 
      p.predictionType.includes('entry') && p.confidence > 70);
    
    const watchList = predictions.filter(p => 
      p.confidence > 40 && p.confidence < 70);
    
    const summary = `Analysis of ${predictions.length} stocks: ${breakoutOpportunities.length} potential breakouts, ${riskWarnings.length} risk warnings, ${watchList.length} stocks to watch.`;
    
    return {
      breakoutOpportunities,
      riskWarnings,
      watchList,
      summary,
    };
  }
}

export const predictionEngine = new ESMPredictionEngine();