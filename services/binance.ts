
export async function fetchPrice(symbol: string): Promise<number> {
  try {
    const response = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`);
    const data = await response.json();
    return parseFloat(data.price);
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error);
    return 0;
  }
}

export async function fetch24hChange(symbol: string): Promise<number> {
  try {
    const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);
    const data = await response.json();
    return parseFloat(data.priceChangePercent);
  } catch (error) {
    return 0;
  }
}

export async function fetch4hKlines(symbol: string): Promise<{ pricePoints: {time: number, price: number}[], change4h: number }> {
  try {
    // Fetch last 30 candles of 4h
    const response = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=4h&limit=30`);
    const data = await response.json();
    
    const pricePoints = data.map((d: any) => ({
      time: d[0],
      price: parseFloat(d[4]) // close price
    }));

    const open4h = parseFloat(data[data.length - 1][1]);
    const close4h = parseFloat(data[data.length - 1][4]);
    const change4h = ((close4h - open4h) / open4h) * 100;

    return { pricePoints, change4h };
  } catch (error) {
    return { pricePoints: [], change4h: 0 };
  }
}

export const WATCHLIST = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'AVAXUSDT'];
