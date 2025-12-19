
import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, Plus, Trash2, Image as ImageIcon, Type, Tag, FileText, Upload, Pencil, AlertCircle, Sparkles, Loader2, Calendar, Save, Layers } from 'lucide-react';
import { ArtPiece, GalleryItem } from '../types';
import { generateTagsFromAsset, generateStoryFromAsset } from '../services/geminiService';

export const LoginModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLogin: (password: string) => boolean;
}> = ({ isOpen, onClose, onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  if (!isOpen) return null;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(password)) {
      onClose();
      setPassword('');
      setError(false);
    } else { setError(true); }
  };
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1a1a1a] border border-white/10 p-8 rounded-[2rem] w-full max-w-sm relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-white"><X className="w-5 h-5" /></button>
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500"><Lock className="w-8 h-8" /></div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Admin Access</h2>
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <input autoFocus type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter Password" className={`w-full bg-white/5 border ${error ? 'border-red-500' : 'border-white/10'} rounded-xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all`} />
            <button type="submit" className="w-full py-4 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-orange-500 hover:text-white transition-all">Authorize</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const DeleteConfirmModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  projectTitle: string;
}> = ({ isOpen, onClose, onConfirm, projectTitle }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-[#1a1a1a] border border-red-500/20 p-10 rounded-[2.5rem] w-full max-w-md text-center">
        <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center text-red-500 mx-auto mb-6"><Trash2 className="w-10 h-10" /></div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Delete Project?</h2>
        <p className="text-gray-500 mb-10 text-sm">Are you sure you want to delete <span className="text-white font-bold">"{projectTitle}"</span>? This action cannot be undone.</p>
        <div className="flex gap-4">
          <button onClick={onClose} className="flex-1 py-5 bg-white/5 text-gray-500 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-white/10">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-5 bg-red-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-red-500 shadow-xl shadow-red-500/20">Delete</button>
        </div>
      </div>
    </div>
  );
};

export const SaveExitModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onDiscard: () => void;
}> = ({ isOpen, onClose, onConfirm, onDiscard }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-[#0a0a0a] border border-orange-500/20 p-10 rounded-[2.5rem] w-full max-w-md text-center">
        <div className="w-20 h-20 bg-orange-500/10 rounded-3xl flex items-center justify-center text-orange-500 mx-auto mb-6"><Save className="w-10 h-10" /></div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Unsaved Changes</h2>
        <p className="text-gray-500 mb-10 text-sm">You have pending changes in your gallery. Sync them now?</p>
        <div className="flex flex-col gap-3">
          <button onClick={onConfirm} className="w-full py-5 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-orange-500 hover:text-white">Save & Logout</button>
          <button onClick={onDiscard} className="w-full py-5 bg-red-500/10 text-red-500 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-red-500 hover:text-white">Discard Changes</button>
          <button onClick={onClose} className="w-full py-5 bg-white/5 text-gray-500 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-white/10">Keep Working</button>
        </div>
      </div>
    </div>
  );
};

interface AddWorkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (piece: Omit<ArtPiece, 'id' | 'likes'>) => void;
  onUpdate?: (id: string, piece: Partial<ArtPiece>) => void;
  initialData?: ArtPiece | null;
  existingTitles?: string[];
}

export const AddWorkModal: React.FC<AddWorkModalProps> = ({ isOpen, onClose, onAdd, onUpdate, initialData, existingTitles = [] }) => {
  const [formData, setFormData] = useState({
    title: '',
    author: 'Yevhen Sorokin',
    description: '',
    tags: '',
    coverUrl: '',
    galleryItems: [] as GalleryItem[]
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingTags, setIsGeneratingTags] = useState(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [generatingItems, setGeneratingItems] = useState<Set<number>>(new Set());
  const [generatingNames, setGeneratingNames] = useState<Set<number>>(new Set());
  const [titleError, setTitleError] = useState<string | null>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        author: initialData.author || 'Yevhen Sorokin',
        description: initialData.description || '',
        tags: (initialData.tags || []).join(', '),
        coverUrl: initialData.url || '',
        galleryItems: initialData.gallery || []
      });
    } else {
      setFormData({ title: '', author: 'Yevhen Sorokin', description: '', tags: '', coverUrl: '', galleryItems: [] });
    }
    setTitleError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const ensureApiKey = async () => {
    const aiStudio = (window as any).aistudio;
    if (aiStudio && typeof aiStudio.hasSelectedApiKey === 'function') {
      const hasKey = await aiStudio.hasSelectedApiKey();
      if (!hasKey) await aiStudio.openSelectKey();
    }
    return true;
  };

  const isVideo = (url: string) => url.startsWith('data:video/') || !!url.match(/\.(mp4|webm|ogg)$/i);
  const isDataUri = (url: string) => url.startsWith('data:');

  const handleAutoTags = async () => {
    if (!formData.coverUrl || isGeneratingTags) return;
    if (!isDataUri(formData.coverUrl)) { alert("AI Analysis only supports uploaded files."); return; }
    setIsGeneratingTags(true);
    try {
      await ensureApiKey();
      const allAssets = [formData.coverUrl, ...formData.galleryItems.map(i => i.url)].filter(url => isDataUri(url) && !isVideo(url));
      const tags = await generateTagsFromAsset(allAssets, formData.description);
      if (tags && tags.length > 0) setFormData(prev => ({ ...prev, tags: tags.join(', ') }));
    } catch (err: any) { alert(err.message || "AI analysis failed."); } finally { setIsGeneratingTags(false); }
  };

  const handleAutoStory = async () => {
    if (!formData.coverUrl || isGeneratingStory) return;
    if (!isDataUri(formData.coverUrl)) { alert("AI analysis only supports uploaded files."); return; }
    setIsGeneratingStory(true);
    try {
      await ensureApiKey();
      const story = await generateStoryFromAsset(formData.coverUrl, 'narrative');
      if (story) setFormData(prev => ({ ...prev, description: story }));
    } catch (err: any) { alert(err.message || "Narrative generation failed."); } finally { setIsGeneratingStory(false); }
  };

  const handleItemAutoStory = async (index: number) => {
    const item = formData.galleryItems[index];
    if (!item.url || !isDataUri(item.url) || generatingItems.has(index)) return;
    setGeneratingItems(prev => new Set(prev).add(index));
    try {
      await ensureApiKey();
      const story = await generateStoryFromAsset(item.url, 'factual');
      if (story) {
        const newGallery = [...formData.galleryItems];
        newGallery[index] = { ...newGallery[index], description: story };
        setFormData(prev => ({ ...prev, galleryItems: newGallery }));
      }
    } catch (err: any) { alert(err.message || "Asset analysis failed."); } finally {
      setGeneratingItems(prev => { const next = new Set(prev); next.delete(index); return next; });
    }
  };

  const handleItemAutoName = async (index: number) => {
    const item = formData.galleryItems[index];
    if (!item.url || !isDataUri(item.url) || generatingNames.has(index)) return;
    setGeneratingNames(prev => new Set(prev).add(index));
    try {
      await ensureApiKey();
      const title = await generateStoryFromAsset(item.url, 'title');
      if (title) {
        const newGallery = [...formData.galleryItems];
        newGallery[index] = { ...newGallery[index], name: title };
        setFormData(prev => ({ ...prev, galleryItems: newGallery }));
      }
    } catch (err: any) { alert(err.message || "Name generation failed."); } finally {
      setGeneratingNames(prev => { const next = new Set(prev); next.delete(index); return next; });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result as string;
      if (index === undefined) setFormData(prev => ({ ...prev, coverUrl: base64 }));
      else {
        const newGallery = [...formData.galleryItems];
        newGallery[index] = { ...newGallery[index], url: base64, name: file.name.split('.')[0], year: new Date().getFullYear().toString() };
        setFormData(prev => ({ ...prev, galleryItems: newGallery }));
      }
      setIsUploading(false);
    };
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;
    setIsUploading(true);
    const processFile = (file: File): Promise<GalleryItem> => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: reader.result as string, name: file.name.split('.')[0], year: new Date().getFullYear().toString(), description: '' });
      reader.readAsDataURL(file);
    });
    try {
      const newItems: GalleryItem[] = [];
      for (const file of files) newItems.push(await processFile(file));
      setFormData(prev => ({ ...prev, galleryItems: [...prev.galleryItems, ...newItems] }));
    } finally { setIsUploading(false); if (bulkInputRef.current) bulkInputRef.current.value = ''; }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();
    const isDuplicate = existingTitles.some(t => t.toLowerCase() === trimmedTitle.toLowerCase() && (!initialData || initialData.title.toLowerCase() !== trimmedTitle.toLowerCase()));
    if (isDuplicate) { setTitleError("A project with this name already exists."); return; }
    if (!formData.coverUrl) { alert("A cover image is required."); return; }
    const payload = { title: trimmedTitle, author: 'Yevhen Sorokin', description: formData.description, tags: formData.tags.split(',').map(s => s.trim()).filter(s => s !== ''), url: formData.coverUrl, gallery: formData.galleryItems.filter(item => item.url.trim() !== '') };
    if (initialData && onUpdate) onUpdate(initialData.id, payload);
    else onAdd(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-[#0a0a0a] rounded-[2.5rem] md:rounded-[3rem] w-full max-w-5xl border border-white/5 shadow-2xl overflow-hidden flex flex-col max-h-[96vh]">
        <div className="flex items-center justify-between p-6 sm:p-8 md:p-10 border-b border-white/5 bg-black/50 shrink-0">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="p-3 sm:p-4 bg-orange-500/10 rounded-2xl sm:rounded-3xl text-orange-500 border border-orange-500/20">{initialData ? <Pencil className="w-6 h-6 sm:w-8 h-8" /> : <Plus className="w-6 h-6 sm:w-8 h-8" />}</div>
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tighter uppercase">{initialData ? 'Edit Masterpiece' : 'Create Project'}</h2>
              <p className="hidden sm:block text-gray-500 text-xs md:text-sm font-medium">Keep your portfolio fresh</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 sm:p-3 text-gray-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all"><X className="w-6 h-6 sm:w-8 h-8" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 md:p-10 overflow-y-auto space-y-10 md:space-y-12 flex-1 no-scrollbar bg-black/30">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            <div className="space-y-8 md:space-y-10">
              <div className="space-y-5">
                <label className="text-[8px] md:text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center gap-2 px-1"><Type className="w-3 h-3" /> Identity</label>
                <input required value={formData.title} onChange={e => { setFormData({...formData, title: e.target.value}); if (titleError) setTitleError(null); }} className={`w-full bg-white/5 border ${titleError ? 'border-red-500 ' : 'border-white/5 focus:border-orange-500/50'} rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-4 md:py-5 text-white outline-none text-lg md:text-xl font-bold placeholder:text-gray-700`} placeholder="Project Name" />
                {titleError && <div className="mt-3 flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span className="text-[9px] font-black uppercase tracking-widest">{titleError}</span></div>}
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[8px] md:text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center gap-2"><FileText className="w-3 h-3" /> Narrative</label>
                  {isDataUri(formData.coverUrl) && !isVideo(formData.coverUrl) && (
                    <button type="button" onClick={handleAutoStory} disabled={isGeneratingStory} className="flex items-center gap-2 text-[8px] md:text-[9px] font-black uppercase tracking-widest text-orange-500 hover:text-white transition-all px-3 py-1 rounded-full border border-orange-500/20 hover:bg-orange-500/10">
                      {isGeneratingStory ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Sync
                    </button>
                  )}
                </div>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-white/5 border border-white/5 rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-5 md:py-6 text-white outline-none h-40 resize-none leading-relaxed text-sm placeholder:text-gray-700" placeholder="Project description..." />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[8px] md:text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center gap-2"><Tag className="w-3 h-3" /> Tags</label>
                  {isDataUri(formData.coverUrl) && (
                    <button type="button" onClick={handleAutoTags} disabled={isGeneratingTags} className="flex items-center gap-2 text-[8px] md:text-[9px] font-black uppercase tracking-widest text-orange-500 border border-orange-500/20 hover:bg-orange-500/10 px-3 py-1 rounded-full">
                      {isGeneratingTags ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Tags
                    </button>
                  )}
                </div>
                <input value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full bg-white/5 border border-white/5 rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-4 md:py-5 text-white outline-none text-sm placeholder:text-gray-700" placeholder="Tags, separated, by, commas" />
              </div>
            </div>
            <div className="space-y-10 md:space-y-12">
              <div className="space-y-5">
                  <label className="text-[8px] md:text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center gap-2 px-1"><ImageIcon className="w-3 h-3" /> Cover Asset</label>
                  <div className="relative aspect-video rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border border-white/10 bg-black/40 group shadow-2xl">
                    {formData.coverUrl ? (
                      <>
                        {isVideo(formData.coverUrl) ? <video src={formData.coverUrl} className="w-full h-full object-cover" muted autoPlay loop /> : <img src={formData.coverUrl} className="w-full h-full object-cover" />}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                          <label className="cursor-pointer bg-white text-black px-8 py-4 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-orange-500 hover:text-white transition-all shadow-xl">Change Asset<input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => handleFileSelect(e)} /></label>
                        </div>
                      </>
                    ) : (
                      <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-2xl flex items-center justify-center mb-4 border border-white/5"><Upload className="w-6 h-6 md:w-8 h-8 text-gray-700" /></div>
                        <span className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em]">Upload Media</span>
                        <input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => handleFileSelect(e)} />
                      </label>
                    )}
                  </div>
              </div>
              <div className="space-y-6">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[8px] md:text-[10px] font-black text-gray-600 uppercase tracking-[0.4em]">Sub-Assets</label>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => (bulkInputRef.current as any)?.click()} className="text-[8px] md:text-[9px] font-black text-white uppercase tracking-[0.2em] hover:bg-white/20 transition-all flex items-center gap-2 bg-white/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-white/10"><Layers className="w-3 h-3" /> Bulk Upload<input type="file" ref={bulkInputRef} className="hidden" accept="image/*,video/*" multiple onChange={handleBulkUpload} /></button>
                        <button type="button" onClick={() => setFormData({ ...formData, galleryItems: [...formData.galleryItems, { url: '', name: '', year: new Date().getFullYear().toString(), description: '' }] })} className="text-[8px] md:text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] hover:text-white transition-colors flex items-center gap-2 bg-orange-500/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-orange-500/20"><Plus className="w-3 h-3" /> New Slot</button>
                    </div>
                  </div>
                  <div className="space-y-6 md:space-y-8">
                    {formData.galleryItems.map((item, index) => (
                        <div key={index} className="flex flex-col p-5 md:p-6 rounded-[1.8rem] bg-white/5 border border-white/5 group gap-5 transition-all hover:border-white/10">
                           <div className="flex gap-5">
                            <div className="relative w-20 h-20 sm:w-24 rounded-2xl bg-black/40 border border-white/10 overflow-hidden shrink-0 shadow-lg">
                              {item.url ? (
                                <>
                                  {isVideo(item.url) ? <video src={item.url} className="w-full h-full object-cover" muted /> : <img src={item.url} className="w-full h-full object-cover" />}
                                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"><Upload className="w-4 h-4 text-white" /><input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => handleFileSelect(e, index)} /></label>
                                </>
                              ) : (
                                <label className="absolute inset-0 flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"><Plus className="w-6 h-6 text-gray-800" /><input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => handleFileSelect(e, index)} /></label>
                              )}
                            </div>
                            <div className="flex-1 space-y-2.5">
                               <div className="relative">
                                 <input value={item.name} onChange={(e) => { const n = [...formData.galleryItems]; n[index].name = e.target.value; setFormData({...formData, galleryItems: n}); }} className="w-full bg-black/40 border border-white/5 rounded-xl px-9 py-2 text-[11px] text-white outline-none" placeholder="Name" />
                                 <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-700" />
                                 {isDataUri(item.url) && !isVideo(item.url) && (
                                   <button type="button" onClick={() => handleItemAutoName(index)} disabled={generatingNames.has(index)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-orange-500 hover:text-white transition-colors" title="AI Generate Name">
                                      {generatingNames.has(index) ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                   </button>
                                 )}
                               </div>
                               <div className="relative"><input value={item.year} onChange={(e) => { const n = [...formData.galleryItems]; n[index].year = e.target.value; setFormData({...formData, galleryItems: n}); }} className="w-full bg-black/40 border border-white/5 rounded-xl px-9 py-2 text-[11px] text-white outline-none" placeholder="Year" /><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-700" /></div>
                            </div>
                           </div>
                           <div className="space-y-2">
                             <div className="flex items-center justify-between px-1">
                               <label className="text-[7px] md:text-[8px] font-black text-gray-600 uppercase tracking-widest">Story</label>
                               <div className="flex items-center gap-3">
                                 {isDataUri(item.url) && !isVideo(item.url) && (
                                   <button type="button" onClick={() => handleItemAutoStory(index)} disabled={generatingItems.has(index)} className="text-[7px] md:text-[8px] font-black text-orange-500 hover:text-white uppercase tracking-widest flex items-center gap-1.5 transition-all">
                                      {generatingItems.has(index) ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Sync
                                   </button>
                                 )}
                                 <button type="button" onClick={() => setFormData({ ...formData, galleryItems: formData.galleryItems.filter((_, i) => i !== index) })} className="text-[7px] md:text-[8px] font-black text-red-500/50 hover:text-red-500 uppercase tracking-widest transition-colors">Remove Slot</button>
                               </div>
                             </div>
                             <textarea value={item.description} onChange={(e) => { const n = [...formData.galleryItems]; n[index].description = e.target.value; setFormData({...formData, galleryItems: n}); }} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[11px] text-white outline-none h-20 resize-none leading-relaxed" placeholder="Asset narrative..." />
                           </div>
                        </div>
                    ))}
                  </div>
              </div>
            </div>
          </div>
        </form>
        <div className="p-6 sm:p-8 md:p-10 border-t border-white/5 bg-black/50 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${isUploading || isGeneratingTags || isGeneratingStory || generatingItems.size > 0 || generatingNames.size > 0 ? 'bg-orange-500 animate-pulse' : 'bg-green-500'}`} />
            <span className="text-[8px] md:text-[10px] font-black text-gray-700 uppercase tracking-[0.3em]">{isUploading ? "Syncing Media..." : (isGeneratingTags || isGeneratingStory || generatingItems.size > 0 || generatingNames.size > 0) ? "AI Dreaming..." : "System Idle"}</span>
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
              <button onClick={onClose} className="flex-1 sm:flex-none px-6 py-4 bg-white/5 text-gray-500 font-black uppercase tracking-widest text-[9px] rounded-2xl hover:bg-white/10 transition-all">Discard</button>
              <button onClick={handleSubmit} disabled={isUploading || isGeneratingTags || isGeneratingStory || generatingItems.size > 0 || generatingNames.size > 0} className="flex-1 sm:flex-none px-8 py-4 bg-white text-black font-black uppercase tracking-widest text-[9px] rounded-2xl hover:bg-orange-500 hover:text-white transition-all shadow-2xl disabled:opacity-50">{initialData ? "Apply" : "Commit"}</button>
          </div>
        </div>
      </div>
    </div>
  );
};
