import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations/translations';

const SRC = '/portfolio-intro.mp4';
const POSTER = '/portfolio-intro-poster.jpg';

// Hero: vertikal portfolio video — liquid glass ramka, ovoz/pauza boshqaruvi
const HeroVideo: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language].hero.video;
  const reduce = useReducedMotion();

  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const userMuted = useRef(false); // foydalanuvchi o'zi ovozni o'chirganmi
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false); // default: ovozli
  const soundBtn = useRef<HTMLButtonElement>(null);
  const [progress, setProgress] = useState(0);
  const [hintSeen, setHintSeen] = useState(false);

  // Ovoz bilan qo'yishga urinadi. Brauzer ovozli autoplay'ni bloklasa, ovozsiz boshlab,
  // foydalanuvchining birinchi bosishida ovozni avtomatik yoqadi.
  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = userMuted.current;
    setMuted(v.muted);
    v.play().catch((err: DOMException) => {
      if (err?.name !== 'NotAllowedError' || v.muted) return;
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
      armUnlock();
    });
  };

  const unlockArmed = useRef(false);
  const armUnlock = () => {
    if (unlockArmed.current) return;
    unlockArmed.current = true;
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    const unlock = (e: Event) => {
      // Ovoz tugmasining o'zi bosilsa — uning onClick'i hal qiladi
      if (soundBtn.current && soundBtn.current.contains(e.target as Node)) return cleanup();
      const v = ref.current;
      if (v && !userMuted.current) {
        v.muted = false;
        setMuted(false);
      }
      cleanup();
    };
    const cleanup = () => {
      events.forEach((n) => window.removeEventListener(n, unlock, true));
      unlockArmed.current = false;
    };
    events.forEach((n) => window.addEventListener(n, unlock, true));
  };

  // Faqat ekranda ko'rinib turganda o'ynaydi (ovoz boshqa bo'limlarda xalaqit bermaydi, CPU tejaladi)
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) start();
        } else if (!v.paused) {
          v.pause();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const togglePlay = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      start();
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    userMuted.current = v.muted;
    setMuted(v.muted);
    setHintSeen(true);
    if (!v.muted && v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    }
  };

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = ref.current;
    if (!v || !v.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * v.duration;
  };

  const ctrlBtn =
    'w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white bg-white/20 backdrop-blur-xl border border-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_8px_24px_-8px_rgba(15,23,42,0.6)] transition-all duration-300 hover:bg-white/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_0_24px_rgba(56,189,248,0.6)] cursor-pointer';

  return (
    <div className="group/video relative h-full w-full rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden border-4 sm:border-[6px] border-white/50 shadow-2xl bg-slate-900/10 backdrop-blur-md">
      <video
        ref={ref}
        src={SRC}
        poster={POSTER}
        loop
        playsInline
        preload="metadata"
        aria-label={t.label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
        onClick={togglePlay}
        className="w-full h-full object-cover cursor-pointer"
      />

      {/* Shisha yaltirashi */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),inset_0_0_40px_rgba(255,255,255,0.08)]" />
      <div className="pointer-events-none absolute -top-1/3 -left-1/2 w-[160%] h-1/2 rotate-[-18deg] bg-gradient-to-b from-white/15 to-transparent" />

      {/* Katta play tugmasi (pauza yoki reduced-motion holatida) */}
      <AnimatePresence>
        {!playing && (
          <motion.button
            key="big-play"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onClick={togglePlay}
            aria-label={t.play}
            className="absolute inset-0 m-auto w-20 h-20 rounded-full flex items-center justify-center text-white bg-white/25 backdrop-blur-xl border border-white/60 shadow-[0_0_50px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.8)] cursor-pointer"
          >
            <Play size={30} className="relative ml-1" fill="currentColor" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* "Ovozni yoqing" maslahati */}
      <AnimatePresence>
        {playing && muted && !hintSeen && (
          <motion.button
            key="hint"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ delay: 1.6, duration: 0.5 }}
            onClick={toggleSound}
            className="absolute top-4 right-4 flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-full text-[11px] font-bold text-white bg-slate-900/45 backdrop-blur-xl border border-white/40 shadow-lg cursor-pointer hover:bg-slate-900/60 transition-colors"
          >
            <VolumeX size={14} /> {t.tapForSound}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Pastki boshqaruv paneli */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent">
        <div className="flex items-center gap-2.5 sm:opacity-0 sm:translate-y-2 sm:group-hover/video:opacity-100 sm:group-hover/video:translate-y-0 sm:focus-within:opacity-100 sm:focus-within:translate-y-0 transition-all duration-500">
          <button onClick={togglePlay} aria-label={playing ? t.pause : t.play} className={ctrlBtn}>
            {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} className="ml-0.5" fill="currentColor" />}
          </button>
          <button ref={soundBtn} onClick={toggleSound} aria-label={muted ? t.soundOn : t.soundOff} aria-pressed={!muted} className={ctrlBtn}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <div
            role="slider"
            aria-label={t.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            tabIndex={0}
            onPointerDown={seek}
            onKeyDown={(e) => {
              const v = ref.current;
              if (!v) return;
              if (e.key === 'ArrowRight') v.currentTime = Math.min(v.currentTime + 5, v.duration || 0);
              if (e.key === 'ArrowLeft') v.currentTime = Math.max(v.currentTime - 5, 0);
            }}
            className="flex-1 py-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-full"
          >
            <div className="h-1.5 rounded-full bg-white/30 backdrop-blur overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400 shadow-[0_0_12px_rgba(167,139,250,0.9)]"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroVideo;
