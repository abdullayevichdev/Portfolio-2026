import React from 'react';
import { ArrowRight, ChevronDown, Sparkles, Instagram, Send, MessageCircle, Github, Code } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations/translations';
import { FadeUp, Magnetic } from './Animations';
import { SOCIALS } from '../data/socials';
import HeroVideo from './HeroVideo';

const Hero: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language].hero;

  const scrollToContact = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16 lg:pt-32">
      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column */}
        <div className="text-left relative z-10 pt-10 lg:pt-0">
          <FadeUp delay={0.1}>
            <div className="glass-pill inline-flex items-center gap-2 px-4 py-2 mb-8 text-xs font-bold tracking-widest text-sky-600 uppercase rounded-full">
              <Sparkles size={14} />
              <span>{t.badge}</span>
            </div>
          </FadeUp>
          
          <h1 className="text-5xl md:text-[5rem] font-extrabold mb-8 leading-[1.1] tracking-tight text-slate-900">
            <FadeUp delay={0.2}><span className="block mb-2">{t.greeting}</span></FadeUp>
            <span
              className="text-shimmer inline-block pb-2 pr-2"
            >
              {t.name}
            </span>
          </h1>
          
          <FadeUp delay={0.6}>
            <p className="text-slate-500 text-lg md:text-xl mb-12 leading-relaxed max-w-xl">
              {t.descriptionPre}<span className="text-slate-800 font-bold">{t.descriptionHighlight}</span>{t.descriptionPost}
            </p>
          </FadeUp>
          
          <FadeUp delay={0.8}>
            <div className="flex flex-wrap gap-5 mb-16">
              <Magnetic>
                <a 
                  href="#projects" 
                  className="btn-glow group px-8 py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-3 cursor-pointer"
                >
                  {t.viewProjects} <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </a>
              </Magnetic>
              <Magnetic>
                <button 
                  onClick={scrollToContact}
                  className="glass-pill px-8 py-4 rounded-2xl text-slate-800 font-bold transition-all cursor-pointer hover:shadow-[0_0_30px_rgba(56,189,248,0.45)]"
                >
                  {t.contactBtn}
                </button>
              </Magnetic>
            </div>
          </FadeUp>

          {/* Social Links */}
          <FadeUp delay={1}>
            <div className="flex items-center gap-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{t.followMe}</span>
              <div className="flex gap-4">
                {[
                  { icon: <Instagram size={20} />, href: SOCIALS.instagram, label: 'Instagram', glow: 'hover:text-pink-500 hover:shadow-[0_0_24px_rgba(236,72,153,0.55)]' },
                  { icon: <Send size={20} />, href: SOCIALS.telegram, label: 'Telegram', glow: 'hover:text-sky-500 hover:shadow-[0_0_24px_rgba(14,165,233,0.55)]' },
                  { icon: <MessageCircle size={20} />, href: SOCIALS.telegramChannel, label: 'Telegram Channel', glow: 'hover:text-violet-500 hover:shadow-[0_0_24px_rgba(139,92,246,0.55)]' },
                  { icon: <Github size={20} />, href: SOCIALS.github, label: 'GitHub', glow: 'hover:text-slate-900 hover:shadow-[0_0_24px_rgba(15,23,42,0.35)]' }
                ].map((social, i) => (
                  <a 
                    key={i}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`w-12 h-12 rounded-full glass-pill flex items-center justify-center text-slate-500 transition-[color,box-shadow] duration-300 ${social.glow}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </FadeUp>
        </div>

        {/* Right Column - Redesigned Image Frame */}
        <div 
          className="relative flex justify-center lg:justify-center lg:-translate-x-20 px-4 sm:px-0"
        >
          <div className="relative w-full aspect-[9/16] max-w-[270px] sm:max-w-[310px] lg:max-w-[350px]">
             {/* Complex Background Glow */}
             <div className="absolute -inset-6 sm:-inset-10 bg-gradient-to-tr from-sky-400/40 via-purple-500/30 to-pink-500/40 rounded-full blur-[60px] sm:blur-[80px] opacity-70"></div>
             {/* Rotating glow ring */}
             <div className="glow-ring -inset-[6px] sm:-inset-[8px] rounded-[2.8rem] sm:rounded-[3.4rem] shadow-[0_0_40px_rgba(139,92,246,0.35)]"></div>
             
             {/* Main Video Frame */}
             <HeroVideo />

             {/* Floating Dynamic Cards - Adjusted for Mobile */}
             <div 
                className="absolute top-[9%] -left-10 sm:-left-20 z-30 glass-card pl-3 pr-4 sm:pl-4 sm:pr-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 shadow-xl border border-white/60"
             >
                <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.6)]"></div>
                <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-800">{t.availableBadge}</span>
                    <span className="text-[8px] sm:text-[9px] text-slate-500">{t.forProjects}</span>
                </div>
             </div>

             <div 
                className="absolute bottom-[16%] -right-8 sm:-right-16 z-30 bg-slate-900/80 backdrop-blur-xl pl-3 pr-4 sm:pl-4 sm:pr-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 shadow-xl border border-white/10"
             >
                <div className="p-1.5 sm:p-2 bg-sky-500/20 rounded-lg sm:rounded-xl">
                    <Code size={16} className="text-sky-400 sm:w-5 sm:h-5" />
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs font-bold text-white">{t.expNumber}</span>
                    <span className="text-[8px] sm:text-[9px] text-slate-400">{t.expText}</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      <a 
        href="#stats"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-400 hover:text-sky-500 transition-colors cursor-pointer z-20"
      >
        <ChevronDown size={32} />
      </a>
    </section>
  );
};

export default Hero;