
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ArtCard } from './components/ArtCard';
import { ImageViewer } from './components/ImageViewer';
import { ProjectView } from './components/ProjectView';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Pipeline } from './components/Pipeline';
import { Contact } from './components/Contact';
import { FadeIn } from './components/FadeIn';
import { Background } from './components/Background';
import { LoginModal, AddWorkModal, DeleteConfirmModal } from './components/AdminModals';
import { Preloader } from './components/Preloader';
import { ArtPiece, GalleryItem } from './types';
import { storage } from './services/storage';
import { Search, ChevronDown, ChevronUp, Plus, FlaskConical } from 'lucide-react';
import { translations, Language } from './translations';

const generateId = () => Math.random().toString(36).substr(2, 9);

function App() {
  const [loading, setLoading] = useState(true);
  const [gallery, setGallery] = useState<ArtPiece[]>([]);
  const [selectedProject, setSelectedProject] = useState<ArtPiece | null>(null);
  const [editingProject, setEditingProject] = useState<ArtPiece | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<ArtPiece | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{url: string, index: number} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang') as Language;
    return (saved === 'en' || saved === 'de') ? saved : 'en';
  });
  const [isMainGalleryExpanded, setIsMainGalleryExpanded] = useState(false);
  const [showSeeds, setShowSeeds] = useState(false);
  const [likedProjects, setLikedProjects] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('liked_projects');
    return new Set(saved ? JSON.parse(saved) : []);
  });
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAddWorkOpen, setIsAddWorkOpen] = useState(false);

  const t = translations[lang].gallery;
  const INITIAL_GALLERY_COUNT = 6;

  useEffect(() => {
    localStorage.setItem('app_lang', lang);
  }, [lang]);

  const getDiscoveredGallery = useCallback(() => {
    const folderManifest = [
      { name: 'Cyber Neon', desc: 'Futuristic city visualization with volumetric lighting.', tags: ['3D', 'NEON', 'VIBE'] },
      { name: 'Organic Forms', desc: 'Procedural landscape generation using advanced shaders.', tags: ['PROCEDURAL', 'NATURE'] },
      { name: 'Tech Showcase', desc: 'Industrial design and product rendering setup.', tags: ['HARD_SURFACE', 'TECH'] },
      { name: 'Urban Decay', desc: 'Photorealistic environment study of abandoned spaces.', tags: ['REALISM', 'ENVIRONMENT'] },
      { name: 'Events Identity', desc: 'Graphic design and motion for global conferences.', tags: ['GRAPHIC', 'BRANDING'] },
      { name: 'Abstract Flow', desc: 'Simulation-based abstract art and physics.', tags: ['FX', 'SIMULATION'] }
    ];

    return folderManifest.map(folder => ({
      id: `seed-${folder.name.toLowerCase().replace(/\s/g, '-')}-${generateId()}`,
      title: folder.name,
      description: folder.desc,
      author: 'Yevhen Sorokin',
      tags: folder.tags,
      likes: Math.floor(Math.random() * 50),
      isStarred: false,
      url: 'img/back.jpg',
      gallery: [
        { url: 'img/back.jpg', name: 'Master View', year: '2025', description: 'Initial render' }
      ]
    }));
  }, []);

  useEffect(() => {
    const initApp = async () => {
      try {
        const savedGallery = await storage.loadGallery();
        const isFirstRun = await storage.isFirstRun();
        
        if (isFirstRun && savedGallery.length === 0) {
          const seeds = getDiscoveredGallery();
          setGallery(seeds);
          await storage.saveGallery(seeds);
          await storage.setInitialized();
        } else {
          setGallery(savedGallery);
        }
      } catch (e) {
        console.error("Initialization failure:", e);
      } finally {
        setTimeout(() => setLoading(false), 1200);
      }
    };
    initApp();
  }, [getDiscoveredGallery]);

  const syncAndSetGallery = async (newGallery: ArtPiece[]) => {
    setGallery(newGallery);
    await storage.saveGallery(newGallery);
  };

  const handleManualAdd = useCallback(async (data: Omit<ArtPiece, 'id' | 'likes'>) => {
    const newPiece: ArtPiece = { ...data, id: generateId(), likes: 0, isStarred: false };
    const newGallery = [newPiece, ...gallery];
    await syncAndSetGallery(newGallery);
  }, [gallery]);

  const handleUpdate = useCallback(async (id: string, updatedData: Partial<ArtPiece>) => {
    const newGallery = gallery.map(item => item.id === id ? { ...item, ...updatedData } : item);
    await syncAndSetGallery(newGallery);
    if (selectedProject?.id === id) {
      setSelectedProject(prev => prev ? { ...prev, ...updatedData } : null);
    }
  }, [gallery, selectedProject]);

  const handleUpdateGalleryItem = useCallback(async (itemIdx: number, updates: Partial<GalleryItem>) => {
    if (!selectedProject) return;
    const newGallery = gallery.map(p => {
      if (p.id === selectedProject.id) {
        const newGalleryItems = [...(p.gallery || [])];
        newGalleryItems[itemIdx] = { ...newGalleryItems[itemIdx], ...updates };
        const updatedProject = { ...p, gallery: newGalleryItems };
        setSelectedProject(updatedProject);
        return updatedProject;
      }
      return p;
    });
    await syncAndSetGallery(newGallery);
  }, [gallery, selectedProject]);

  const handleToggleStar = useCallback(async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newGallery = gallery.map(item => item.id === id ? { ...item, isStarred: !item.isStarred } : item);
    await syncAndSetGallery(newGallery);
  }, [gallery]);

  const confirmDelete = useCallback(async () => {
    if (!projectToDelete) return;
    const newGallery = gallery.filter(item => item.id !== projectToDelete.id);
    await syncAndSetGallery(newGallery);
    setProjectToDelete(null);
  }, [gallery, projectToDelete]);

  const handleEdit = useCallback((project: ArtPiece) => {
    setEditingProject(project);
    setIsAddWorkOpen(true);
  }, []);

  const handleLike = useCallback(async (id: string) => {
    const isLiked = likedProjects.has(id);
    const newLikedSet = new Set(likedProjects);
    if (isLiked) newLikedSet.delete(id);
    else newLikedSet.add(id);
    setLikedProjects(newLikedSet);
    localStorage.setItem('liked_projects', JSON.stringify([...newLikedSet]));
    
    const newGallery = gallery.map(item => item.id === id ? { ...item, likes: item.likes + (isLiked ? -1 : 1) } : item);
    setGallery(newGallery);
    if (selectedProject?.id === id) {
      setSelectedProject(prev => prev ? { ...prev, likes: prev.likes + (isLiked ? -1 : 1) } : null);
    }
  }, [likedProjects, gallery, selectedProject]);

  const handleLogin = (password: string) => { 
    if (password === "1") { 
      setIsAdmin(true); 
      return true; 
    } 
    return false; 
  };

  const filteredGallery = useMemo(() => {
    let base = Array.isArray(gallery) ? gallery : [];
    if (!showSeeds) {
      base = base.filter(item => !item.id.startsWith('seed-'));
    }
    if (!searchQuery) return base;
    const lowerQ = searchQuery.toLowerCase();
    return base.filter(item => 
      item.title.toLowerCase().includes(lowerQ) || 
      item.description.toLowerCase().includes(lowerQ) || 
      (item.tags || []).some(tag => tag.toLowerCase().includes(lowerQ))
    );
  }, [gallery, searchQuery, showSeeds]);

  const visibleGalleryItems = useMemo(() => {
    if (!Array.isArray(filteredGallery)) return [];
    if (isMainGalleryExpanded || searchQuery) return filteredGallery;
    const count = isAdmin && !searchQuery ? INITIAL_GALLERY_COUNT - 1 : INITIAL_GALLERY_COUNT;
    return filteredGallery.slice(0, Math.max(0, count));
  }, [filteredGallery, isMainGalleryExpanded, searchQuery, isAdmin]);

  const hasHiddenProjects = filteredGallery.length > (isAdmin && !searchQuery ? INITIAL_GALLERY_COUNT - 1 : INITIAL_GALLERY_COUNT);
  const existingTitles = useMemo(() => gallery.map(p => p.title), [gallery]);

  if (loading) return <Preloader />;

  return (
    <div className="min-h-screen text-white selection:bg-orange-500/30 bg-[#050505] relative">
      {/* Global Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Background />
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      </div>

      <Header 
        onOpenGenerator={() => { setEditingProject(null); setIsAddWorkOpen(true); }} 
        isAdmin={isAdmin}
        onLogout={() => setIsAdmin(false)}
        onLoginClick={() => setIsLoginOpen(true)}
        lang={lang}
        setLang={setLang}
        onNavigate={() => setSelectedProject(null)}
      />
      
      <main className="relative z-10">
        <Hero lang={lang} />
        
        <div className="relative z-20">
          <section id="gallery" className="pt-24 pb-32 max-w-7xl mx-auto px-6 sm:px-10 scroll-mt-20">
            <FadeIn direction="up">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-10">
                <div className="max-w-2xl">
                  <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.5em] mb-4 block">Portfolio</span>
                  <h2 className="text-5xl md:text-7xl font-black tracking-tight text-white uppercase mb-6 leading-none">
                    {isAdmin ? t.adminTitle : t.title}
                  </h2>
                  <p className="text-gray-500 text-lg md:text-xl font-medium leading-relaxed">
                    {isAdmin ? t.adminSubtitle : t.subtitle}
                  </p>
                </div>
                
                <div className="flex items-center gap-4 w-full lg:w-auto">
                  {isAdmin && (
                    <button 
                      onClick={() => { setShowSeeds(!showSeeds); setIsMainGalleryExpanded(false); }} 
                      className={`w-16 h-16 rounded-[1.8rem] flex items-center justify-center border transition-all transform active:scale-95 ${showSeeds ? 'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 border-white/10 text-gray-700 hover:text-gray-400'}`}
                    >
                      <FlaskConical className={`w-6 h-6 ${showSeeds ? 'animate-pulse' : ''}`} />
                    </button>
                  )}
                  <div className="relative flex-1 lg:w-96 group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 group-focus-within:text-orange-500 transition-colors z-10" />
                    <input 
                      type="text" 
                      placeholder={t.search} 
                      className="block w-full pl-16 pr-6 py-5 border border-white/10 rounded-[2.2rem] bg-black/40 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all backdrop-blur-xl" 
                      onChange={(e) => setSearchQuery(e.target.value)} 
                    />
                  </div>
                </div>
              </div>
            </FadeIn>

            <div className="relative">
              <div className="columns-1 md:columns-2 lg:columns-3 gap-8 relative z-0">
                {isAdmin && !searchQuery && (
                  <FadeIn delay={0}>
                    <div 
                      onClick={() => { setEditingProject(null); setIsAddWorkOpen(true); }} 
                      className="group relative flex flex-col rounded-[2.5rem] bg-black/40 border-2 border-dashed border-white/5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-500/5 transition-all duration-700 shadow-2xl overflow-hidden mb-8 break-inside-avoid aspect-[4/5] items-center justify-center text-center p-10"
                    >
                      <div className="p-8 bg-white/5 rounded-full mb-6 group-hover:scale-110 group-hover:bg-orange-500 transition-all duration-500">
                        <Plus className="w-10 h-10 text-white/20 group-hover:text-white" />
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white/20 group-hover:text-orange-500 transition-colors">
                        {t.addWork}
                      </span>
                    </div>
                  </FadeIn>
                )}
                {visibleGalleryItems.map((art, index) => (
                  <FadeIn key={art.id} delay={index * 50}>
                    <ArtCard 
                      art={{...art, isGenerated: false, prompt: art.description}} 
                      onClick={() => setSelectedProject(art)} 
                      isAdmin={isAdmin} 
                      onDelete={(item) => setProjectToDelete(item)} 
                      onEdit={() => handleEdit(art)} 
                      onLike={() => handleLike(art.id)} 
                      onToggleStar={(e) => handleToggleStar(e, art.id)} 
                      isLiked={likedProjects.has(art.id)} 
                    />
                  </FadeIn>
                ))}
              </div>

              {hasHiddenProjects && !isMainGalleryExpanded && !searchQuery && (
                <div className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent pointer-events-none z-10 flex items-end justify-center pb-12">
                  <button 
                    onClick={() => setIsMainGalleryExpanded(true)} 
                    className="pointer-events-auto group px-12 py-5 bg-white text-black rounded-full text-sm font-black uppercase tracking-widest hover:bg-orange-500 hover:text-white transition-all shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-3 active:scale-95"
                  >
                    <span>{t.showMore}</span>
                    <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>

            {isMainGalleryExpanded && !searchQuery && hasHiddenProjects && (
              <div className="flex justify-center mt-16">
                <button 
                  onClick={() => { setIsMainGalleryExpanded(false); document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' }); }} 
                  className="group px-10 py-5 bg-white/5 border border-white/10 text-gray-500 hover:text-white hover:border-white/20 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 active:scale-95"
                >
                  <span>{t.showLess}</span>
                  <ChevronUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
                </button>
              </div>
            )}
          </section>

          <Pipeline lang={lang} />
          <About lang={lang} />
          <Contact lang={lang} isAdmin={isAdmin} />
        </div>

        <footer className="w-full bg-black/80 backdrop-blur-xl border-t border-white/5 px-10 py-12 relative z-30">
          <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl font-black text-xs text-orange-500">YS</div>
              <div className="flex flex-col">
                <span className="text-white font-black uppercase tracking-widest text-xs">Yevhen Sorokin</span>
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-[0.2em]">Creative Generalist</span>
              </div>
            </div>
            
            <p className="text-gray-600 text-[10px] font-bold tracking-[0.4em] uppercase text-center md:text-left">
              &copy; {new Date().getFullYear()} {translations[lang].footer.rights}
            </p>
            
            <button 
              onClick={() => isAdmin ? setIsAdmin(false) : setIsLoginOpen(true)} 
              className={`px-8 py-3 rounded-2xl transition-all text-[10px] font-black uppercase tracking-[0.2em] border ${isAdmin ? 'text-orange-500 bg-orange-500/10 border-orange-500/20 hover:bg-orange-500 hover:text-white' : 'text-gray-700 border-white/5 hover:border-white/20 hover:text-white'}`}
            >
              {isAdmin ? 'Logout Admin' : 'Admin Login'}
            </button>
          </div>
        </footer>
      </main>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onLogin={handleLogin} />
      <AddWorkModal 
        isOpen={isAddWorkOpen} 
        onClose={() => { setIsAddWorkOpen(false); setEditingProject(null); }} 
        onAdd={handleManualAdd} 
        onUpdate={handleUpdate} 
        initialData={editingProject} 
        existingTitles={existingTitles} 
      />
      <DeleteConfirmModal 
        isOpen={!!projectToDelete} 
        onClose={() => setProjectToDelete(null)} 
        onConfirm={confirmDelete} 
        projectTitle={projectToDelete?.title || ''} 
      />
      
      {selectedProject && (
        <ProjectView 
          project={selectedProject} 
          isOpen={!!selectedProject} 
          onClose={() => setSelectedProject(null)} 
          onImageSelect={(url, index) => setLightboxImage({ url, index })} 
          onLike={handleLike} 
          onUpdateItem={handleUpdateGalleryItem} 
          onToggleStar={(e) => handleToggleStar(e, selectedProject.id)} 
          onUpdateProject={handleUpdate} 
          lang={lang} 
          isLiked={likedProjects.has(selectedProject.id)} 
          isAdmin={isAdmin} 
          onEdit={handleEdit} 
        />
      )}
      
      {selectedProject && lightboxImage && (
        <ImageViewer 
          art={selectedProject} 
          initialIndex={lightboxImage.index} 
          onClose={() => setLightboxImage(null)} 
        />
      )}
    </div>
  );
}

export default App;
