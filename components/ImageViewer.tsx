
import React, { useEffect, useState, useRef } from 'react';
import { X, Download, Share2, ChevronLeft, ChevronRight, Check, PlayCircle } from 'lucide-react';
import { ArtPiece } from '../types';

interface ImageViewerProps {
  art: ArtPiece | null;
  onClose: () => void;
  initialIndex?: number;
}

const VideoSlide: React.FC<{ url: string; isActive: boolean; showControls: boolean }> = ({ url, isActive, showControls }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isActive]);

  return (
    <video
      ref={videoRef}
      src={url}
      className="max-h-full max-w-full rounded-3xl shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10"
      controls={showControls && isActive}
      loop
      playsInline
    />
  );
};

export const ImageViewer: React.FC<ImageViewerProps> = ({ art, onClose, initialIndex = 0 }) => {
  const [internalIndex, setInternalIndex] = useState(initialIndex);
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const isManualMoving = useRef(false);
  const scrollTimeout = useRef<number | null>(null);

  useEffect(() => {
    if (art) {
        setInternalIndex(initialIndex);
        resetZoom();
    }
  }, [art, initialIndex]);

  const images = art?.gallery && art.gallery.length > 0 ? art.gallery : (art?.url ? [{ url: art.url, name: art.title }] : []);
  const currentItem = images[internalIndex];

  const isVideo = (url: string) => {
    return url.startsWith('data:video/') || !!url.match(/\.(mp4|webm|ogg)$/i);
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (scrollRef.current) {
        const container = scrollRef.current;
        const width = container.offsetWidth;
        if (width > 0) {
            isManualMoving.current = true;
            container.scrollTo({
                left: internalIndex * width,
                behavior: 'smooth'
            });

            if (scrollTimeout.current) window.clearTimeout(scrollTimeout.current);
            scrollTimeout.current = window.setTimeout(() => {
                isManualMoving.current = false;
            }, 600);
        }
    }
    resetZoom();
  }, [internalIndex]);

  const handleNext = () => {
    if (internalIndex < images.length - 1) {
      setInternalIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (internalIndex > 0) {
      setInternalIndex(prev => prev - 1);
    }
  };

  const handleScroll = () => {
    if (scrollRef.current && !isManualMoving.current && scale === 1) {
        const container = scrollRef.current;
        const width = container.offsetWidth;
        if (width > 0) {
            const index = Math.round(container.scrollLeft / width);
            if (index !== internalIndex && index >= 0 && index < images.length) {
                setInternalIndex(index);
            }
        }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isVideo(currentItem.url)) return;
    
    e.preventDefault();
    const delta = -e.deltaY;
    const zoomStep = 0.2;
    const newScale = Math.min(Math.max(1, scale + (delta > 0 ? zoomStep : -zoomStep)), 5);
    
    setScale(newScale);
    if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const onMouseUp = () => {
    setIsDragging(false);
  };

  const handleDownload = async () => {
    if (!currentItem || isDownloading) return;
    setIsDownloading(true);
    
    try {
      const response = await fetch(currentItem.url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const extension = isVideo(currentItem.url) ? 'mp4' : 'jpg';
      const filename = `${(currentItem.name || art?.title || 'download').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${extension}`;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      window.open(currentItem.url, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (!art) return;
    const shareData = {
      title: currentItem.name || art.title,
      text: `Check out "${currentItem.name || art.title}" by Yevhen Sorokin`,
      url: window.location.href 
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${currentItem.url}`);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  useEffect(() => {
    if (!art) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && scale === 1) handleNext();
      if (e.key === 'ArrowLeft' && scale === 1) handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [art, internalIndex, scale]); 

  if (!art || !currentItem) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/98 backdrop-blur-3xl animate-in fade-in duration-300">
      
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 w-full px-10 py-8 flex items-start justify-between z-[210]">
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-6">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white uppercase tracking-tighter leading-none">YS_PROD</span>
                    <span className="text-gray-500 font-bold text-lg">[2025]</span>
                </div>
                <div className="h-6 w-[1px] bg-white/10" />
                <div className="flex flex-col">
                    <span className="text-[14px] font-black text-white uppercase tracking-tighter leading-none">ARTGALLERY</span>
                    <span className="text-[8px] text-gray-500 font-black uppercase tracking-[0.2em] leading-none mt-1">PORTFOLIO</span>
                </div>
            </div>
            <div className="text-[11px] font-black text-orange-500 uppercase tracking-[0.2em] mt-1">
                ALBUM: {art.title} • {internalIndex + 1} OF {images.length}
            </div>
        </div>

        <div className="flex items-center gap-3">
            <button onClick={handleShare} className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-orange-500 rounded-2xl text-white transition-all border border-white/10 shadow-xl group">
                {isCopied ? <Check className="w-5 h-5 text-green-400" /> : <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform" />}
            </button>
            <button onClick={handleDownload} className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-orange-500 rounded-2xl text-white transition-all border border-white/10 shadow-xl group">
                <Download className={`w-5 h-5 group-hover:scale-110 transition-transform ${isDownloading ? 'animate-bounce' : ''}`} />
            </button>
            <button onClick={onClose} className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-red-500 rounded-2xl text-white transition-all border border-white/20 shadow-xl group ml-4">
                <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
            </button>
        </div>
      </div>

      <div 
        className="relative w-full h-full flex flex-col items-center justify-center pt-20 pb-32 overflow-hidden"
        onWheel={handleWheel}
      >
        <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 px-8 flex justify-between z-50 pointer-events-none transition-opacity duration-300 ${scale > 1 ? 'opacity-0' : 'opacity-100'}`}>
          <button 
              onClick={handlePrev}
              disabled={internalIndex === 0}
              className={`w-20 h-20 flex items-center justify-center bg-black/40 text-white rounded-full transition-all border border-white/5 shadow-2xl backdrop-blur-xl pointer-events-auto ${internalIndex === 0 ? 'opacity-0 cursor-default' : 'hover:bg-orange-500 opacity-100 hover:scale-110'}`}
          >
              <ChevronLeft className="w-10 h-10" />
          </button>
          
          <button 
              onClick={handleNext}
              disabled={internalIndex === images.length - 1}
              className={`w-20 h-20 flex items-center justify-center bg-black/40 text-white rounded-full transition-all border border-white/5 shadow-2xl backdrop-blur-xl pointer-events-auto ${internalIndex === images.length - 1 ? 'opacity-0 cursor-default' : 'hover:bg-orange-500 opacity-100 hover:scale-110'}`}
          >
              <ChevronRight className="w-10 h-10" />
          </button>
        </div>

        <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className={`w-full h-full flex no-scrollbar cursor-grab active:cursor-grabbing ${scale === 1 ? 'overflow-x-auto snap-x snap-mandatory scroll-smooth' : 'overflow-hidden'}`}
        >
            {images.map((img, idx) => (
                <div 
                  key={idx} 
                  className="min-w-full h-full flex items-center justify-center snap-center p-6 md:p-12 lg:p-20 relative"
                  onMouseDown={idx === internalIndex ? onMouseDown : undefined}
                  onMouseMove={idx === internalIndex ? onMouseMove : undefined}
                  onMouseUp={idx === internalIndex ? onMouseUp : undefined}
                  onMouseLeave={idx === internalIndex ? onMouseUp : undefined}
                >
                    <div 
                      className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out select-none"
                      style={idx === internalIndex ? {
                        transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
                        cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                      } : {}}
                    >
                        {isVideo(img.url) ? (
                            <VideoSlide 
                                url={img.url}
                                isActive={idx === internalIndex}
                                showControls={scale === 1}
                            />
                        ) : (
                            <img 
                                src={img.url} 
                                alt={img.name || art.title} 
                                className="max-h-full max-w-full object-contain rounded-3xl shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10 select-none pointer-events-none"
                                draggable={false}
                            />
                        )}

                        {idx === internalIndex && img.description && scale === 1 && (
                          <div className="absolute top-0 left-0 w-full p-8 bg-gradient-to-b from-black/80 to-transparent rounded-t-3xl pointer-events-none z-10 flex items-center justify-center">
                             <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.4em] leading-relaxed italic text-center max-w-2xl">
                               {img.description}
                             </p>
                          </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </div>

      <div className={`absolute bottom-0 left-0 w-full p-8 flex items-center justify-center gap-4 bg-gradient-to-t from-black/80 to-transparent transition-transform duration-300 ${scale > 1 ? 'translate-y-full' : 'translate-y-0'}`}>
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-4 px-10">
            {images.map((img, idx) => (
                <button 
                    key={idx}
                    onClick={() => setInternalIndex(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                        idx === internalIndex 
                        ? 'border-orange-500 scale-110 shadow-lg shadow-orange-500/20' 
                        : 'border-white/10 opacity-40 hover:opacity-100 hover:border-white/30'
                    }`}
                >
                    {isVideo(img.url) ? (
                        <video src={img.url} className="w-full h-full object-cover" muted />
                    ) : (
                        <img src={img.url} className="w-full h-full object-cover" alt="" />
                    )}
                    {isVideo(img.url) && <PlayCircle className="absolute inset-0 m-auto w-5 h-5 text-white drop-shadow-lg" />}
                </button>
            ))}
        </div>
      </div>
      
      {!isVideo(currentItem.url) && scale === 1 && (
        <div className="absolute bottom-40 left-1/2 -translate-x-1/2 flex items-center justify-center z-[220]">
            <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.5em]">Scroll to Inspect Details</span>
        </div>
      )}
    </div>
  );
};
