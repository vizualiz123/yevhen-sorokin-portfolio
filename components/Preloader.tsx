
import React, { useEffect, useState } from 'react';
import { storage } from '../services/storage';

const DEFAULT_LOGO = "/img/logo.png";

export const Preloader: React.FC = () => {
  // Мгновенная инициализация из кэша
  const [logo, setLogo] = useState(() => localStorage.getItem('site_logo_fast_cache') || DEFAULT_LOGO);

  useEffect(() => {
    storage.loadLogo().then(savedLogo => {
      if (savedLogo && savedLogo !== logo) {
        setLogo(savedLogo);
        localStorage.setItem('site_logo_fast_cache', savedLogo);
      }
    });
  }, []); // Синхронизация один раз

  return (
    <div className="fixed inset-0 z-[200] bg-[#050505] flex flex-col items-center justify-center gap-12 overflow-hidden">
        <div className="relative group scale-110">
            <div className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center p-2">
                <img 
                    src={logo} 
                    alt="Logo" 
                    loading="eager"
                    onError={(e) => { 
                      const target = e.target as HTMLImageElement;
                      if (target.src !== location.origin + DEFAULT_LOGO) {
                         target.src = DEFAULT_LOGO; 
                      }
                    }}
                    className="w-full h-full object-contain"
                />
            </div>
            
            <div className="absolute inset-0 -m-4 border-2 border-transparent border-t-orange-500/50 border-r-orange-500/50 rounded-full animate-spin duration-700" />
            <div className="absolute inset-0 -m-8 border border-transparent border-b-white/5 border-l-white/5 rounded-full animate-spin duration-1000" style={{ animationDirection: 'reverse' }} />
        </div>

        <div className="relative flex flex-col items-center gap-4">
            <span className="text-[10px] font-black uppercase tracking-[0.6em] text-white/20 animate-pulse text-center">
                Syncing img Archive
            </span>
            <div className="flex gap-1.5">
                {[...Array(3)].map((_, i) => (
                    <div 
                        key={i} 
                        className="w-1.5 h-1.5 bg-orange-500/40 rounded-full animate-bounce" 
                        style={{ animationDelay: `${i * 0.15}s` }} 
                    />
                ))}
            </div>
        </div>
    </div>
  );
};
