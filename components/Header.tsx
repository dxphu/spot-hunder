
import React from 'react';

interface HeaderProps {
  onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  return (
    <header className="bg-slate-950/50 backdrop-blur-md border-b border-slate-800/80 py-4 px-6 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-2.5 rounded-xl shadow-xl shadow-amber-900/20 ring-1 ring-amber-400/30">
            <i className="fa-solid fa-bullseye text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              SPOT HUNTER AI
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-amber-500 font-black uppercase tracking-widest bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">Pro Assistant</span>
              <p className="text-[10px] text-slate-500 uppercase tracking-tighter font-medium">Theo dõi sụt giá & Điểm vào Spot</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-5">
          <button 
            onClick={onOpenSettings}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-all"
          >
            <i className="fa-solid fa-gear"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
