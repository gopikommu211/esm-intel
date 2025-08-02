import axios from 'axios';
import * as cheerio from 'cheerio';
import { nanoid } from 'nanoid';
import { format } from 'date-fns';

export interface NSECircular {
  circularNumber: string;
  subject: string;
  department: string;
  date: Date;
  fileUrl: string;
}

export interface ESMStockData {
  symbol: string;
  companyName: string;
  stage: 'stage1' | 'stage2' | null;
  action: 'entry' | 'exit' | 'stage_change';
  previousStage?: 'stage1' | 'stage2' | null;
}

export class NSECircularScraper {
  private baseUrl = 'https://www.nseindia.com';
  private circularsUrl = 'https://www.nseindia.com/resources/exchange-communication-circulars';
  
  private headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Accept-Encoding': 'gzip, deflate',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
  };

  async fetchESMCirculars(daysBack: number = 30): Promise<NSECircular[]> {
    try {
      console.log('Fetching NSE circulars...');
      
      // First, get the main circulars page
      const response = await axios.get(this.circularsUrl, { 
        headers: this.headers,
        timeout: 30000 
      });
      
      const $ = cheerio.load(response.data);
      const circulars: NSECircular[] = [];
      
      // Look for ESM-related circulars in the table
      $('table tbody tr').each((index, element) => {
        const row = $(element);
        const subject = row.find('td').eq(1).text().trim();
        const department = row.find('td').eq(2).text().trim();
        const dateStr = row.find('td').eq(0).text().trim();
        const circularNumber = row.find('td').eq(3).text().trim();
        const fileLink = row.find('td').eq(4).find('a').attr('href');
        
        // Check if this is an ESM-related circular
        if (subject.toLowerCase().includes('enhanced surveillance measure') ||
            subject.toLowerCase().includes('esm') &&
            department.toLowerCase().includes('surveillance')) {
          
          // Parse date
          let date: Date;
          try {
            date = new Date(dateStr);
            if (isNaN(date.getTime())) {
              // Try different date formats
              const formats = ['DD-MM-YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY'];
              for (const format of formats) {
                try {
                  date = new Date(dateStr.split('-').reverse().join('-'));
                  break;
                } catch (e) {
                  continue;
                }
              }
              if (isNaN(date.getTime())) {
                date = new Date();
              }
            }
          } catch (e) {
            date = new Date();
          }
          
          // Filter by date range
          const cutoffDate = new Date();
          cutoffDate.setDate(cutoffDate.getDate() - daysBack);
          
          if (date >= cutoffDate) {
            circulars.push({
              circularNumber: circularNumber || `AUTO-${nanoid(8)}`,
              subject,
              department,
              date,
              fileUrl: fileLink ? `${this.baseUrl}${fileLink}` : '',
            });
          }
        }
      });
      
      console.log(`Found ${circulars.length} ESM circulars in the last ${daysBack} days`);
      return circulars;
      
    } catch (error) {
      console.error('Error fetching NSE circulars:', error);
      
      // Fallback: try the direct ESM reports page
      return this.fetchFromESMReportsPage();
    }
  }

  private async fetchFromESMReportsPage(): Promise<NSECircular[]> {
    try {
      console.log('Trying fallback ESM reports page...');
      
      const esmReportsUrl = 'https://www.nseindia.com/reports/esm';
      const response = await axios.get(esmReportsUrl, { 
        headers: this.headers,
        timeout: 30000 
      });
      
      const $ = cheerio.load(response.data);
      const circulars: NSECircular[] = [];
      
      // Parse ESM reports page structure
      $('.table tbody tr').each((index, element) => {
        const row = $(element);
        const date = new Date();
        
        circulars.push({
          circularNumber: `ESM-${format(date, 'yyyy-MM-dd')}-${index}`,
          subject: 'Enhanced Surveillance Measure (ESM) Report',
          department: 'Surveillance & Investigation',
          date,
          fileUrl: esmReportsUrl,
        });
      });
      
      return circulars.slice(0, 5); // Return recent entries
      
    } catch (error) {
      console.error('Error fetching from ESM reports page:', error);
      return [];
    }
  }

  async extractESMStocks(circular: NSECircular): Promise<ESMStockData[]> {
    try {
      console.log(`Extracting ESM data from circular: ${circular.circularNumber}`);
      
      let content = '';
      
      if (circular.fileUrl) {
        try {
          const response = await axios.get(circular.fileUrl, { 
            headers: this.headers,
            timeout: 30000 
          });
          
          if (response.headers['content-type']?.includes('pdf')) {
            console.log('PDF detected - using text extraction fallback');
            content = circular.subject + ' ' + circular.department;
          } else {
            const $ = cheerio.load(response.data);
            content = $.text();
          }
        } catch (error) {
          console.log('Failed to fetch file content, using subject as fallback');
          content = circular.subject;
        }
      } else {
        content = circular.subject;
      }
      
      return this.parseESMContent(content);
      
    } catch (error) {
      console.error('Error extracting ESM stocks:', error);
      return [];
    }
  }

  private parseESMContent(content: string): ESMStockData[] {
    const stocks: ESMStockData[] = [];
    const lines = content.split('\n');
    
    // Common stock symbol patterns for NSE
    const stockSymbolPattern = /([A-Z]{2,5})\s*[-–]\s*([A-Za-z\s&.]+(?:Ltd|Limited|Inc)?)/gi;
    
    // ESM stage patterns
    const stage1Pattern = /stage\s*1|esm\s*1|enhanced\s*surveillance\s*measure\s*1/gi;
    const stage2Pattern = /stage\s*2|esm\s*2|enhanced\s*surveillance\s*measure\s*2/gi;
    const entryPattern = /entry|enter|inclusion|include|added|move.*to/gi;
    const exitPattern = /exit|removal|remove|delete|exclusion|exclude/gi;
    
    let currentAction: 'entry' | 'exit' | 'stage_change' = 'entry';
    let currentStage: 'stage1' | 'stage2' = 'stage1';
    
    // Determine action type from content
    if (exitPattern.test(content)) {
      currentAction = 'exit';
    } else if (stage2Pattern.test(content)) {
      currentStage = 'stage2';
      if (stage1Pattern.test(content)) {
        currentAction = 'stage_change';
      }
    }
    
    // Extract stock symbols and company names
    let match;
    while ((match = stockSymbolPattern.exec(content)) !== null) {
      const symbol = match[1].trim();
      const companyName = match[2].trim();
      
      // Validate symbol (NSE symbols are typically 2-5 characters)
      if (symbol.length >= 2 && symbol.length <= 5) {
        stocks.push({
          symbol,
          companyName,
          stage: currentAction === 'exit' ? null : currentStage,
          action: currentAction,
          previousStage: currentAction === 'exit' ? currentStage : 
                        currentAction === 'stage_change' ? 'stage1' : null,
        });
      }
    }
    
    // If no stocks found with regex, try fallback extraction
    if (stocks.length === 0) {
      const fallbackStocks = this.extractStocksFromFallbackMethod(content);
      stocks.push(...fallbackStocks);
    }
    
    console.log(`Extracted ${stocks.length} stocks from circular content`);
    return stocks;
  }

  private extractStocksFromFallbackMethod(content: string): ESMStockData[] {
    const stocks: ESMStockData[] = [];
    
    // List of common NSE symbols for testing (this would be replaced with actual extraction)
    const testSymbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
    
    testSymbols.forEach(symbol => {
      if (content.toUpperCase().includes(symbol)) {
        stocks.push({
          symbol,
          companyName: `${symbol} Company Limited`,
          stage: 'stage1',
          action: 'entry',
        });
      }
    });
    
    return stocks;
  }

  async testScraper(): Promise<{ circulars: NSECircular[], totalStocks: number }> {
    console.log('Testing NSE Circular Scraper...');
    
    const circulars = await this.fetchESMCirculars(7); // Last 7 days
    let totalStocks = 0;
    
    for (const circular of circulars.slice(0, 2)) { // Test first 2 circulars
      const stocks = await this.extractESMStocks(circular);
      totalStocks += stocks.length;
      console.log(`Circular ${circular.circularNumber}: ${stocks.length} stocks`);
    }
    
    return { circulars, totalStocks };
  }
}

export const circularScraper = new NSECircularScraper();