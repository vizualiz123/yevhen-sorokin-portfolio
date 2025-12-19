
import React, { useRef, useState, useEffect } from 'react';
import { FadeIn } from './FadeIn';
import { translations, Language } from '../translations';
import { Box, Sparkles, Layers, Aperture, Zap, Pencil, Brush, ChevronDown, ChevronUp, Layers as LayersIcon, Workflow } from 'lucide-react';

interface PipelineProps {
  lang: Language;
}

interface ToolCardProps {
  icon: any; 
  name: string; 
  description: string; 
  bgImage: string; 
  delay: number; 
  level: number; 
}

const getLevelLabel = (level: number) => {
  if (level >= 97) return 'EXPERT';
  if (level >= 92) return 'ADVANCED';
  return 'SENIOR';
};

const ToolCard: React.FC<ToolCardProps> = ({ 
  icon: Icon, 
  name, 
  description, 
  bgImage, 
  delay, 
  level 
}) => {
  const [width, setWidth] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setWidth(level), 500 + delay);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [level, delay]);

  const levelLabel = getLevelLabel(level);

  return (
    <FadeIn delay={delay} className="w-full h-full">
      <div 
        ref={cardRef}
        className="group relative flex flex-col justify-between p-6 md:p-10 rounded-[2.5rem] bg-black/40 border border-white/5 hover:border-orange-500/30 transition-all duration-700 cursor-default overflow-hidden shadow-2xl h-full min-h-[300px] md:min-h-[360px]"
      >
        <div className="absolute inset-0 z-0 bg-[#0a0a0a]">
          <img 
            src={bgImage} 
            alt={name} 
            loading="lazy"
            className="w-full h-full object-cover opacity-20 group-hover:opacity-50 group-hover:scale-110 transition-all duration-1000 grayscale group-hover:grayscale-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=800&auto=format&fit=crop';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
        </div>

        <div className="relative z-10 flex items-start justify-between">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-orange-500 group-hover:scale-110 group-hover:bg-orange-500/10 transition-all duration-500 border border-white/5 backdrop-blur-md">
            <Icon className="w-7 h-7" />
          </div>
          <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-600 group-hover:text-white transition-colors duration-500 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
            {levelLabel}
          </span>
        </div>

        <div className="relative z-10 mt-10">
          <h4 className="text-white font-black tracking-tighter uppercase mb-2 text-2xl group-hover:text-orange-500 transition-colors">{name}</h4>
          <p className="text-gray-500 text-[11px] leading-relaxed font-medium mb-8 group-hover:text-gray-200 transition-colors line-clamp-3">
            {description}
          </p>
          
          <div className="space-y-2.5">
            <div className="flex justify-between items-end">
              <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest">Mastery</span>
              <span className="text-[10px] font-black text-orange-500">{width}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(249,115,22,0.4)]"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </FadeIn>
  );
};

export const Pipeline: React.FC<PipelineProps> = ({ lang }) => {
  const t = translations[lang].pipeline;
  const [isExpanded, setIsExpanded] = useState(false);

  const toolData = {
    en: [
      { name: "Autodesk Kit", desc: "Professional 3D modeling, animation, and fotorealistic rendering (3ds Max & Maya).", img: "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=800&auto=format&fit=crop", icon: Box, level: 98 },
      { name: "Substance Kit", desc: "Industry-standard for PBR texturing and digital 3D painting (Painter & Designer).", img: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop", icon: Brush, level: 93 },
      { name: "Adobe Kit", desc: "Essential suite for advanced image editing, vector graphics, and post-production (PS, AI, AE).", img: "https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=800&auto=format&fit=crop", icon: LayersIcon, level: 99 },
      { name: "Render Kit", desc: "Advanced rendering solutions and real-time visualization systems for professional projects.", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop", icon: Aperture, level: 97 },
      { name: "AI Content Dev", desc: "Generative AI workflows (Gemini, Stable Diffusion) for rapid prototyping and automated texturing.", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=800&auto=format&fit=crop", icon: Sparkles, level: 95 },
      { name: "ComfyUI", desc: "Advanced node-based interface for complex Stable Diffusion workflows and AI generation.", img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=800&auto=format&fit=crop", icon: Workflow, level: 89 },
      { name: "Blender", desc: "Comprehensive open-source suite for 3D modeling, sculpting, and VFX.", img: "https://images.unsplash.com/photo-1615572359976-1ef3952313a4?q=80&w=800&auto=format&fit=crop", icon: Layers, level: 91 },
      { name: "ZBrush", desc: "Digital sculpting powerhouse for high-resolution organic modeling.", img: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?q=80&w=800&auto=format&fit=crop", icon: Pencil, level: 94 },
      { name: "Chaos Vantage", desc: "Real-time ray tracing and cinematic visualization for complex 3D scenes.", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop", icon: Zap, level: 92 }
    ],
    de: [
      { name: "Autodesk Kit", desc: "Professionelle 3D-Modellierung, Animation und fotorealistisches Rendering (3ds Max & Maya).", img: "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=800&auto=format&fit=crop", icon: Box, level: 98 },
      { name: "Substance Kit", desc: "Industriestandard für PBR-Texturierung und digitales 3D-Painting (Painter & Designer).", img: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop", icon: Brush, level: 93 },
      { name: "Adobe Kit", desc: "Essenzielle Suite für Bildbearbeitung, Vektorgrafiken und Postproduktion (PS, AI, AE).", img: "https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=800&auto=format&fit=crop", icon: LayersIcon, level: 99 },
      { name: "Render Kit", desc: "Fortgeschrittene Rendering-Lösungen und Echtzeit-Visualisierungssysteme.", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop", icon: Aperture, level: 97 },
      { name: "KI Content Dev", desc: "Generative KI-Workflows (Gemini, Stable Diffusion) für schnelles Prototyping und Automatisierung.", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=800&auto=format&fit=crop", icon: Sparkles, level: 95 },
      { name: "ComfyUI", desc: "Fortgeschrittene knotенbasierte Schnittstelle für komplexe Stable Diffusion Workflows.", img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=800&auto=format&fit=crop", icon: Workflow, level: 89 },
      { name: "Blender", desc: "Open-Source-Suite für 3D-Modellierung, Sculpting und VFX.", img: "https://images.unsplash.com/photo-1615572359976-1ef3952313a4?q=80&w=800&auto=format&fit=crop", icon: Layers, level: 91 },
      { name: "ZBrush", desc: "Digitales Sculpting für hochauflösende organische Modelle.", img: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?q=80&w=800&auto=format&fit=crop", icon: Pencil, level: 94 },
      { name: "Chaos Vantage", desc: "Echtzeit-Raytracing für komplexe 3D-Szenen.", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop", icon: Zap, level: 92 }
    ]
  };

  const currentTools = toolData[lang] || toolData.en;
  const INITIAL_COUNT = 3;
  const visibleTools = isExpanded ? currentTools : currentTools.slice(0, INITIAL_COUNT);

  return (
    <section id="pipeline" className="py-32 relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 relative z-20 w-full">
        <FadeIn direction="up">
          <div className="text-center mb-20 flex flex-col items-center">
            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.5em] mb-4 block">Production Pipeline</span>
            <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase mb-6 leading-none text-center">{t.title}</h2>
            <p className="text-gray-500 max-w-3xl mx-auto text-xl leading-relaxed font-medium text-center">
              {t.subtitle}
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch transition-all duration-700">
          {visibleTools.map((tool, index) => (
            <ToolCard 
              key={tool.name}
              icon={tool.icon} 
              name={tool.name} 
              description={tool.desc} 
              bgImage={tool.img} 
              delay={index * 50} 
              level={tool.level} 
            />
          ))}
        </div>

        <div className="mt-16 flex justify-center">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="group px-12 py-5 bg-white/5 hover:bg-white text-gray-400 hover:text-black rounded-full text-[11px] font-black uppercase tracking-widest transition-all duration-500 border border-white/10 flex items-center gap-4 shadow-2xl active:scale-95"
          >
            {isExpanded ? (
              <>
                <span>Collapse Tools</span>
                <ChevronUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
              </>
            ) : (
              <>
                <span>Unfold Full Stack</span>
                <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
              </>
            )}
          </button>
        </div>
        
        <FadeIn delay={200}>
            <div className="mt-24 border-t border-white/5 pt-20">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 md:gap-20">
                    <div className="flex flex-col items-center group">
                        <div className="text-5xl md:text-7xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase leading-none">15+</div>
                        <div className="text-gray-600 uppercase tracking-[0.5em] text-[10px] font-black text-center">{t.stat1}</div>
                    </div>
                    
                    <div className="flex flex-col items-center group">
                        <div className="text-5xl md:text-7xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase leading-none">AI</div>
                        <div className="text-gray-600 uppercase tracking-[0.5em] text-[10px] font-black text-center">{t.stat2}</div>
                    </div>
                    
                    <div className="flex flex-col items-center group">
                        <div className="text-5xl md:text-7xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase leading-none">100%</div>
                        <div className="text-gray-600 uppercase tracking-[0.5em] text-[10px] font-black text-center">{t.stat3}</div>
                    </div>
                    
                    <div className="flex flex-col items-center group">
                        <div className="text-5xl md:text-7xl font-black text-white mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 tracking-tighter uppercase leading-none">HQ</div>
                        <div className="text-gray-600 uppercase tracking-[0.5em] text-[10px] font-black text-center">Quality</div>
                    </div>
                </div>
            </div>
        </FadeIn>
      </div>
    </section>
  );
};
