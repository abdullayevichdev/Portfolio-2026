import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  User, Phone, MessageSquare, Send, Check, Loader2, ShieldCheck, Clock, Sparkles,
  AlertCircle, RotateCcw, X, FileText, Lock, ArrowUpRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations/translations';
import { SectionHeading, FadeUp } from './Animations';
import { SOCIALS } from '../data/socials';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Field = 'name' | 'phone' | 'consent';
type PolicyTab = 'privacy' | 'terms';

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_MESSAGE = 500;

// "901234567" -> "90 123 45 67"
const formatPhone = (digits: string) => {
  const d = digits.slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return parts.join(' ');
};

/* ---------- Liquid glass input wrapper ---------- */
const GlassField: React.FC<{
  label: string;
  hint?: string;
  icon: React.ReactNode;
  focused: boolean;
  valid: boolean;
  error?: string;
  shakeKey: number;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, hint, icon, focused, valid, error, shakeKey, htmlFor, children, className = '' }) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="flex items-center justify-between mb-2 px-1">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {hint && <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{hint}</span>}
    </label>
    <motion.div
      key={shakeKey}
      animate={shakeKey ? { x: [0, -9, 8, -6, 5, -2, 0] } : undefined}
      transition={{ duration: 0.5 }}
      className={`lead-field relative rounded-2xl ${focused ? 'is-focused' : ''} ${error ? 'is-error' : ''}`}
    >
      <span className={`absolute left-4 top-[1.15rem] transition-colors duration-300 ${error ? 'text-rose-500' : focused ? 'text-sky-500' : 'text-slate-400'}`}>
        {icon}
      </span>
      {children}
      <AnimatePresence>
        {valid && !error && (
          <motion.span
            initial={{ scale: 0, opacity: 0, rotate: -90 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="absolute right-3.5 top-3.5 w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.55)]"
          >
            <Check size={15} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
      {/* Flowing glow underline */}
      <motion.span
        aria-hidden
        initial={false}
        animate={{ scaleX: focused ? 1 : 0, opacity: focused ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="absolute left-6 right-6 -bottom-px h-[2px] rounded-full origin-center bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500 shadow-[0_0_14px_rgba(139,92,246,0.8)]"
      />
    </motion.div>
    <AnimatePresence initial={false}>
      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="flex items-center gap-1.5 text-[13px] text-rose-500 font-medium px-1 pt-2"
          role="alert"
        >
          <AlertCircle size={14} /> {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

/* ---------- Animated liquid checkbox ---------- */
const LiquidCheckbox: React.FC<{ checked: boolean; onChange: (v: boolean) => void; id: string; invalid: boolean; describedBy?: string }> = ({ checked, onChange, id, invalid, describedBy }) => (
  <span className="relative inline-flex shrink-0 mt-0.5">
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      className="peer absolute inset-0 opacity-0 cursor-pointer z-10"
    />
    <motion.span
      animate={{ scale: checked ? [1, 0.82, 1.08, 1] : 1 }}
      transition={{ duration: 0.45 }}
      className={`w-7 h-7 rounded-[0.6rem] flex items-center justify-center border transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-400 peer-focus-visible:ring-offset-2 ${
        checked
          ? 'bg-gradient-to-br from-sky-400 via-violet-500 to-pink-500 border-white/80 shadow-[0_0_20px_rgba(139,92,246,0.6),inset_0_1px_0_rgba(255,255,255,0.6)]'
          : invalid
            ? 'glass-pill !border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.35)]'
            : 'glass-pill'
      }`}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.35, ease: 'easeOut', delay: checked ? 0.08 : 0 }}
        />
      </svg>
    </motion.span>
  </span>
);

/* ---------- Policy modal (our own privacy policy & terms) ---------- */
const PolicyModal: React.FC<{
  open: PolicyTab | null;
  onClose: () => void;
  onAccept: () => void;
  onTab: (t: PolicyTab) => void;
}> = ({ open, onClose, onAccept, onTab }) => {
  const { language } = useLanguage();
  const t = translations[language].lead.policy;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  const sections = open === 'terms' ? t.terms : t.privacy;

  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-md" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-title"
            initial={{ y: 60, scale: 0.96, opacity: 0, filter: 'blur(10px)' }}
            animate={{ y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: 40, scale: 0.97, opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.5, ease: EASE }}
            className="glass-card relative w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-[2rem] sm:rounded-[2rem] overflow-hidden !bg-white/70"
          >
            <div className="glow-ring inset-0 rounded-[inherit] opacity-60"></div>
            {/* Header */}
            <div className="relative flex items-center justify-between gap-4 px-6 sm:px-8 pt-6 pb-4">
              <div className="glass-pill relative flex p-1 rounded-full">
                {(['privacy', 'terms'] as PolicyTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => onTab(tab)}
                    className={`relative px-4 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${open === tab ? 'text-white' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    {open === tab && (
                      <motion.span
                        layoutId="policy-tab"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500 shadow-[0_0_18px_rgba(139,92,246,0.55)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative flex items-center gap-1.5">
                      {tab === 'privacy' ? <Lock size={14} /> : <FileText size={14} />}
                      {tab === 'privacy' ? t.privacyTitle : t.termsTitle}
                    </span>
                  </button>
                ))}
              </div>
              <button
                ref={closeRef}
                onClick={onClose}
                aria-label={t.close}
                className="glass-pill w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 hover:rotate-90 transition-all duration-300 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="relative overflow-y-auto px-6 sm:px-8 pb-4">
              <h3 id="policy-title" className="text-2xl font-extrabold text-slate-900">
                {open === 'terms' ? t.termsTitle : t.privacyTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-1 mb-5">{t.updated}</p>
              <AnimatePresence mode="wait">
                <motion.ol
                  key={open}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="space-y-3"
                >
                  {sections.map((s, i) => (
                    <li key={s.h} className="rounded-2xl bg-white/50 border border-white/80 p-4 shadow-[inset_0_1px_0_#fff]">
                      <p className="font-bold text-slate-800 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 text-sky-600 text-xs font-black flex items-center justify-center">{i + 1}</span>
                        {s.h}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1.5 pl-8">{s.p}</p>
                    </li>
                  ))}
                </motion.ol>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="relative px-6 sm:px-8 py-5 border-t border-white/70 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button onClick={onClose} className="glass-pill px-6 py-3 rounded-xl font-bold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer">
                {t.close}
              </button>
              <button onClick={onAccept} className="btn-glow px-6 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.02] active:scale-95">
                <Check size={18} strokeWidth={3} /> {t.accept}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

/* ---------- Success burst ---------- */
const SuccessBurst: React.FC = () => {
  const reduce = useReducedMotion();
  const particles = useMemo(
    () => Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 90 + (i % 3) * 30;
      return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, c: ['#38bdf8', '#8b5cf6', '#f472b6', '#2dd4bf'][i % 4], s: 6 + (i % 3) * 3 };
    }),
    []
  );
  if (reduce) return null;
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center" aria-hidden>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ width: p.s, height: p.s, background: p.c, boxShadow: `0 0 12px ${p.c}` }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 1.2, delay: 0.25, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
};

/* ================= Main section ================= */
const LeadForm: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language].lead;
  const uid = useId();

  const [topic, setTopic] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(''); // only 9 digits
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [focus, setFocus] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<Field, boolean>>({ name: false, phone: false, consent: false });
  const [shake, setShake] = useState<Record<Field, number>>({ name: 0, phone: 0, consent: 0 });
  const [status, setStatus] = useState<Status>('idle');
  const [policy, setPolicy] = useState<PolicyTab | null>(null);

  const valid = {
    name: name.trim().length >= 2,
    phone: phone.length === 9,
    consent,
  };
  const errors: Partial<Record<Field, string>> = {
    name: touched.name && !valid.name ? t.errors.name : undefined,
    phone: touched.phone && !valid.phone ? t.errors.phone : undefined,
    consent: touched.consent && !valid.consent ? t.errors.consent : undefined,
  };

  // Card tilt + spotlight following pointer
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [3, -3]), { stiffness: 150, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-3, 3]), { stiffness: 150, damping: 20 });
  const onCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onCardLeave = () => { mx.set(0.5); my.set(0.5); };

  const reset = () => {
    setTopic(null); setName(''); setPhone(''); setMessage(''); setConsent(false);
    setTouched({ name: false, phone: false, consent: false });
    setStatus('idle');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setTouched({ name: true, phone: true, consent: true });
    const bad = (Object.keys(valid) as Field[]).filter((k) => !valid[k]);
    if (bad.length) {
      setShake((s) => {
        const next = { ...s };
        bad.forEach((k) => { next[k] = s[k] + 1; });
        return next;
      });
      document.getElementById(`${uid}-${bad[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: `+998${phone}`,
          topic: topic !== null ? t.topics[topic] : '',
          message: message.trim(),
          consent: true,
          website,
          lang: language,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const inputBase =
    'w-full bg-transparent pl-12 pr-12 py-4 text-[15px] text-slate-800 placeholder-slate-400 focus:outline-none rounded-2xl';

  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <SectionHeading tag={t.tag} title={t.title} subtitle={t.subtitle} icon={<Send size={12} />} />

        <FadeUp>
          <div className="perspective-1000 max-w-6xl mx-auto">
            <motion.div
              onPointerMove={onCardMove}
              onPointerLeave={onCardLeave}
              style={{ rotateX: rx, rotateY: ry }}
              className="relative rounded-[2.25rem] sm:rounded-[2.75rem]"
            >
              {/* Outer glow + rotating ring */}
              <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-tr from-sky-400/30 via-violet-500/25 to-pink-500/30 blur-3xl opacity-80 animate-pulse-slow pointer-events-none" />
              <div className="glow-ring -inset-[2px] rounded-[2.35rem] sm:rounded-[2.85rem]" />
              <div className="glow-ring -inset-[2px] rounded-[2.35rem] sm:rounded-[2.85rem] blur-lg opacity-60" />

              <div className="glass-card relative rounded-[2.25rem] sm:rounded-[2.75rem] overflow-hidden grid lg:grid-cols-[0.85fr_1.15fr]">
                {/* ---------- Left info panel ---------- */}
                <div className="relative p-7 sm:p-10 lg:p-12 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/60">
                  <div className="lead-blob absolute -top-24 -left-20 w-72 h-72 bg-sky-400/35" />
                  <div className="lead-blob absolute -bottom-28 -right-16 w-80 h-80 bg-pink-400/30 [animation-delay:-6s]" />
                  <div className="lead-blob absolute top-1/3 left-1/3 w-52 h-52 bg-violet-400/25 [animation-delay:-11s]" />

                  <div className="relative">
                    <motion.div
                      animate={{ rotate: [0, 8, -6, 0], y: [0, -6, 0] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-16 h-16 rounded-2xl glass-pill flex items-center justify-center mb-7 shadow-[0_0_35px_rgba(139,92,246,0.35)]"
                    >
                      <Sparkles className="text-violet-500" size={28} />
                    </motion.div>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">{t.panelTitle}</h3>
                    <p className="text-slate-600 leading-relaxed mb-8">{t.panelDesc}</p>

                    <ul className="space-y-3 mb-10">
                      {t.perks.map((perk, i) => {
                        const Icon = [Clock, Sparkles, ShieldCheck][i] || Check;
                        return (
                          <motion.li
                            key={perk}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: EASE }}
                            className="flex items-center gap-3 glass-pill rounded-2xl px-4 py-3"
                          >
                            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 text-white flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.5)] shrink-0">
                              <Icon size={17} />
                            </span>
                            <span className="text-sm font-semibold text-slate-700">{perk}</span>
                          </motion.li>
                        );
                      })}
                    </ul>

                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">{t.orDirect}</p>
                    <div className="flex flex-wrap gap-3">
                      <a href="tel:+998933223580" className="group glass-pill rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-600 hover:shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-all">
                        <Phone size={15} /> +998 93 322 35 80
                      </a>
                      <a href={SOCIALS.telegram} target="_blank" rel="noopener noreferrer" className="group glass-pill rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-600 hover:shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-all">
                        <Send size={15} /> Telegram
                        <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* ---------- Right: form / success ---------- */}
                <div className="relative p-6 sm:p-10 lg:p-12 min-h-[560px]">
                  <AnimatePresence mode="wait">
                    {status === 'success' ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.92, filter: 'blur(12px)' }}
                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
                        transition={{ duration: 0.6, ease: EASE }}
                        className="relative h-full min-h-[480px] flex flex-col items-center justify-center text-center"
                        role="status"
                        aria-live="polite"
                      >
                        <SuccessBurst />
                        <div className="relative mb-8">
                          <motion.div
                            className="absolute -inset-6 rounded-full bg-gradient-to-tr from-emerald-400/40 via-sky-400/30 to-violet-500/40 blur-2xl"
                            animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                            transition={{ duration: 3, repeat: Infinity }}
                          />
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
                            className="relative w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.55),inset_0_2px_0_rgba(255,255,255,0.6)]"
                          >
                            <svg viewBox="0 0 24 24" className="w-14 h-14" fill="none" stroke="white" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
                              <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.45, ease: 'easeOut' }} />
                            </svg>
                          </motion.div>
                        </div>
                        <motion.h3 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-3xl font-extrabold text-shimmer mb-3">
                          {t.successTitle}
                        </motion.h3>
                        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="text-slate-600 mb-8 max-w-sm">
                          {t.successDesc}
                        </motion.p>
                        <motion.button
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7 }}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={reset}
                          className="glass-pill px-6 py-3 rounded-xl font-bold text-slate-700 flex items-center gap-2 cursor-pointer hover:shadow-[0_0_28px_rgba(56,189,248,0.45)]"
                        >
                          <RotateCcw size={16} /> {t.again}
                        </motion.button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        noValidate
                        onSubmit={submit}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="space-y-6"
                      >
                        {/* Honeypot (hidden from people) */}
                        <input
                          type="text"
                          name="website"
                          tabIndex={-1}
                          autoComplete="off"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          className="absolute -left-[9999px] w-px h-px opacity-0"
                          aria-hidden
                        />

                        {/* Topic chips */}
                        <div>
                          <p className="text-sm font-semibold text-slate-700 mb-3 px-1">{t.topicLabel}</p>
                          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={t.topicLabel}>
                            {t.topics.map((label, i) => {
                              const active = topic === i;
                              return (
                                <motion.button
                                  key={label}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() => setTopic(active ? null : i)}
                                  whileTap={{ scale: 0.94 }}
                                  className={`relative px-4 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-colors duration-300 ${active ? 'text-white' : 'glass-pill text-slate-600 hover:text-slate-900 hover:shadow-[0_0_20px_rgba(56,189,248,0.35)]'}`}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId="topic-pill"
                                      className="absolute inset-0 rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500 shadow-[0_0_22px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.5)]"
                                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                    />
                                  )}
                                  <span className="relative">{label}</span>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-5">
                          <GlassField
                            label={t.nameLabel}
                            icon={<User size={19} />}
                            htmlFor={`${uid}-name`}
                            focused={focus === 'name'}
                            valid={valid.name}
                            error={errors.name}
                            shakeKey={shake.name}
                          >
                            <input
                              id={`${uid}-name`}
                              type="text"
                              autoComplete="name"
                              maxLength={60}
                              value={name}
                              placeholder={t.namePlaceholder}
                              onChange={(e) => setName(e.target.value)}
                              onFocus={() => setFocus('name')}
                              onBlur={() => { setFocus(null); if (name) setTouched((s) => ({ ...s, name: true })); }}
                              aria-invalid={!!errors.name}
                              className={inputBase}
                            />
                          </GlassField>

                          <GlassField
                            label={t.phoneLabel}
                            icon={<Phone size={19} />}
                            htmlFor={`${uid}-phone`}
                            focused={focus === 'phone'}
                            valid={valid.phone}
                            error={errors.phone}
                            shakeKey={shake.phone}
                          >
                            <span className={`absolute left-12 top-1/2 -translate-y-1/2 text-[15px] font-semibold pointer-events-none transition-colors ${focus === 'phone' || phone ? 'text-slate-800' : 'text-slate-400'}`}>
                              +998
                            </span>
                            <input
                              id={`${uid}-phone`}
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel-national"
                              value={formatPhone(phone)}
                              placeholder="90 123 45 67"
                              onChange={(e) => {
                                let d = e.target.value.replace(/\D/g, '');
                                if (d.startsWith('998') && d.length > 9) d = d.slice(3);
                                setPhone(d.slice(0, 9));
                              }}
                              onFocus={() => setFocus('phone')}
                              onBlur={() => { setFocus(null); if (phone) setTouched((s) => ({ ...s, phone: true })); }}
                              aria-invalid={!!errors.phone}
                              className={`${inputBase} !pl-[5.6rem] tracking-wide`}
                            />
                          </GlassField>
                        </div>

                        <GlassField
                          label={t.messageLabel}
                          hint={t.optional}
                          icon={<MessageSquare size={19} />}
                          htmlFor={`${uid}-message`}
                          focused={focus === 'message'}
                          valid={false}
                          shakeKey={0}
                        >
                          <textarea
                            id={`${uid}-message`}
                            rows={5}
                            maxLength={MAX_MESSAGE}
                            value={message}
                            placeholder={t.messagePlaceholder}
                            onChange={(e) => setMessage(e.target.value)}
                            onFocus={() => setFocus('message')}
                            onBlur={() => setFocus(null)}
                            className={`${inputBase} resize-none !pr-5 pb-9 leading-relaxed`}
                          />
                          <div className="absolute left-12 right-5 bottom-3 flex items-center gap-3 pointer-events-none">
                            <div className="flex-1 h-1 rounded-full bg-slate-200/60 overflow-hidden">
                              <motion.div
                                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500"
                                animate={{ width: `${(message.length / MAX_MESSAGE) * 100}%` }}
                                transition={{ duration: 0.3 }}
                              />
                            </div>
                            <span className={`text-[11px] font-semibold tabular-nums ${message.length > MAX_MESSAGE * 0.9 ? 'text-pink-500' : 'text-slate-400'}`}>
                              {message.length}/{MAX_MESSAGE}
                            </span>
                          </div>
                        </GlassField>

                        {/* ---------- Consent + submit: glowing liquid bar ---------- */}
                        <motion.div
                          key={`consent-${shake.consent}`}
                          animate={shake.consent ? { x: [0, -9, 8, -6, 5, -2, 0] } : undefined}
                          transition={{ duration: 0.5 }}
                          className={`lead-consent relative rounded-[1.75rem] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 ${consent ? 'is-on' : ''} ${errors.consent ? 'is-error' : ''}`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <LiquidCheckbox
                              id={`${uid}-consent`}
                              checked={consent}
                              invalid={!!errors.consent}
                              describedBy={`${uid}-consent-text`}
                              onChange={(v) => { setConsent(v); setTouched((s) => ({ ...s, consent: true })); }}
                            />
                            <div>
                              <p id={`${uid}-consent-text`} className="text-[13.5px] leading-relaxed text-slate-600">
                                <label htmlFor={`${uid}-consent`} className="cursor-pointer">{t.consentPre}</label>
                                <button type="button" onClick={() => setPolicy('privacy')} className="font-bold text-sky-600 underline decoration-sky-300 underline-offset-[3px] hover:text-violet-600 hover:decoration-violet-400 transition-colors cursor-pointer">
                                  {t.privacyLink}
                                </button>
                                {t.consentAnd}
                                <button type="button" onClick={() => setPolicy('terms')} className="font-bold text-sky-600 underline decoration-sky-300 underline-offset-[3px] hover:text-violet-600 hover:decoration-violet-400 transition-colors cursor-pointer">
                                  {t.termsLink}
                                </button>
                                <label htmlFor={`${uid}-consent`} className="cursor-pointer">{t.consentPost}</label>
                              </p>
                              <AnimatePresence initial={false}>
                                {errors.consent && (
                                  <motion.p
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center gap-1.5 text-[13px] text-rose-500 font-medium pt-1.5"
                                    role="alert"
                                  >
                                    <AlertCircle size={14} /> {t.errors.consent}
                                  </motion.p>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>

                          <motion.button
                            type="submit"
                            disabled={status === 'sending'}
                            whileHover={status === 'sending' ? undefined : { scale: 1.04 }}
                            whileTap={status === 'sending' ? undefined : { scale: 0.96 }}
                            className="btn-glow relative shrink-0 px-7 py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-wait min-w-[200px]"
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {status === 'sending' ? (
                                <motion.span key="s" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="flex items-center gap-2.5">
                                  <Loader2 size={19} className="animate-spin" /> {t.sending}
                                </motion.span>
                              ) : (
                                <motion.span key="i" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="group flex items-center gap-2.5">
                                  {t.submit}
                                  <Send size={18} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        </motion.div>

                        <AnimatePresence>
                          {status === 'error' && (
                            <motion.div
                              initial={{ opacity: 0, y: -8, height: 0 }}
                              animate={{ opacity: 1, y: 0, height: 'auto' }}
                              exit={{ opacity: 0, y: -8, height: 0 }}
                              className="rounded-2xl border border-rose-200/80 bg-rose-50/70 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                              role="alert"
                            >
                              <p className="flex-1 flex items-start gap-2 text-sm text-rose-600">
                                <AlertCircle size={18} className="shrink-0 mt-0.5" /> {t.errors.server}
                              </p>
                              <div className="flex gap-2">
                                <button type="submit" className="glass-pill px-4 py-2 rounded-xl text-sm font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer">
                                  <RotateCcw size={14} /> {t.errors.retry}
                                </button>
                                <a href={SOCIALS.telegram} target="_blank" rel="noopener noreferrer" className="glass-pill px-4 py-2 rounded-xl text-sm font-bold text-sky-600 flex items-center gap-1.5">
                                  <Send size={14} /> Telegram
                                </a>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </FadeUp>
      </div>

      <PolicyModal
        open={policy}
        onTab={setPolicy}
        onClose={() => setPolicy(null)}
        onAccept={() => { setConsent(true); setTouched((s) => ({ ...s, consent: true })); setPolicy(null); }}
      />
    </section>
  );
};

export default LeadForm;
