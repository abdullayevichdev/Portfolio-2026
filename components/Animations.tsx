import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

// Dekorativ animatsiyalar olib tashlangan: bu yordamchilar endi oddiy, statik o'ramlar.
// API saqlangan, shuning uchun komponentlar o'zgarishsiz ishlayveradi.

export const TextReveal: React.FC<{ children: string; className?: string; delay?: number }> = ({ children, className }) => (
  <div className={className} style={{ display: 'flex', flexWrap: 'wrap' }}>{children}</div>
);

export const FadeUp: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const StaggerContainer: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const TiltCard: React.FC<{ children: React.ReactNode; className?: string; intensity?: number }> = ({ children, className = '' }) => (
  <div className={className}><div className="h-full">{children}</div></div>
);

export const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({ children, className = '' }) => (
  <div className={`inline-block ${className}`}>{children}</div>
);

export const CountUp: React.FC<{ to: number; suffix?: string; duration?: number }> = ({ to, suffix = '' }) => (
  <span>{to}{suffix}</span>
);

// Bo'lim sarlavhasi — statik belgi + gradient matn
export const SectionHeading: React.FC<{ tag: string; title: string; subtitle?: string; icon?: React.ReactNode }> = ({ tag, title, subtitle, icon }) => (
  <div className="text-center mb-16 flex flex-col items-center">
    <span className="glass-pill inline-flex items-center gap-2 px-4 py-1.5 mb-5 rounded-full text-[11px] font-bold tracking-[0.2em] uppercase text-sky-600">
      <span className="inline-flex h-2 w-2 rounded-full bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
      {icon}
      {tag}
    </span>
    <h2 className="text-4xl md:text-6xl font-extrabold mb-5 tracking-tight text-slate-900">
      <span className="text-shimmer">{title}</span>
    </h2>
    {subtitle && <p className="text-slate-500 max-w-2xl mx-auto text-lg">{subtitle}</p>}
    <div className="h-1 w-28 mt-6 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400 shadow-[0_0_20px_rgba(139,92,246,0.6)]" />
  </div>
);

// Global: faqat scroll progress chizig'i (kursor nuri olib tashlangan)
export const GlobalEffects: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  return (
    <motion.div
      style={{ scaleX: progress }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[70] bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500"
    />
  );
};
