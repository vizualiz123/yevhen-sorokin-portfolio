
import React, { useState, useRef, useMemo } from 'react';
import { ArtPiece, GalleryItem } from '../types';
import { X, Heart, Share2, Layers, Check, ChevronDown, ChevronUp, PlayCircle, Pencil, Info, Calendar, Type, Star, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { translations, Language } from '../translations';
import { FadeIn } from './FadeIn';
import { generateStoryFromAsset, generateTagsFromAsset } from '../services/geminiService';

interface ProjectViewProps {
  project: ArtPiece | null;
  isOpen: boolean;
  onClose: () => void;
  onImageSelect: (imageUrl: string, index: number) => void;
  onLike: (id: string) => void;
  onUpdateItem?: (idx: number, updates: Partial<GalleryItem>) => void;
  onToggleStar?: (e: React.MouseEvent) => void;
  onUpdateProject?: (id: string, updates: Partial<ArtPiece>) => void;
  lang: Language;
  isLiked?: boolean;
  isAdmin?: boolean;
  onEdit?: (project: ArtPiece) => void;
}

const GalleryVideo: React.FC<{ url: string, className?: string }> = ({ url, className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const handleMouseEnter = () => videoRef.current?.play().catch(() => {});
  const handleMouseLeave = () => { if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; } };
  return <video ref={videoRef} src={url} className={className} muted loop playsInline onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} />;
};

export const ProjectView: React.FC<ProjectViewProps> = ({ project, isOpen, onClose, onImageSelect, onLike, onUpdateItem, onToggleStar, onUpdateProject, lang, isLiked = false, isAdmin = false, onEdit }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isGalleryExpanded, setIsGalleryExpanded] = useState(false);
  const [expandedInfoItems, setExpandedInfoItems] = useState<Set<number>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  
  const t = translations[lang].gallery;
  const INITIAL_VISIBLE_COUNT = 4;

  const galleryItems = useMemo(() => {
    if (!project) return [];
    return Array.isArray(project.gallery) && project.gallery.length > 0 
      ? project.gallery 
      : [{ url: project.url, name: project.title, year: '', description: '' }];
  }, [project]);

  if (!isOpen || !project) return null;
  
  const visibleItems = isGalleryExpanded ? galleryItems : galleryItems.slice(0, INITIAL_VISIBLE_COUNT);
  const hasMoreItems = galleryItems.length > INITIAL_VISIBLE_COUNT;
  const isVideo = (url: string) => url.startsWith('data:video/') || !!url.match(/\.(mp4|webm|ogg)$/i);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: project.title, url: shareUrl }); }
      catch (e) { copyToClipboard(shareUrl); }
    } else { copyToClipboard(shareUrl); }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const toggleInfo = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setExpandedInfoItems(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const ensureApiKey = async () => {
    const aiStudio = (window as any).aistudio;
    if (aiStudio && typeof aiStudio.hasSelectedApiKey === 'function') {
      const hasKey = await aiStudio.hasSelectedApiKey();
      if (!hasKey) {
        await aiStudio.openSelectKey();
      }
    }
    return true;
  };

  const handleFullProjectSync = async () => {
    if (isGenerating || !project.url.startsWith('data:')) return;
    setIsGenerating(true);
    
    try {
      await ensureApiKey();
      
      const updates: Partial<ArtPiece> = {};
      
      const isGeneric = !project.title || project.title === 'New Project' || project.id.startsWith('seed-');
      if (isGeneric) {
        updates.title = await generateStoryFromAsset(project.url, 'title');
      }

      updates.description = await generateStoryFromAsset(project.url, 'narrative');

      const assetForTags = [project.url, ...galleryItems.map(i => i.url)].filter(u => u.startsWith('data:') && !isVideo(u)).slice(0, 3);
      updates.tags = await generateTagsFromAsset(assetForTags, updates.description || project.description);

      const updatedGallery = [...galleryItems];
      for (let i = 0; i < updatedGallery.length; i++) {
        const item = updatedGallery[i];
        if (item.url.startsWith('data:') && !isVideo(item.url)) {
          if (!item.name || item.name === 'Component' || item.name === project.title) {
            item.name = await generateStoryFromAsset(item.url, 'title');
          }
          if (!item.description || item.description.length < 10) {
            item.description = await generateStoryFromAsset(item.url, 'factual');
          }
        }
      }
      updates.gallery = updatedGallery;

      if (onUpdateProject) {
        onUpdateProject(project.id, updates);
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        alert("API Key error. Please re-select your key.");
        const aiStudio = (window as any).aistudio;
        if (aiStudio && typeof aiStudio.openSelectKey === 'function') {
           await aiStudio.openSelectKey();
        }
      } else {
        alert("AI Sync failed: " + (err.message || "Unknown error"));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#070707] overflow-y-auto animate-in fade-in duration-500 no-scrollbar">
      <div className="pt-20 md:pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-10 min-h-screen flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-16 flex-1">
            <div className="lg:col-span-5 space-y-12">
                <FadeIn direction="right">
                    <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl border border-white/5 bg-black/40 group">
                         {isVideo(project.url) ? <video src={project.url} className="w-full h-full object-cover" muted autoPlay loop playsInline /> 
                         : <img src={project.url} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3s]" />}
                         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
                            <button onClick={() => onLike(project.id)} className={`w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-3xl border transition-all ${isLiked ? 'bg-rose-500 border-rose-400 text-white shadow-lg' : 'bg-black/40 border-white/10 text-white/60 hover:text-rose-400'}`}><Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} /></button>
                            <button onClick={handleShare} className={`w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-3xl border transition-all ${isCopied ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-black/40 border-white/10 text-white/60 hover:text-emerald-400'}`}>{isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}</button>
                            {isAdmin && <button onClick={(e) => onToggleStar?.(e)} className={`w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-3xl border transition-all ${project.isStarred ? 'bg-orange-500 border-orange-400 text-white' : 'bg-black/40 border-white/10 text-white/60 hover:text-orange-400'}`}><Star className={`w-4 h-4 ${project.isStarred ? 'fill-white' : ''}`} /></button>}
                         </div>
                    </div>
                    <div className="mt-8 space-y-4 max-w-full">
                        <h1 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter leading-tight break-words">
                          {project.title}
                        </h1>
                        <p className="text-gray-400 leading-relaxed text-sm">{project.description}</p>
                        <div className="flex flex-wrap gap-2 pt-4">
                            {(project.tags || []).map(tag => (
                                <span key={tag} className="px-4 py-1.5 rounded-xl bg-white/5 text-[10px] font-black uppercase text-gray-500 border border-white/5 tracking-widest">#{tag}</span>
                            ))}
                        </div>
                    </div>
                </FadeIn>
            </div>

            <div className="lg:col-span-7">
                <FadeIn direction="up">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-xs font-black text-gray-600 uppercase tracking-[0.5em] flex items-center gap-4"><Layers className="w-4 h-4" /> Components</h2>
                        <div className="flex gap-3">
                          {isAdmin && project.url.startsWith('data:') && (
                            <button 
                              onClick={handleFullProjectSync} 
                              disabled={isGenerating} 
                              className={`w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 ${isGenerating ? 'text-orange-500' : 'text-gray-400 hover:bg-orange-500 hover:text-white'}`}
                              title="Deep AI Magic Sync (Fill Everything)"
                            >
                              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                            </button>
                          )}
                          {isAdmin && <button onClick={() => onEdit?.(project)} className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:bg-orange-500 hover:text-white transition-all flex items-center justify-center" title="Edit Project"><Pencil className="w-5 h-5" /></button>}
                          <button onClick={onClose} className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center" title="Close"><X className="w-6 h-6" /></button>
                        </div>
                    </div>
                    
                    <div className="columns-1 sm:columns-2 gap-4 space-y-4">
                        {visibleItems.map((item, idx) => {
                            const isExpanded = expandedInfoItems.has(idx);

                            return (
                                <div key={idx} className="break-inside-avoid flex flex-col mb-4">
                                  <div className="flex flex-col gap-4">
                                    <div 
                                      onClick={() => onImageSelect(item.url, idx)} 
                                      className="group relative overflow-hidden rounded-[2.5rem] bg-black/40 cursor-pointer border border-white/5 aspect-[3/4]"
                                    >
                                        {isVideo(item.url) ? <GalleryVideo url={item.url} className="w-full h-full object-cover" /> : <img src={item.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" />}
                                        
                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                                           <div className="absolute top-6 right-6">
                                              <button 
                                                onClick={(e) => toggleInfo(e, idx)} 
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-xl border transition-all ${isExpanded ? 'bg-orange-500 border-orange-400 text-white' : 'bg-black/40 border-white/10 text-white hover:bg-white/20'}`}
                                              >
                                                <Info className="w-5 h-5" />
                                              </button>
                                           </div>
                                           <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black to-transparent">
                                              <p className="text-lg font-black text-white uppercase tracking-tighter">{item.name || 'Component'}</p>
                                           </div>
                                        </div>
                                    </div>
                                    
                                    {isExpanded && (
                                      <div className="px-5 py-4 bg-white/5 rounded-[1.8rem] border border-white/5 animate-in slide-in-from-top-2 duration-300">
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="text-[9px] font-black text-white uppercase tracking-widest">{item.name || 'Component'}</span>
                                          {item.year && <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest">{item.year}</span>}
                                        </div>
                                        <p className="text-[10px] text-gray-400 leading-relaxed font-medium italic">
                                          {item.description || 'No additional narrative available for this component.'}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                            );
                        })}
                    </div>
                    {hasMoreItems && (
                      <button onClick={() => setIsGalleryExpanded(!isGalleryExpanded)} className="w-full mt-8 py-6 bg-white/5 border border-white/10 rounded-[2rem] text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-white/10 transition-all">
                        {isGalleryExpanded ? <>Collapse Archive <ChevronUp className="w-4 h-4" /></> : <>Expand ({galleryItems.length - INITIAL_VISIBLE_COUNT} more) <ChevronDown className="w-4 h-4" /></>}
                      </button>
                    )}
                </FadeIn>
            </div>
        </div>
      </div>
    </div>
  );
};
