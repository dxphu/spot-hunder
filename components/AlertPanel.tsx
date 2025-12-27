
import React from 'react';
import { Alert } from '../types';

interface AlertPanelProps {
  alerts: Alert[];
}

const AlertPanel: React.FC<AlertPanelProps> = ({ alerts }) => {
  if (alerts.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center">
        <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-600">
          <i className="fa-solid fa-satellite-dish text-2xl"></i>
        </div>
        <p className="text-slate-400 font-black text-sm uppercase tracking-widest">Đang quét sóng...</p>
        <p className="text-[10px] text-slate-600 mt-2 max-w-[180px] mx-auto font-bold uppercase leading-tight">Chưa phát hiện cú sụt sâu nào trong nến 15p.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar pb-10">
      {alerts.map((alert) => (
        <div key={alert.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 hover:border-red-500/30 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
             <i className="fa-solid fa-radiation text-5xl"></i>
          </div>
          
          <div className="flex justify-between items-center mb-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                <i className="fa-solid fa-arrow-trend-down text-xs"></i>
              </div>
              <span className="font-black text-white text-xl tracking-tighter">{alert.symbol.replace('USDT', '')}</span>
            </div>
            <span className="text-[9px] font-black text-slate-500 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 uppercase">
              {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          
          <div className="flex items-end gap-4 mb-6 relative z-10">
            <div className="flex-1">
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Drop (15m)</p>
              <p className="text-3xl font-black text-red-500 tracking-tighter">-{alert.dropPercentage.toFixed(2)}%</p>
            </div>
            <div className="flex-1 text-right">
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Entry Price</p>
              <p className="text-lg font-black text-slate-200 tracking-tighter">${alert.priceAtRecovery.toLocaleString()}</p>
            </div>
          </div>

          <div className="relative z-10">
            {alert.aiAnalysis ? (
              <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4 ring-1 ring-inset ring-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa-solid fa-brain text-indigo-400 text-xs"></i>
                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Phân tích Hunter AI</span>
                </div>
                <p className="text-[12px] text-slate-300 leading-relaxed font-medium italic">
                  "{alert.aiAnalysis}"
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-center py-6 bg-slate-800/30 rounded-2xl border border-dashed border-slate-700">
                <i className="fa-solid fa-dna fa-spin text-indigo-500 text-sm mr-2"></i>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Đang giải mã sóng sụt...</span>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/50 flex justify-between items-center relative z-10">
             <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${alert.status === 'sent' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Telegram Status</span>
             </div>
             {alert.status === 'sent' ? (
               <span className="text-[9px] font-black text-green-500 uppercase">Đã thông báo</span>
             ) : (
               <span className="text-[9px] font-black text-amber-500 uppercase">Đang gửi...</span>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertPanel;
