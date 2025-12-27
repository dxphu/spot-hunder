
export interface PricePoint {
  time: number;
  price: number;
}

export interface CoinData {
  symbol: string;
  currentPrice: number;
  priceHistory15m: PricePoint[]; // For dip detection
  priceHistory4h: PricePoint[];  // For trend visualization
  change4h: number;
  change24h: number;
}

export interface Alert {
  id: string;
  symbol: string;
  timestamp: number;
  dropPercentage: number;
  timeframe: string; // '15m'
  priceAtDip: number;
  priceAtRecovery: number;
  aiAnalysis?: string;
  status: 'pending' | 'sent' | 'failed';
}

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  enabled: boolean;
}

export interface DetectionConfig {
  dropThreshold: number; // e.g., 3% drop in 15m
  timeWindowMinutes: number; // 15
}
