import { NextRequest, NextResponse } from 'next/server';
import { predictionEngine } from '@/lib/esm/prediction-engine';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    
    if (symbol) {
      // Single stock prediction
      console.log(`Getting ESM prediction for ${symbol}...`);
      
      const prediction = await predictionEngine.predictESMTransition(symbol);
      
      if (!prediction) {
        return NextResponse.json({
          success: false,
          error: `No prediction data available for ${symbol}`,
        }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        data: prediction,
      });
    } else {
      // Batch predictions for sample stocks
      const sampleStocks = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
      console.log('Running batch predictions...');
      
      const predictions = await predictionEngine.batchPredictStocks(sampleStocks);
      const marketSentiment = await predictionEngine.getMarketSentiment();
      const insights = predictionEngine.generateTradingInsights(predictions);
      
      return NextResponse.json({
        success: true,
        data: {
          predictions,
          marketSentiment,
          insights,
          summary: {
            totalPredictions: predictions.length,
            highConfidencePredictions: predictions.filter(p => p.confidence > 70).length,
            averageConfidence: predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length,
          },
        },
      });
    }
  } catch (error) {
    console.error('Error in predictions API:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { symbols, analysisType = 'full' } = await request.json();
    
    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Symbols array is required',
      }, { status: 400 });
    }
    
    console.log(`Running ${analysisType} analysis for ${symbols.length} symbols...`);
    
    const predictions = await predictionEngine.batchPredictStocks(symbols);
    const marketSentiment = await predictionEngine.getMarketSentiment();
    
    let insights = null;
    if (analysisType === 'full') {
      insights = predictionEngine.generateTradingInsights(predictions);
    }
    
    const response = {
      success: true,
      data: {
        predictions: predictions.map(p => ({
          ...p,
          timestamp: new Date().toISOString(),
        })),
        marketSentiment,
        ...(insights && { insights }),
        analysis: {
          totalSymbols: symbols.length,
          successfulPredictions: predictions.length,
          failedPredictions: symbols.length - predictions.length,
          highConfidenceCount: predictions.filter(p => p.confidence > 70).length,
          mediumConfidenceCount: predictions.filter(p => p.confidence >= 40 && p.confidence <= 70).length,
          lowConfidenceCount: predictions.filter(p => p.confidence < 40).length,
          averageConfidence: predictions.length > 0 ? 
            predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length : 0,
        },
      },
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in batch predictions API:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      details: process.env.NODE_ENV === 'development' ? error : undefined,
    }, { status: 500 });
  }
}

// Market sentiment endpoint
export async function PATCH(request: NextRequest) {
  try {
    console.log('Fetching current market sentiment...');
    
    const marketSentiment = await predictionEngine.getMarketSentiment();
    
    return NextResponse.json({
      success: true,
      data: {
        marketSentiment,
        timestamp: new Date().toISOString(),
        recommendations: [
          marketSentiment.riskLevel === 'high' ? 
            'High market volatility detected. Consider defensive positioning.' :
            marketSentiment.riskLevel === 'low' ?
            'Low volatility environment. Good time for position building.' :
            'Moderate volatility. Maintain balanced approach.',
          
          marketSentiment.marketDirection === 'bullish' ?
            'Bullish sentiment suggests reduced ESM inclusions.' :
            marketSentiment.marketDirection === 'bearish' ?
            'Bearish conditions may increase ESM activities.' :
            'Neutral market conditions. Monitor individual stock patterns.',
        ],
      },
    });
  } catch (error) {
    console.error('Error fetching market sentiment:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}