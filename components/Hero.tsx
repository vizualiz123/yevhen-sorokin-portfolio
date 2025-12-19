
import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { translations, Language } from '../translations';

interface HeroProps {
  lang: Language;
}

export const Hero: React.FC<HeroProps> = ({ lang }) => {
  const t = translations[lang].hero;
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setOffset(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToGallery = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById('gallery');
    if (element) {
      const offsetPos = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({
        top: offsetPos,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="home" className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Background is now global in App.tsx */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/20 z-0 pointer-events-none" />

      <div 
        className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 text-center flex flex-col items-center justify-center will-change-transform"
        style={{ 
          transform: `translateY(${offset * 0.4}px)`,
          opacity: Math.max(0, 1 - offset / 800) 
        }}
      >
        <span className="text-orange-500 text-[10px] md:text-xs font-black uppercase tracking-[0.8em] mb-10 block animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Visual Production
        </span>
        
        <h1 className="text-7xl md:text-9xl font-black text-white mb-10 tracking-tighter leading-[0.85] uppercase drop-shadow-2xl">
          {t.title1} <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-400 to-red-600">
            {t.title3}
          </span>
        </h1>
        
        <p className="text-lg md:text-2xl text-gray-400 font-medium mb-16 max-w-3xl leading-relaxed drop-shadow-md whitespace-pre-line px-6">
          {t.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center w-full max-w-md mx-auto">
          <a 
            href="#gallery"
            onClick={handleScrollToGallery}
            className="px-14 py-6 bg-white text-black rounded-full text-[11px] font-black uppercase tracking-[0.3em] hover:bg-orange-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.1)]"
          >
            {t.btnGallery}
          </a>
        </div>
      </div>

      <div 
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 animate-bounce"
        style={{ opacity: Math.max(0, 1 - offset / 400) }}
      >
        <a 
          href="#gallery" 
          onClick={handleScrollToGallery}
          className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white/30 hover:text-white hover:border-white transition-all backdrop-blur-md bg-black/20"
        >
          <ArrowDown className="w-6 h-6" />
        </a>
      </div>
    </section>
  );
};
