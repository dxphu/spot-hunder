
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import MarketOverview from './components/MarketOverview';
import AlertPanel from './components/AlertPanel';
import SettingsModal from './components/SettingsModal';
import { CoinData, Alert, TelegramConfig, DetectionConfig, PricePoint } from './types';
import { fetchPrice, fetch24hChange, fetch4hKlines, WATCHLIST } from './services/binance';
import { analyzeDeepDip } from './services/gemini';

const App: React.FC = () => {
  const [coins, setCoins] = useState<Record<string, CoinData>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [tgConfig, setTgConfig] = useState<TelegramConfig>(() => {
    const saved = localStorage.getItem('tg_config');
    return saved ? JSON.parse(saved) : { botToken: '', chatId: '', enabled: false };
  });
  
  const [detectConfig, setDetectConfig] = useState<DetectionConfig>(() => {
    const saved = localStorage.getItem('detect_config');
    return saved ? JSON.parse(saved) : { dropThreshold: 3.0, timeWindowMinutes: 15 };
  });

  const alertsRef = useRef<Alert[]>([]);
  const coinsRef = useRef<Record<string, CoinData>>({});

  useEffect(() => {
    localStorage.setItem('tg_config', JSON.stringify(tgConfig));
    localStorage.setItem('detect_config', JSON.stringify(detectConfig));
  }, [tgConfig, detectConfig]);

  useEffect(() => {
    alertsRef.current = alerts;
    coinsRef.current = coins;
  }, [alerts, coins]);

  const sendTelegramNotification = async (alert: Alert, analysis: string) => {
    if (!tgConfig.enabled || !tgConfig.botToken || !tgConfig.chatId) return;

    const coin = coinsRef.current[alert.symbol];
    const trend4h = coin ? coin.change4h.toFixed(2) : 'N/A';

    const message = `🚨 *SPOT HUNTER ALERT* 🚨\n\n` +
      `🪙 *Tài sản:* ${alert.symbol}\n` +
      `📉 *Sụt sâu (15p):* -${alert.dropPercentage.toFixed(2)}%\n` +
      `📊 *Xu hướng 4H:* ${trend4h}%\n` +
      `💰 *Giá Entry:* $${alert.priceAtRecovery.toLocaleString()}\n\n` +
      `🤖 *Tư vấn AI:* ${analysis}\n\n` +
      `🔗 [Xem trên Binance](https://www.binance.com/vi/trade/${alert.symbol.replace('USDT', '_USDT')})`;

    try {
      await fetch(`https://api.telegram.org/bot${tgConfig.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgConfig.chatId,
          text: message,
          parse_mode: 'Markdown'
        })
      });
      setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, status: 'sent' } : a));
    } catch (error) {
      console.error("Telegram send error:", error);
      setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, status: 'failed' } : a));
    }
  };

  const checkDeepDip = useCallback(async (symbol: string, price: number, history15m: PricePoint[], change4h: number) => {
    if (history15m.length < 3) return;

    const now = Date.now();
    const windowMs = detectConfig.timeWindowMinutes * 60 * 1000;
    const windowData = history15m.filter(p => now - p.time < windowMs);

    if (windowData.length < 2) return;

    const maxInWindow = Math.max(...windowData.map(p => p.price));
    const dropPercent = ((maxInWindow - price) / maxInWindow) * 100;

    if (dropPercent >= detectConfig.dropThreshold) {
      // 15 min cooldown for the same asset to avoid spam
      const lastAlert = alertsRef.current.find(a => a.symbol === symbol && now - a.timestamp < 900000);
      if (lastAlert) return;

      const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        symbol,
        timestamp: now,
        dropPercentage: dropPercent,
        timeframe: '15m',
        priceAtDip: maxInWindow,
        priceAtRecovery: price,
        status: 'pending'
      };

      setAlerts(prev => [newAlert, ...prev].slice(0, 20));
      
      const analysis = await analyzeDeepDip(symbol, dropPercent, price, change4h);
      setAlerts(prev => prev.map(a => a.id === newAlert.id ? { ...a, aiAnalysis: analysis } : a));
      
      sendTelegramNotification(newAlert, analysis);
    }
  }, [detectConfig, tgConfig]);

  const updateAllData = useCallback(async () => {
    const promises = WATCHLIST.map(async (symbol) => {
      try {
        const [price, klines, change24h] = await Promise.all([
          fetchPrice(symbol),
          fetch4hKlines(symbol),
          fetch24hChange(symbol)
        ]);

        if (price > 0) {
          setCoins(prev => {
            const existing = prev[symbol] || { 
              symbol, 
              currentPrice: price, 
              priceHistory15m: [], 
              priceHistory4h: klines.pricePoints, 
              change4h: klines.change4h,
              change24h: change24h 
            };
            
            const newHistory15m = [...existing.priceHistory15m, { time: Date.now(), price }].slice(-100); 
            
            const updated = {
              ...existing,
              currentPrice: price,
              change4h: klines.change4h,
              change24h: change24h,
              priceHistory15m: newHistory15m,
              priceHistory4h: klines.pricePoints
            };

            checkDeepDip(symbol, price, newHistory15m, klines.change4h);
            return { ...prev, [symbol]: updated };
          });
        }
      } catch (err) {
        console.error(`Update error for ${symbol}:`, err);
      }
    });

    await Promise.all(promises);
  }, [checkDeepDip]);

  useEffect(() => {
    updateAllData();
    const interval = setInterval(updateAllData, 12000); // 12s scan interval
    return () => clearInterval(interval);
  }, [updateAllData]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28">
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: 4H Trend Overview */}
        <div className="lg:col-span-8 space-y-10">
          <section>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black tracking-tight flex items-center">
                  <i className="fa-solid fa-chart-line mr-3 text-indigo-500"></i>
                  XU HƯỚNG 4H
                </h2>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Cài đặt nến Spot trung hạn</p>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-3">
                <span className="flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Engine 15M Đang quét</span>
              </div>
            </div>
            <MarketOverview coins={Object.values(coins)} />
          </section>

          <section className="bg-gradient-to-br from-indigo-900/10 to-transparent border border-indigo-500/20 rounded-3xl p-8 overflow-hidden group relative">
             <div className="absolute -bottom-4 -right-4 text-indigo-500/5 rotate-12 scale-150 pointer-events-none">
                <i className="fa-solid fa-magnifying-glass-chart text-[160px]"></i>
             </div>
             <h2 className="text-lg font-black mb-6 text-indigo-400 flex items-center">
                <i className="fa-solid fa-bullseye mr-2"></i>
                LOGIC HUNTER
             </h2>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative z-10">
                <div className="space-y-2">
                   <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Chiến thuật</p>
                   <p className="text-lg font-black text-white">Bắt Râu 15M</p>
                   <p className="text-[11px] text-slate-400 leading-relaxed">Tìm những cú sụt nhanh trong 15 phút để khớp lệnh Spot giá rẻ.</p>
                </div>
                <div className="space-y-2 sm:border-l border-slate-800 sm:pl-8">
                   <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Định hướng</p>
                   <p className="text-lg font-black text-white">Theo trend 4H</p>
                   <p className="text-[11px] text-slate-400 leading-relaxed">Chỉ vào lệnh khi xu hướng 4H được xác nhận bởi AI.</p>
                </div>
                <div className="space-y-2 sm:border-l border-slate-800 sm:pl-8">
                   <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Trạng thái Bot</p>
                   <p className={`text-lg font-black ${tgConfig.enabled ? 'text-green-400' : 'text-slate-500'}`}>
                      {tgConfig.enabled ? 'ĐANG CHẠY' : 'DỪNG'}
                   </p>
                   <p className="text-[11px] text-slate-400 leading-relaxed">Bắn thông báo trực tiếp về Telegram cá nhân.</p>
                </div>
             </div>
          </section>
        </div>

        {/* Right: Real-time Alerts */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 space-y-6">
            <h2 className="text-xl font-black tracking-tight flex items-center justify-between">
              <span className="flex items-center">
                <i className="fa-solid fa-fire-flame-curved mr-2 text-red-500"></i>
                BÁO SỤT 15P
              </span>
              {alerts.length > 0 && (
                <button 
                  onClick={() => setAlerts([])}
                  className="text-[9px] font-black text-slate-600 hover:text-slate-400 transition-colors uppercase tracking-widest"
                >
                  Xóa lịch sử
                </button>
              )}
            </h2>
            <AlertPanel alerts={alerts} />
          </div>
        </div>
      </main>

      {isSettingsOpen && (
        <SettingsModal 
          config={tgConfig} 
          onSave={(c) => { setTgConfig(c); setIsSettingsOpen(false); }} 
          onClose={() => setIsSettingsOpen(false)}
          detectConfig={detectConfig}
          onSaveDetect={setDetectConfig}
        />
      )}

      {/* Floating Action Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="group relative flex items-center gap-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 p-2 pr-8 rounded-full transition-all shadow-2xl hover:shadow-indigo-500/20 active:scale-95"
        >
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg group-hover:rotate-90 transition-all duration-300">
            <i className="fa-solid fa-sliders"></i>
          </div>
          <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Cấu Hình Hunter</span>
        </button>
      </div>
    </div>
  );
};

export default App;
