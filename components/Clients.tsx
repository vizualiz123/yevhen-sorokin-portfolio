
import React, { useRef, useState, useEffect } from 'react';
import { FadeIn } from './FadeIn';
import { translations, Language } from '../translations';
import { Background } from './Background';

interface ClientsProps {
  lang: Language;
}

const Logo = ({ children, name }: { children?: React.ReactNode; name: string }) => (
  <div className="group flex flex-col items-center justify-center gap-4 p-8 rounded-2xl bg-white/[0.01] border border-white/5 hover:border-white/10 hover:bg-white/[0.03] transition-all duration-500 cursor-pointer backdrop-blur-sm">
    <div className="w-16 h-16 sm:w-20 sm:h-12 flex items-center justify-center filter grayscale opacity-30 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 ease-out">
      {children}
    </div>
    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-700 group-hover:text-white transition-colors duration-500">{name}</span>
  </div>
);

export const Clients: React.FC<ClientsProps> = ({ lang }) => {
  const t = translations[lang].clients;
  const sectionRef = useRef<HTMLElement>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        setOffsetY(rect.top * 0.1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section 
        ref={sectionRef}
        id="clients" 
        className="py-32 relative overflow-hidden scroll-mt-20 min-h-[70vh] flex items-center bg-[#050505]"
    >
      <div className="absolute inset-0 z-0">
         <Background />
         <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-black/80 to-[#050505] z-10" />
      </div>

      <div 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full will-change-transform"
        style={{ transform: `translateY(${offsetY}px)` }}
      >
        <FadeIn direction="up">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase mb-6">{t.title}</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed font-medium">
              {t.subtitle}
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <FadeIn delay={100} className="w-full">
            <Logo name="SpaceX">
               <svg viewBox="0 0 256 31" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M11.516 0h11.135l-4.14 8.28H11.516V0zm15.115 0h11.136L33.628 8.28h-6.997V0zm15.115 0h11.135l-4.139 8.28h-6.996V0zm15.115 0h11.136L51.87 8.28H44.87V0zm21.43 0l-5.632 11.264-5.631-11.264h11.263zM256 12.01c-34.935 0-66.726 12.336-90.493 32.89L256 89.79V12.01zM0 12.01v77.78l90.493-44.89C66.726 24.346 34.935 12.01 0 12.01z"/>
               </svg>
            </Logo>
          </FadeIn>

          <FadeIn delay={200} className="w-full">
            <Logo name="Tesla">
               <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M128 0C110.1 0 71.9 15.1 48.7 33.1L35.7 44C32.1 46.8 29.8 49 29 50c-.8 1-.7 1.8.3 2.7l4.5 4.5c1 .8 1.8 1 2.6.5 1-.6 15-11.4 31.6-24.1C89.1 16.4 116.1 11.6 128 11.6s38.9 4.8 59.4 22c16.6 12.7 30.6 23.5 31.6 24.1.8.5 1.6.3 2.6-.5l4.5-4.5c1-.9 1.1-1.7.3-2.7-.8-1-3.1-3.2-6.7-6l-13-10.9C184.1 15.1 145.9 0 128 0zm0 30.2c-5.7 0-11.4.3-17.1 1-.3 0-.4.2-.4.4l.2 1.3c0 .2.2.4.4.4 5.6-.7 11.2-.9 16.9-.9 5.7 0 11.3.2 16.9.9.2 0 .4-.2.4-.4l.2-1.3c0-.2-.1-.4-.4-.4-5.7-.7-11.4-1-17.1-1zm0 24.2c-15.1 0-29.3 5.4-40.7 15.2l.5 2.1c.1.3.4.5.7.5 10.9-8.4 24.1-13 39.5-13s28.6 4.6 39.5 13c.3 0 .6-.2.7-.5l.5-2.1C157.3 59.8 143.1 54.4 128 54.4zm0 181.4c-4.4 0-8.8-.4-13.1-1.2-.3-.1-.6.1-.7.4l-11.9 48.5c-.1.3.1.6.4.7 8.3 2 16.7 3 25.3 3s17-.9 25.3-3c.3-.1.5-.4.4-.7l-11.9-48.5c-.1-.3-.4-.5-.7-.4-4.3.8-8.7 1.2-13.1 1.2z"/>
               </svg>
            </Logo>
          </FadeIn>
          
          <FadeIn delay={300} className="w-full">
            <Logo name="Epic Games">
               <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M128 0L24.5 38.4v179.2L128 256l103.5-38.4V38.4L128 0zm0 231.8l-81.5-30.2V54.4L128 24.2l81.5 30.2v147.2l-81.5 30.2zm45.8-132.3H128V84.4h45.8v15.1zm-45.8 30.2h45.8v15.1H128v-15.1zm-45.8-30.2H128v15.1H82.2V99.5zm0 30.2H128v15.1H82.2v-15.1z"/>
               </svg>
            </Logo>
          </FadeIn>

           <FadeIn delay={400} className="w-full">
            <Logo name="Unity">
               <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M128 0L24.5 59.8v136.4L128 256l103.5-59.8V59.8L128 0zm81.5 186.6L128 234.2l-81.5-47.6V69.4L128 21.8l81.5 47.6v117.2zM128 50.8L71.4 83.4v66.4L128 182.4l56.6-32.6V83.4L128 50.8z"/>
               </svg>
            </Logo>
          </FadeIn>

           <FadeIn delay={500} className="w-full">
            <Logo name="NVIDIA">
               <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M256 128c0-70.7-57.3-128-128-128S0 57.3 0 128s57.3 128 128 128 128-57.3 128-128zm-128 106c-58.5 0-106-47.5-106-106S69.5 22 128 22s106 47.5 106 106-47.5 106-106 106zm-42.4-106c0 23.4 19 42.4 42.4 42.4s42.4-19 42.4-42.4-19-42.4-42.4-42.4-42.4 19-42.4 42.4z"/>
               </svg>
            </Logo>
          </FadeIn>

          <FadeIn delay={600} className="w-full">
            <Logo name="Adobe">
              <svg viewBox="0 0 256 226" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                 <path d="M161.07 0H256v225.07L161.07 0zM94.93 0H0v225.07L94.93 0zM128 83.25L187.73 225.07h-30.93l-16-42.67H115.2l-16 42.67H68.27L128 83.25z"/>
              </svg>
            </Logo>
          </FadeIn>
        </div>
        
        <FadeIn delay={400}>
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/5 pt-12">
                <div className="text-center group hover:scale-105 transition-transform duration-500">
                    <div className="text-4xl md:text-5xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase">150+</div>
                    <div className="text-gray-600 uppercase tracking-[0.4em] text-[10px] font-black">{t.stat1}</div>
                </div>
                <div className="text-center group hover:scale-105 transition-transform duration-500">
                    <div className="text-4xl md:text-5xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase">5+</div>
                    <div className="text-gray-600 uppercase tracking-[0.4em] text-[10px] font-black">{t.stat2}</div>
                </div>
                <div className="text-center group hover:scale-105 transition-transform duration-500">
                    <div className="text-4xl md:text-5xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase">12</div>
                    <div className="text-gray-600 uppercase tracking-[0.4em] text-[10px] font-black">{t.stat3}</div>
                </div>
            </div>
        </FadeIn>
      </div>
    </section>
  );
};
