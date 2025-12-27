
import React from 'react';
import { CoinData } from '../types';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from 'recharts';

interface MarketOverviewProps {
  coins: CoinData[];
}

const MarketOverview: React.FC<MarketOverviewProps> = ({ coins }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      {coins.map((coin) => (
        <div key={coin.symbol} className="bg-slate-900 border border-slate-800 rounded-[2rem] p-7 hover:border-slate-600 transition-all hover:shadow-2xl hover:shadow-black/40 group">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center font-black text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-inner">
                 {coin.symbol[0]}
              </div>
              <div>
                <h3 className="font-black text-xl tracking-tighter">{coin.symbol.replace('USDT', '')}</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">SPOT / USDT</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5 ${coin.change4h >= 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                <i className={`fa-solid fa-caret-${coin.change4h >= 0 ? 'up' : 'down'}`}></i>
                {Math.abs(coin.change4h).toFixed(2)}% <span className="text-[9px] opacity-40 ml-0.5">4H</span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 opacity-60">Live Price</p>
            <span className="text-3xl font-black text-white tracking-tighter">${coin.currentPrice.toLocaleString()}</span>
          </div>

          <div className="h-28 w-full -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={coin.priceHistory4h}>
                <defs>
                  <linearGradient id={`grad-${coin.symbol}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={coin.change4h >= 0 ? "#10b981" : "#f43f5e"} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={coin.change4h >= 0 ? "#10b981" : "#f43f5e"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                  content={({active, payload}) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl shadow-2xl text-[10px] font-bold ring-1 ring-white/10">
                          ${parseFloat(payload[0].value as string).toLocaleString()}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={coin.change4h >= 0 ? "#10b981" : "#f43f5e"} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill={`url(#grad-${coin.symbol})`} 
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-800/50 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-600">
             <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-clock-rotate-left"></i>
                24H VOL
             </span>
             <span className={coin.change24h > 0 ? 'text-green-500/60' : 'text-red-500/60'}>
               {coin.change24h.toFixed(2)}%
             </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MarketOverview;
