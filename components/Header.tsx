
import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Plus, Globe, LogOut, Camera, Check } from 'lucide-react';
import { translations, Language } from '../translations';
import { storage } from '../services/storage';

interface HeaderProps {
  onOpenGenerator: () => void;
  isAdmin?: boolean;
  onLogout?: () => void;
  onLoginClick?: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  onNavigate?: () => void;
}

const DEFAULT_LOGO = "img/logo.png";

export const Header: React.FC<HeaderProps> = ({ 
  onOpenGenerator, 
  isAdmin, 
  onLogout,
  onLoginClick,
  lang, 
  setLang, 
  onNavigate 
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  
  const [logo, setLogo] = useState(() => localStorage.getItem('site_logo_fast_cache') || DEFAULT_LOGO);
  const appliedLogoRef = useRef(logo);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang].nav;

  useEffect(() => {
    storage.loadLogo().then(savedLogo => {
      if (savedLogo && savedLogo !== appliedLogoRef.current) {
        appliedLogoRef.current = savedLogo;
        setLogo(savedLogo);
        localStorage.setItem('site_logo_fast_cache', savedLogo);
      }
    });

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      
      const sections = ['home', 'gallery', 'pipeline', 'about', 'contact'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 150 && rect.bottom >= 150;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          await storage.saveLogo(base64);
          appliedLogoRef.current = base64;
          setLogo(base64);
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 2000);
        } catch (err) {
          console.error("Failed to save logo", err);
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const navLinks = [
    { id: 'home', name: t.home, href: '#home' },
    { id: 'gallery', name: t.gallery, href: '#gallery' },
    { id: 'pipeline', name: t.pipeline, href: '#pipeline' },
    { id: 'about', name: t.about, href: '#about' },
    { id: 'contact', name: t.contact, href: '#contact' },
  ];

  const toggleLang = () => {
    const nextLang: Language = lang === 'en' ? 'de' : 'en';
    setLang(nextLang);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (onNavigate) onNavigate();

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header 
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        isScrolled || mobileMenuOpen 
          ? 'py-4 bg-black/60 backdrop-blur-md border-b border-white/5' 
          : 'py-6 bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 flex items-center justify-between h-12">
        <div className="flex items-center gap-5 group/logo h-full">
          <div 
            className={`relative h-12 w-12 flex items-center justify-center transition-transform duration-500 ${
              isAdmin ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
            }`}
            onClick={() => isAdmin && !isUploading && fileInputRef.current?.click()}
          >
             <img 
              src={logo} 
              alt="Logo" 
              loading="eager"
              className={`h-full w-full object-contain ${
                isUploading ? 'blur-sm opacity-50' : 'opacity-100'
              }`}
             />
             {isAdmin && (
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/logo:opacity-100 transition-opacity">
                 {uploadSuccess ? (
                   <Check className="w-5 h-5 text-green-400 drop-shadow-lg" />
                 ) : isUploading ? (
                   <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 ) : (
                   <Camera className="w-5 h-5 text-white drop-shadow-lg" />
                 )}
               </div>
             )}
             {isAdmin && (
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
             )}
          </div>

          <div 
            onClick={(e) => handleNavClick(e as any, '#home')}
            className="flex flex-col items-stretch justify-center h-12 cursor-pointer select-none"
          >
            <span className="text-xl font-black text-white tracking-tighter group-hover/logo:text-orange-500 transition-colors leading-none uppercase whitespace-nowrap">
              YS Visuals
            </span>
            <div className="flex justify-between mt-1 px-[1px]">
                {"PORTFOLIO".split("").map((char, i) => (
                    <span key={i} className="text-[7.5px] text-gray-500 uppercase font-black leading-none">
                        {char}
                    </span>
                ))}
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-10 h-full">
          <ul className="flex items-center gap-8 h-full">
            {navLinks.map((link) => (
              <li key={link.id} className="flex items-center h-full">
                <a 
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                    activeSection === link.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {link.name}
                  {activeSection === link.id && (
                    <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-orange-500 animate-in fade-in slide-in-from-left-2 duration-500" />
                  )}
                </a>
              </li>
            ))}
          </ul>
          <div className="h-6 w-[1px] bg-white/10 mx-2" />
          <div className="flex items-center gap-6 h-full">
            <button onClick={toggleLang} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group h-full">
              <Globe className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-tighter leading-none">{lang}</span>
            </button>
            {isAdmin ? (
              <div className="flex items-center gap-3 h-full">
                <button onClick={onOpenGenerator} className="flex items-center gap-2 bg-white text-black px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-wider hover:bg-orange-500 hover:text-white transition-all transform active:scale-95 shadow-xl shadow-white/5 h-10">
                  <Plus className="w-4 h-4" />
                  <span>{translations[lang].gallery.addWork}</span>
                </button>
                <button onClick={onLogout} className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 rounded-full text-gray-400 hover:text-white hover:bg-red-500/20 hover:border-red-500/50 transition-all">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button onClick={onLoginClick} className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors h-full flex items-center leading-none">Login</button>
            )}
          </div>
        </nav>
        <button className="md:hidden p-2 text-white hover:bg-white/5 rounded-lg transition-colors" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
        </button>
      </div>
      <div className={`fixed inset-0 top-0 left-0 w-full h-screen bg-black/95 backdrop-blur-2xl z-[-1] transition-all duration-500 md:hidden ${
        mobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'
      }`}>
        <div className="flex flex-col items-center justify-center h-full gap-8 px-6">
          <ul className="flex flex-col items-center gap-8">
            {navLinks.map((link) => (
              <li key={link.id}>
                <a href={link.href} onClick={(e) => handleNavClick(e, link.href)} className={`text-3xl font-bold tracking-tight transition-all ${
                  activeSection === link.id ? 'text-orange-500' : 'text-white/50 hover:text-white'
                }`}>{link.name}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
};
