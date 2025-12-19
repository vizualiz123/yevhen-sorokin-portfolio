
import React, { useState, useEffect, useRef } from 'react';
import { FadeIn } from './FadeIn';
import { Mail, MapPin, Phone, Send, Linkedin, CheckCircle, Facebook, Instagram, MessageCircle, Camera, Check, AlertTriangle } from 'lucide-react';
import { translations, Language } from '../translations';
import { storage } from '../services/storage';

interface ContactProps {
  lang: Language;
  isAdmin?: boolean;
}

const DEFAULT_PORTRAIT = "/img/back.jpg";

export const Contact: React.FC<ContactProps> = ({ lang, isAdmin }) => {
  const t = translations[lang].contact;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  
  const [avatar, setAvatar] = useState(() => localStorage.getItem('site_avatar_cache') || DEFAULT_PORTRAIT);
  const appliedAvatarRef = useRef(avatar);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncAvatar = async () => {
      try {
        const savedAvatar = await storage.loadAvatar();
        if (savedAvatar && savedAvatar !== appliedAvatarRef.current) {
          appliedAvatarRef.current = savedAvatar;
          setAvatar(savedAvatar);
          localStorage.setItem('site_avatar_cache', savedAvatar);
        }
      } catch (err) {
        console.error("Sync avatar error:", err);
      }
    };
    syncAvatar();
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          await storage.saveAvatar(base64);
          appliedAvatarRef.current = base64;
          setAvatar(base64);
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 2000);
        } catch (err) {
          console.error("Failed to save avatar", err);
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    
    setTimeout(() => {
      setStatus('sent');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    }, 1500);
  };

  return (
    <section id="contact" className="py-32 relative overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-black/40 to-[#050505]" />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 relative z-20">
        <FadeIn direction="up">
          <div className="text-center mb-24">
            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.5em] mb-4 block text-center">
              Connect
            </span>
            <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase mb-6 leading-none text-center">
              {t.title}
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-xl leading-relaxed font-medium text-center">
              {t.subtitle}
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-stretch">
          <div className="lg:col-span-5 h-full">
            <FadeIn direction="right" delay={200} className="h-full">
              <div className="relative group p-10 rounded-[3.5rem] bg-black/40 border border-white/5 backdrop-blur-3xl overflow-hidden h-full flex flex-col shadow-2xl">
                <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-[80px] -mr-16 -mt-16" />

                <div className="flex items-center gap-8 mb-12">
                  <div 
                    className={`relative w-32 h-32 rounded-[3rem] overflow-hidden border-2 border-orange-500/20 p-1 bg-black/60 flex-shrink-0 transition-transform ${
                      isAdmin ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
                    }`}
                    onClick={() => isAdmin && !isUploading && fileInputRef.current?.click()}
                  >
                    <img
                      src={avatar}
                      alt="Artist Portrait"
                      loading="eager"
                      className={`w-full h-full object-cover rounded-[2.7rem] transition-opacity duration-300 ${
                        isUploading ? 'blur-sm opacity-50' : 'opacity-100'
                      }`}
                      onError={(e) => { 
                        const target = e.target as HTMLImageElement;
                        if (target.src !== location.origin + DEFAULT_PORTRAIT) {
                           target.src = DEFAULT_PORTRAIT; 
                        }
                      }}
                    />
                    {isAdmin && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                        {uploadSuccess ? (
                          <Check className="w-8 h-8 text-green-400" />
                        ) : isUploading ? (
                          <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Camera className="w-8 h-8 text-white" />
                        )}
                      </div>
                    )}
                    {isAdmin && (
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                    )}
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-1">
                      Yevhen Sorokin
                    </h3>
                    <p className="text-orange-500 text-[11px] font-black uppercase tracking-[0.3em]">
                      Content Generalist
                    </p>
                  </div>
                </div>

                <div className="space-y-10 flex-grow">
                  <div className="flex items-center gap-6 group/item">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 group-hover/item:text-orange-500 group-hover/item:bg-orange-500/10 transition-all border border-white/5">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1.5">
                        Email
                      </p>
                      <a
                        href="mailto:soroking3d@gmail.com"
                        className="text-white text-lg font-bold hover:text-orange-500 transition-colors"
                      >
                        soroking3d@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 group/item">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 group-hover/item:text-orange-500 group-hover/item:bg-orange-500/10 transition-all border border-white/5">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1.5">
                        {t.phone}
                      </p>
                      <p className="text-white text-lg font-bold">+41 76 247 43 21</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 group/item">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 group-hover/item:text-orange-500 group-hover/item:bg-orange-500/10 transition-all border border-white/5">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1.5">
                        {t.locTitle}
                      </p>
                      <p className="text-white text-lg font-bold">{t.location}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-16 pt-10 border-t border-white/5">
                  <p className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em] mb-8 text-center lg:text-left">
                    {t.socials}
                  </p>
                  <div className="flex gap-5 justify-center lg:justify-start">
                    {[
                        { icon: <Linkedin className="w-5 h-5" />, href: "https://linkedin.com", color: "hover:bg-blue-600" },
                        { icon: <Facebook className="w-5 h-5" />, href: "https://facebook.com", color: "hover:bg-indigo-600" },
                        { icon: <MessageCircle className="w-5 h-5" />, href: "https://t.me/yourusername", color: "hover:bg-sky-500" },
                        { icon: <Instagram className="w-5 h-5" />, href: "https://instagram.com", color: "hover:bg-pink-600" }
                    ].map((social, i) => (
                        <a
                        key={i}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-14 h-14 rounded-[1.2rem] bg-white/5 flex items-center justify-center text-gray-400 hover:text-white ${social.color} transition-all border border-white/5 shadow-xl transform hover:scale-110 active:scale-90`}
                        >
                        {social.icon}
                        </a>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          <div className="lg:col-span-7">
            <FadeIn direction="left" delay={400} className="h-full">
              <form onSubmit={handleSubmit} className="space-y-8 h-full flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-4">
                      {t.form.name}
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-black/20 border border-white/10 rounded-[2rem] px-8 py-6 text-white focus:border-orange-500/50 transition-all outline-none backdrop-blur-md"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-4">
                      {t.form.email}
                    </label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-black/20 border border-white/10 rounded-[2rem] px-8 py-6 text-white focus:border-orange-500/50 transition-all outline-none backdrop-blur-md"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-4">
                    {t.form.subject}
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[2rem] px-8 py-6 text-white focus:border-orange-500/50 transition-all outline-none backdrop-blur-md"
                  />
                </div>
                <div className="space-y-3 flex-grow">
                  <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-4">
                    {t.form.message}
                  </label>
                  <textarea
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-[2.5rem] px-8 py-8 text-white focus:border-orange-500/50 transition-all outline-none h-64 lg:h-full resize-none leading-relaxed backdrop-blur-md"
                  />
                </div>
                
                <div className="pt-10">
                    <button
                    type="submit"
                    disabled={status === 'sending'}
                    className={`group w-full py-7 rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-[11px] transition-all flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] active:scale-95 ${
                        status === 'sent'
                        ? 'bg-green-600 text-white'
                        : status === 'error'
                        ? 'bg-red-600 text-white'
                        : 'bg-white text-black hover:bg-orange-500 hover:text-white'
                    }`}
                    >
                    {status === 'sending' ? (
                        <div className="w-6 h-6 border-3 border-current border-t-transparent rounded-full animate-spin" />
                    ) : status === 'sent' ? (
                        <>
                        <CheckCircle className="w-6 h-6" />
                        <span>Message Sent</span>
                        </>
                    ) : (
                        <>
                        <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        <span>{t.form.btn}</span>
                        </>
                    )}
                    </button>
                </div>
              </form>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
};
