
import React, { useState, useEffect } from 'react';
import { ArtPiece } from '../types';
import { Heart, Trash2, Layers, PlayCircle, Pencil, Share2, Check, Star } from 'lucide-react';

interface ArtCardProps {
  art: ArtPiece & { prompt: string, isGenerated: boolean };
  onClick: (art: any) => void;
  isAdmin?: boolean;
  onDelete?: (art: ArtPiece) => void;
  onEdit?: () => void;
  onLike?: (e: React.MouseEvent) => void;
  onToggleStar?: (e: React.MouseEvent) => void;
  isLiked?: boolean;
}

export const ArtCard: React.FC<ArtCardProps> = ({ art, onClick, isAdmin, onDelete, onEdit, onLike, onToggleStar, isLiked = false }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const count = art.gallery ? art.gallery.length : 0;
  const isVideo = (url: string) => {
    return url.startsWith('data:video/') || !!url.match(/\.(mp4|webm|ogg)$/i);
  };

  useEffect(() => {
    if (art.url.startsWith('data:')) {
      setIsLoaded(true);
    }
  }, [art.url]);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = window.location.href + '?project=' + art.id;
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div 
      className={`group relative flex flex-col rounded-[2.5rem] bg-[#0a0a0a] cursor-pointer shadow-2xl transition-all duration-500 border mb-8 break-inside-avoid ${
        art.isStarred ? 'border-orange-500/30 shadow-orange-500/5' : 'border-white/5 hover:border-white/10'
      } overflow-hidden`}
      onClick={() => onClick(art)}
    >
      {/* Cover Asset Area */}
      <div className="relative aspect-[4/3] overflow-hidden flex-shrink-0">
        <div className={`absolute inset-0 bg-gray-900 transition-colors duration-500 ${!isLoaded ? 'animate-pulse' : ''}`}>
          {isVideo(art.url) ? (
              <video
                  src={art.url}
                  className={`w-full h-full object-cover transition-opacity duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                  muted
                  autoPlay
                  loop
                  playsInline
                  onLoadedData={() => setIsLoaded(true)}
              />
          ) : (
              <img
                src={art.url}
                alt={art.title}
                className={`w-full h-full object-cover transition-all duration-700 ${isLoaded ? 'opacity-100 scale-100 group-hover:scale-105' : 'opacity-0 scale-95'}`}
                onLoad={() => setIsLoaded(true)}
              />
          )}
        </div>

        {/* Top UI row */}
        <div className="absolute top-5 inset-x-5 z-20 flex justify-between items-start pointer-events-none">
          <div className="flex gap-2 pointer-events-auto">
            <div className="bg-black/40 backdrop-blur-xl px-3 py-1 rounded-full text-white border border-white/10 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest">
                {isVideo(art.url) ? <PlayCircle className="w-3 h-3" /> : <Layers className="w-3 h-3" />}
                <span>{count}</span>
            </div>
            {art.isStarred && (
              <div className="bg-orange-500 px-3 py-1 rounded-full text-white flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20">
                <Star className="w-3 h-3 fill-white" />
                <span className="hidden sm:inline">Featured</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 pointer-events-auto">
              {isAdmin && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onToggleStar?.(e); }}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl backdrop-blur-xl border transition-all ${
                    art.isStarred 
                    ? 'bg-orange-500 border-orange-400 text-white shadow-lg' 
                    : 'bg-black/40 border-white/10 text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                  title="Featured Toggle"
                >
                  <Star className={`w-4 h-4 ${art.isStarred ? 'fill-white' : ''}`} />
                </button>
              )}
              <button 
                  onClick={(e) => { e.stopPropagation(); onLike?.(e); }}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl backdrop-blur-xl border transition-all ${
                    isLiked 
                    ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20' 
                    : 'bg-black/40 border-white/10 text-white/70 hover:text-white hover:bg-rose-500 hover:border-rose-400'
                  }`}
              >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
              </button>
              <button 
                  onClick={handleShare}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl backdrop-blur-xl border transition-all ${
                    isCopied 
                    ? 'bg-green-500 border-green-400 text-white shadow-lg shadow-green-500/20' 
                    : 'bg-black/40 border-white/10 text-white/70 hover:text-white hover:bg-orange-500 hover:border-orange-400'
                  }`}
              >
                  {isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              </button>
          </div>
        </div>

        {/* Admin Quick Actions */}
        {isAdmin && (
          <div className="absolute bottom-5 left-5 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <button
                onClick={(e) => { e.stopPropagation(); onEdit?.(); }}
                className="p-2.5 bg-white/10 backdrop-blur-xl text-white rounded-xl hover:bg-orange-500 transition-all border border-white/10 shadow-2xl"
            >
                <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); onDelete?.(art); }}
                className="p-2.5 bg-white/10 backdrop-blur-xl text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-white/10 shadow-2xl"
            >
                <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Info Row */}
      <div className="flex flex-col flex-1 px-8 py-7">
          <div className="flex items-start justify-between mb-2 gap-4">
              <h3 className={`text-lg md:text-xl font-black tracking-tighter uppercase leading-tight transition-colors break-words flex-1 ${
                art.isStarred ? 'text-orange-500' : 'text-white group-hover:text-orange-500'
              }`}>
                  {art.title}
              </h3>
              <div className="flex items-center gap-1.5 opacity-60 mt-1 shrink-0">
                 <Heart className="w-3 h-3 text-rose-500" />
                 <span className="text-[10px] font-black text-white">{art.likes}</span>
              </div>
          </div>
          <p className="text-gray-500 text-[10px] font-medium leading-relaxed group-hover:opacity-100 transition-opacity">
              {art.description}
          </p>
      </div>
    </div>
  );
};
