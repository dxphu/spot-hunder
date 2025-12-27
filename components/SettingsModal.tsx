
import React, { useState } from 'react';
import { TelegramConfig, DetectionConfig } from '../types';

interface SettingsModalProps {
  config: TelegramConfig;
  detectConfig: DetectionConfig;
  onSave: (config: TelegramConfig) => void;
  onSaveDetect: (config: DetectionConfig) => void;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ config, detectConfig, onSave, onSaveDetect, onClose }) => {
  const [tg, setTg] = useState(config);
  const [det, setDet] = useState(detectConfig);

  const handleSave = () => {
    onSave(tg);
    onSaveDetect(det);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="bg-slate-900 w-full max-w-md rounded-3xl border border-slate-800 shadow-2xl overflow-hidden ring-1 ring-white/10">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <h2 className="text-xl font-black flex items-center text-white tracking-tight">
            <i className="fa-solid fa-sliders-h mr-3 text-indigo-500"></i>
            CÀI ĐẶT HUNTER
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 flex items-center justify-center transition-all">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="p-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {/* Telegram Settings */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <i className="fa-brands fa-telegram text-sky-400"></i>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Kênh thông báo Telegram</h3>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
              <div>
                <span className="text-sm font-bold block">Gửi Noti về Telegram</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Bật để nhận báo sụt giá ngay</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={tg.enabled} 
                  onChange={(e) => setTg({...tg, enabled: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Bot API Token</label>
                <input 
                  type="password" 
                  value={tg.botToken} 
                  onChange={(e) => setTg({...tg, botToken: e.target.value})}
                  placeholder="Paste bot token here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Chat ID / Group ID</label>
                <input 
                  type="text" 
                  value={tg.chatId} 
                  onChange={(e) => setTg({...tg, chatId: e.target.value})}
                  placeholder="Paste chat ID here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-800"
                />
              </div>
            </div>
          </section>

          {/* Detection Logic Settings */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <i className="fa-solid fa-bolt text-amber-500"></i>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Logic Quét Sóng Sụt</h3>
            </div>

            <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl space-y-4">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Ngưỡng sụt giá (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    min="0.1" 
                    max="50" 
                    step="0.1"
                    value={det.dropThreshold} 
                    onChange={(e) => setDet({...det, dropThreshold: parseFloat(e.target.value) || 0})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-amber-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600 font-bold">%</div>
                </div>
                <p className="text-[10px] text-slate-600 italic">Mẹo: Spot thường bắt ở mức sụt 2% - 5%.</p>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Cửa sổ theo dõi (Phút)</label>
                <select 
                  value={det.timeWindowMinutes} 
                  onChange={(e) => setDet({...det, timeWindowMinutes: parseInt(e.target.value)})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value={5}>5 Phút (Sóng cực ngắn)</option>
                  <option value={15}>15 Phút (Sóng ngắn - Khuyên dùng)</option>
                  <option value={60}>1 Giờ (Sóng trung hạn)</option>
                  <option value={240}>4 Giờ (Bắt đáy lớn)</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-2xl font-bold transition-all"
          >
            ĐÓNG
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
          >
            LƯU CÀI ĐẶT
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
