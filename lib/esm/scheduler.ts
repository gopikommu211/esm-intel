import * as cron from 'node-cron';
import { circularScraper } from './circular-scraper';
import { stockDataProvider } from './stock-data';
import { predictionEngine } from './prediction-engine';

export interface SchedulerTask {
  name: string;
  schedule: string;
  description: string;
  lastRun?: Date;
  nextRun?: Date;
  isRunning: boolean;
  enabled: boolean;
}

export class ESMScheduler {
  private tasks: Map<string, cron.ScheduledTask> = new Map();
  private taskStatus: Map<string, SchedulerTask> = new Map();

  constructor() {
    this.initializeTasks();
  }

  private initializeTasks() {
    // Task 1: Daily circular scraping (9:30 AM IST - market opening)
    this.addTask('daily-circular-scrape', '30 9 * * 1-5', 'Scrape NSE circulars for ESM updates', async () => {
      console.log('Starting daily circular scraping...');
      try {
        const circulars = await circularScraper.fetchESMCirculars(1); // Last 1 day
        console.log(`Found ${circulars.length} new ESM circulars`);
        
        // Process each circular for stock data
        for (const circular of circulars) {
          const stocks = await circularScraper.extractESMStocks(circular);
          console.log(`Extracted ${stocks.length} stocks from circular ${circular.circularNumber}`);
          
          // Here you would normally save to database
          // await saveCircularToDb(circular, stocks);
        }
        
        return { success: true, circularsProcessed: circulars.length };
      } catch (error) {
        console.error('Daily circular scraping failed:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    });

    // Task 2: Update stock prices (every 15 minutes during market hours)
    this.addTask('stock-price-update', '*/15 9-15 * * 1-5', 'Update stock prices for tracked symbols', async () => {
      console.log('Starting stock price updates...');
      try {
        // Get list of stocks to track (normally from database)
        const trackedSymbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
        const updates = [];
        
        for (const symbol of trackedSymbols) {
          try {
            const currentData = await stockDataProvider.getCurrentMarketData(symbol);
            if (currentData) {
              updates.push({
                symbol,
                price: currentData.currentPrice,
                change: currentData.changePercent,
                volume: currentData.volume,
                timestamp: new Date(),
              });
            }
          } catch (error) {
            console.warn(`Failed to update ${symbol}:`, error);
          }
        }
        
        console.log(`Updated prices for ${updates.length} stocks`);
        return { success: true, stocksUpdated: updates.length, updates };
      } catch (error) {
        console.error('Stock price update failed:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    });

    // Task 3: Generate predictions (daily at 6:00 PM after market close)
    this.addTask('daily-predictions', '0 18 * * 1-5', 'Generate ESM predictions for all tracked stocks', async () => {
      console.log('Starting daily prediction generation...');
      try {
        const trackedSymbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
        const predictions = await predictionEngine.batchPredictStocks(trackedSymbols);
        const marketSentiment = await predictionEngine.getMarketSentiment();
        const insights = predictionEngine.generateTradingInsights(predictions);
        
        console.log(`Generated ${predictions.length} predictions`);
        console.log(`Market sentiment: ${marketSentiment.marketDirection} with ${marketSentiment.riskLevel} risk`);
        console.log(`Insights: ${insights.breakoutOpportunities.length} breakouts, ${insights.riskWarnings.length} warnings`);
        
        // Here you would save predictions to database
        // await savePredictionsToDb(predictions, marketSentiment, insights);
        
        return {
          success: true,
          predictionsGenerated: predictions.length,
          marketSentiment: marketSentiment.marketDirection,
          insights: {
            breakouts: insights.breakoutOpportunities.length,
            warnings: insights.riskWarnings.length,
          },
        };
      } catch (error) {
        console.error('Daily prediction generation failed:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    });

    // Task 4: Weekly comprehensive analysis (Sunday 8:00 PM)
    this.addTask('weekly-analysis', '0 20 * * 0', 'Comprehensive weekly ESM analysis and cleanup', async () => {
      console.log('Starting weekly comprehensive analysis...');
      try {
        // Fetch circulars for the past week
        const weeklyCirculars = await circularScraper.fetchESMCirculars(7);
        
        // Analyze all tracked stocks
        const trackedSymbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
        const predictions = await predictionEngine.batchPredictStocks(trackedSymbols);
        const marketSentiment = await predictionEngine.getMarketSentiment();
        
        // Generate weekly report
        const report = {
          weekEnding: new Date().toISOString(),
          circularsProcessed: weeklyCirculars.length,
          totalPredictions: predictions.length,
          highConfidencePredictions: predictions.filter(p => p.confidence > 70).length,
          marketSentiment,
          topRisks: predictions
            .filter(p => p.predictionType.includes('entry') && p.confidence > 60)
            .slice(0, 5)
            .map(p => ({ symbol: p.symbol, confidence: p.confidence })),
          breakoutCandidates: predictions
            .filter(p => p.predictionType === 'exit' && p.confidence > 50)
            .slice(0, 5)
            .map(p => ({ symbol: p.symbol, confidence: p.confidence })),
        };
        
        console.log('Weekly analysis completed:', report);
        return { success: true, report };
      } catch (error) {
        console.error('Weekly analysis failed:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    });

    // Task 5: Health check (every hour)
    this.addTask('health-check', '0 * * * *', 'System health check and monitoring', async () => {
      try {
        const checks = {
          scraperHealth: await this.checkScraperHealth(),
          stockDataHealth: await this.checkStockDataHealth(),
          predictionEngineHealth: await this.checkPredictionEngineHealth(),
          timestamp: new Date().toISOString(),
        };
        
        const allHealthy = Object.values(checks).every(check => 
          typeof check === 'object' && check !== null ? check.healthy : true
        );
        
        if (!allHealthy) {
          console.warn('Health check failed:', checks);
        }
        
        return { success: allHealthy, checks };
      } catch (error) {
        console.error('Health check failed:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    });
  }

  private addTask(name: string, schedule: string, description: string, handler: () => Promise<any>) {
    const task = cron.schedule(schedule, async () => {
      const taskInfo = this.taskStatus.get(name);
      if (taskInfo) {
        taskInfo.isRunning = true;
        taskInfo.lastRun = new Date();
      }
      
      try {
        const result = await handler();
        console.log(`Task ${name} completed:`, result);
      } catch (error) {
        console.error(`Task ${name} failed:`, error);
      } finally {
        if (taskInfo) {
          taskInfo.isRunning = false;
        }
      }
    }, {
      scheduled: false, // Don't start automatically
      timezone: 'Asia/Kolkata', // IST timezone
    });

    this.tasks.set(name, task);
    this.taskStatus.set(name, {
      name,
      schedule,
      description,
      isRunning: false,
      enabled: false,
      nextRun: this.getNextRunTime(schedule),
    });
  }

  private getNextRunTime(schedule: string): Date {
    try {
      // Simple next run calculation (you might want to use a proper cron parser)
      const now = new Date();
      const nextRun = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now as default
      return nextRun;
    } catch (error) {
      return new Date();
    }
  }

  private async checkScraperHealth(): Promise<{ healthy: boolean; message: string }> {
    try {
      const testResult = await circularScraper.testScraper();
      return {
        healthy: testResult.circulars.length >= 0, // Even 0 circulars is healthy
        message: `Scraper functional, found ${testResult.circulars.length} circulars`,
      };
    } catch (error) {
      return {
        healthy: false,
        message: `Scraper error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private async checkStockDataHealth(): Promise<{ healthy: boolean; message: string }> {
    try {
      const testData = await stockDataProvider.getCurrentMarketData('RELIANCE');
      return {
        healthy: !!testData,
        message: testData ? 'Stock data provider functional' : 'No data available',
      };
    } catch (error) {
      return {
        healthy: false,
        message: `Stock data error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private async checkPredictionEngineHealth(): Promise<{ healthy: boolean; message: string }> {
    try {
      const testPrediction = await predictionEngine.predictESMTransition('RELIANCE');
      return {
        healthy: !!testPrediction,
        message: testPrediction ? 'Prediction engine functional' : 'Prediction generation failed',
      };
    } catch (error) {
      return {
        healthy: false,
        message: `Prediction engine error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  // Public methods for controlling the scheduler
  startTask(taskName: string): boolean {
    const task = this.tasks.get(taskName);
    const status = this.taskStatus.get(taskName);
    
    if (task && status) {
      task.start();
      status.enabled = true;
      console.log(`Started task: ${taskName}`);
      return true;
    }
    return false;
  }

  stopTask(taskName: string): boolean {
    const task = this.tasks.get(taskName);
    const status = this.taskStatus.get(taskName);
    
    if (task && status) {
      task.stop();
      status.enabled = false;
      console.log(`Stopped task: ${taskName}`);
      return true;
    }
    return false;
  }

  startAllTasks(): void {
    this.tasks.forEach((task, name) => {
      this.startTask(name);
    });
    console.log('All scheduler tasks started');
  }

  stopAllTasks(): void {
    this.tasks.forEach((task, name) => {
      this.stopTask(name);
    });
    console.log('All scheduler tasks stopped');
  }

  getTaskStatus(): SchedulerTask[] {
    return Array.from(this.taskStatus.values());
  }

  getTaskInfo(taskName: string): SchedulerTask | undefined {
    return this.taskStatus.get(taskName);
  }

  // Manual task execution for testing
  async runTaskNow(taskName: string): Promise<any> {
    const task = this.tasks.get(taskName);
    if (!task) {
      throw new Error(`Task ${taskName} not found`);
    }

    console.log(`Manually executing task: ${taskName}`);
    
    // Get the task handler by temporarily enabling and triggering
    const status = this.taskStatus.get(taskName);
    if (status) {
      status.isRunning = true;
      status.lastRun = new Date();
    }

    try {
      // Since we can't easily extract the handler, we'll simulate the task execution
      switch (taskName) {
        case 'daily-circular-scrape':
          return await circularScraper.testScraper();
        case 'stock-price-update':
          const symbols = ['RELIANCE', 'TCS'];
          const updates = [];
          for (const symbol of symbols) {
            const data = await stockDataProvider.getCurrentMarketData(symbol);
            if (data) updates.push({ symbol, price: data.currentPrice });
          }
          return { success: true, stocksUpdated: updates.length, updates };
        case 'daily-predictions':
          const predictions = await predictionEngine.batchPredictStocks(['RELIANCE', 'TCS']);
          return { success: true, predictionsGenerated: predictions.length };
        case 'health-check':
          return {
            success: true,
            checks: {
              scraperHealth: await this.checkScraperHealth(),
              stockDataHealth: await this.checkStockDataHealth(),
              predictionEngineHealth: await this.checkPredictionEngineHealth(),
            },
          };
        default:
          throw new Error(`No manual execution available for task: ${taskName}`);
      }
    } finally {
      if (status) {
        status.isRunning = false;
      }
    }
  }
}

export const esmScheduler = new ESMScheduler();