import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Crest from './Crest';
import PixelKit from './PixelKit';
import { teamById } from '../data/teams';
import {
  LIVE_COMMENTARY,
  OPENING_COMMENTARY,
  type CommentLine,
} from '../data/commentary';
import { sound } from '../lib/sound';

type Role = 'GK' | 'DEF' | 'MID' | 'FWD';

interface Slot {
  x: number;
  y: number;
  role: Role;
  side: 'home' | 'away';
  spd: number;
  ph: number;
}

const HOME_SLOTS: Array<{ x: number; y: number; role: Role }> = [
  { x: 6, y: 50, role: 'GK' },
  { x: 20, y: 16, role: 'DEF' },
  { x: 18, y: 39, role: 'DEF' },
  { x: 18, y: 61, role: 'DEF' },
  { x: 20, y: 84, role: 'DEF' },
  { x: 36, y: 14, role: 'MID' },
  { x: 34, y: 38, role: 'MID' },
  { x: 34, y: 63, role: 'MID' },
  { x: 36, y: 87, role: 'MID' },
  { x: 46, y: 40, role: 'FWD' },
  { x: 46, y: 62, role: 'FWD' },
];

const PLAYERS: Slot[] = [
  ...HOME_SLOTS.map((s, i) => ({
    ...s,
    side: 'home' as const,
    spd: 0.55 + ((i * 7) % 5) * 0.12,
    ph: i * 1.31,
  })),
  ...HOME_SLOTS.map((s, i) => ({
    ...s,
    x: 100 - s.x,
    side: 'away' as const,
    spd: 0.6 + ((i * 5) % 6) * 0.1,
    ph: i * 2.03 + 0.9,
  })),
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TONE_COLOR: Record<string, string> = {
  goal: 'text-gold',
  chance: 'text-chalk',
  foul: 'text-redcard',
  info: 'text-chalk/55',
};

export default function MatchRadar() {
  const home = teamById('northfield');
  const away = teamById('riverport');

  const [minute, setMinute] = useState(62);
  const [status, setStatus] = useState<'LIVE' | 'FT'>('LIVE');
  const [score, setScore] = useState({ home: 2, away: 1 });
  const [log, setLog] = useState<CommentLine[]>(OPENING_COMMENTARY);

  const dotEls = useRef<Array<HTMLDivElement | null>>([]);
  const ballEl = useRef<HTMLDivElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const commentId = useRef(100);
  const commentIndex = useRef(0);
  const minuteRef = useRef(minute);
  const goalSoundLock = useRef(0);

  /* ---- 22 dots + ball: imperative rAF loop (no re-renders) ---- */
  useEffect(() => {
    const pos = PLAYERS.map((p) => ({ x: p.x, y: p.y }));
    let raf = 0;
    let last = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 32) return; // ~30fps is plenty and keeps it cheap
      last = now;
      const t = now / 1000;

      const bx = 50 + 24 * Math.sin(t * 0.29) * Math.cos(t * 0.17 + 0.4);
      const by = 50 + 27 * Math.sin(t * 0.41 + 1.3);

      if (ballEl.current) {
        ballEl.current.style.left = `${bx}%`;
        ballEl.current.style.top = `${by}%`;
      }

      PLAYERS.forEach((p, i) => {
        const el = dotEls.current[i];
        if (!el) return;
        const amp = p.role === 'GK' ? 1.4 : p.role === 'DEF' ? 3.2 : 4.6;
        const ox = Math.sin(t * p.spd + p.ph) * amp * 1.7;
        const oy = Math.cos(t * p.spd * 0.79 + p.ph * 1.4) * amp;
        const dx = bx - p.x;
        const dy = by - p.y;
        const dist = Math.hypot(dx, dy);
        const pull =
          Math.max(0, 1 - dist / 58) *
          (p.role === 'GK' ? 0.08 : p.role === 'DEF' ? 0.26 : p.role === 'MID' ? 0.34 : 0.46);

        let tx = p.x + ox + dx * pull;
        let ty = p.y + oy + dy * pull;
        if (p.role === 'GK') {
          tx = p.side === 'home' ? clamp(tx, 3.5, 10) : clamp(tx, 90, 96.5);
          ty = clamp(ty, 34, 66);
        } else {
          tx = clamp(tx, 4, 96);
          ty = clamp(ty, 5, 95);
        }

        pos[i].x += (tx - pos[i].x) * 0.07;
        pos[i].y += (ty - pos[i].y) * 0.07;
        el.style.left = `${pos[i].x}%`;
        el.style.top = `${pos[i].y}%`;
      });
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* ---- match clock ---- */
  useEffect(() => {
    if (status === 'FT') return;
    const id = setInterval(() => {
      setMinute((m) => Math.min(90, m + 1));
    }, 1500);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (minute < 90 || status === 'FT') return;
    setStatus('FT');
    sound.whistle();
    const id = setTimeout(() => {
      setMinute(62);
      setStatus('LIVE');
      setScore({ home: 2, away: 1 });
      setLog(OPENING_COMMENTARY);
    }, 7000);
    return () => clearTimeout(id);
  }, [minute, status]);

  useEffect(() => {
    minuteRef.current = minute;
  }, [minute]);

  /* ---- rolling commentary ---- */
  useEffect(() => {
    if (status === 'FT') return;
    const id = setInterval(() => {
      const item = LIVE_COMMENTARY[commentIndex.current % LIVE_COMMENTARY.length];
      commentIndex.current += 1;
      const entry: CommentLine = {
        id: commentId.current++,
        minute: Math.min(90, minuteRef.current),
        text: item.text,
        tone: item.tone,
      };
      setLog((prev) => [...prev.slice(-6), entry]);
      if (item.tone === 'goal') {
        // keep the scoreboard finite so the radar never drifts into double figures
        setScore((s) => {
          if (s.home + s.away >= 7) return s;
          return item.text.includes('KANE') || item.text.includes('DOS SANTOS')
            ? { ...s, home: s.home + 1 }
            : { ...s, away: s.away + 1 };
        });
        if (Date.now() - goalSoundLock.current > 4000) {
          goalSoundLock.current = Date.now();
          sound.goal();
        }
      }
    }, 6200);
    return () => clearInterval(id);
    // minute is read through a ref so the interval is not restarted every second
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  return (
    <div className="space-y-5">
      {/* ---------------- MATCH OF THE WEEK BANNER ---------------- */}
      <section
        aria-label="Match of the week"
        className="pixel-panel relative overflow-hidden bg-navy"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-navy bg-gold px-4 py-2 text-navy">
          <p className="font-pixel text-[9px] sm:text-[11px]">★ MATCH OF THE WEEK ★</p>
          <p className="font-pixel text-[8px] sm:text-[9px]">ROUND 25 · SUN 15:00</p>
        </div>

        <div className="relative grid gap-4 bg-[linear-gradient(160deg,#152A3C_0%,#0D1B2A_55%,#0a1622_100%)] p-4 sm:p-6 md:grid-cols-[1fr_auto_1fr] md:items-center">
          {[...Array(18)].map((_, i) => (
            <span
              key={i}
              className="pointer-events-none absolute h-1 w-1 bg-chalk/10"
              style={{ left: `${(i * 37) % 97}%`, top: `${(i * 53) % 92}%` }}
            />
          ))}

          <TeamBlock side="home" id="northfield" />

          <div className="order-first flex flex-col items-center gap-3 md:order-none">
            <div className="flex items-center gap-3 sm:gap-5">
              <span className="font-pixel text-3xl text-chalk sm:text-5xl">{score.home}</span>
              <span className="font-pixel text-lg text-gold sm:text-2xl">:</span>
              <span className="font-pixel text-3xl text-chalk sm:text-5xl">{score.away}</span>
            </div>
            <div className="flex items-center gap-2">
              {status === 'LIVE' ? (
                <span className="flex items-center gap-2 border-4 border-navy bg-redcard px-3 py-1.5 font-pixel text-[9px] text-chalk shadow-[3px_3px_0px_#06101a]">
                  <span className="blink h-2 w-2 bg-chalk" />
                  LIVE {minute}'
                </span>
              ) : (
                <span className="border-4 border-navy bg-chalk px-3 py-1.5 font-pixel text-[9px] text-navy shadow-[3px_3px_0px_#06101a]">
                  FULL TIME
                </span>
              )}
            </div>
            <p className="text-center text-[11px] uppercase tracking-widest text-chalk/50">
              {home.ground} · Att. 24,118
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  sound.whistle();
                  sound.kick();
                }}
                className="pixel-btn bg-gold px-3 py-2 text-[8px] text-navy hover:bg-[#ffd166]"
              >
                KICK OFF
              </button>
              <button
                onClick={() => sound.blip()}
                className="pixel-btn bg-turf-light px-3 py-2 text-[8px] text-chalk hover:bg-[#2c7d64]"
              >
                STATS
              </button>
            </div>
          </div>

          <TeamBlock side="away" id="riverport" />
        </div>

        {/* match stats strip */}
        <div className="grid grid-cols-1 divide-y-4 divide-navy border-t-4 border-navy bg-[#0a1622] font-mono text-[11px] sm:grid-cols-3 sm:divide-x-4 sm:divide-y-0">
          <StatBar label="POSSESSION" home={58} away={42} />
          <StatBar label="SHOTS ON TARGET" home={14} away={9} />
          <StatBar label="CORNERS" home={6} away={4} />
        </div>
      </section>

      {/* ---------------- PITCH RADAR ---------------- */}
      <section aria-label="Live tactical radar" className="pixel-panel bg-navy">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-navy bg-[#152A3C] px-4 py-2">
          <h2 className="font-pixel text-[9px] text-chalk sm:text-[11px]">
            ▲ TACTICAL RADAR
          </h2>
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-chalk/60">
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 bg-[#D9381E]" /> {home.code}
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 bg-[#F2C14E]" /> {away.code}
            </span>
            <span className="hidden sm:inline">4-4-2 · HIGH PRESS</span>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <div className="relative w-full overflow-hidden border-4 border-navy bg-turf-light">
            {/* mown stripes */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#246A55_0_8%,#1B4D3E_8%_16%)]" />
            <div className="relative aspect-[100/64] w-full">
              <svg
                viewBox="0 0 100 64"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <g
                  fill="none"
                  stroke="#F4F1DE"
                  strokeOpacity="0.72"
                  strokeWidth="0.5"
                  vectorEffect="non-scaling-stroke"
                >
                  <rect x="2" y="2" width="96" height="60" />
                  <line x1="50" y1="2" x2="50" y2="62" />
                  <circle cx="50" cy="32" r="9" />
                  <circle cx="50" cy="32" r="0.4" fill="#F4F1DE" stroke="none" />
                  <rect x="2" y="15" width="14" height="34" />
                  <rect x="84" y="15" width="14" height="34" />
                  <rect x="2" y="24" width="6" height="16" />
                  <rect x="92" y="24" width="6" height="16" />
                  <circle cx="13" cy="32" r="0.4" fill="#F4F1DE" stroke="none" />
                  <circle cx="87" cy="32" r="0.4" fill="#F4F1DE" stroke="none" />
                  <path d="M2 6 A4 4 0 0 0 6 2" />
                  <path d="M98 6 A4 4 0 0 1 94 2" />
                  <path d="M2 58 A4 4 0 0 1 6 62" />
                  <path d="M98 58 A4 4 0 0 0 94 62" />
                </g>
              </svg>

              {/* players */}
              {PLAYERS.map((p, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    dotEls.current[i] = el;
                  }}
                  className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 border-2 border-navy sm:h-3 sm:w-3"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    background: p.side === 'home' ? '#D9381E' : '#F2C14E',
                    boxShadow: '1px 1px 0 rgba(13,27,42,0.6)',
                  }}
                  aria-hidden="true"
                />
              ))}

              {/* ball */}
              <div
                ref={ballEl}
                className="absolute z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 border-2 border-navy bg-chalk sm:h-3.5 sm:w-3.5"
                style={{ left: '50%', top: '50%' }}
                aria-hidden="true"
              >
                <span className="absolute inset-[3px] bg-navy" />
              </div>

              {/* radar sweep */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_45%,rgba(13,27,42,0.35)_100%)]" />
            </div>
          </div>

          {/* commentary log */}
          <div className="mt-3 border-4 border-navy bg-[#07131f]">
            <div className="flex items-center justify-between border-b-4 border-navy bg-[#0f2233] px-3 py-1.5">
              <p className="font-pixel text-[8px] text-gold">LIVE COMMENTARY</p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-chalk/40">
                RADIO 94.2 FM
              </p>
            </div>
            <div
              ref={logRef}
              className="h-[168px] space-y-1.5 overflow-y-auto p-3 font-mono text-[12px] leading-snug sm:text-[13px]"
              aria-live="polite"
            >
              <AnimatePresence initial={false}>
                {log.map((line) => (
                  <motion.p
                    key={line.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className={TONE_COLOR[line.tone]}
                  >
                    <span className="mr-2 text-gold/80">{line.minute}'</span>
                    {line.tone === 'goal' && <span className="mr-1">⚽</span>}
                    {line.text}
                  </motion.p>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function TeamBlock({ id, side }: { id: string; side: 'home' | 'away' }) {
  const team = teamById(id);
  return (
    <div
      className={`flex items-center gap-4 ${
        side === 'away' ? 'md:flex-row-reverse md:text-right' : ''
      }`}
    >
      <div className="relative shrink-0 border-4 border-navy bg-[#0a1622] p-1 shadow-[4px_4px_0px_#06101a]">
        <Crest
          shape={team.crest.shape}
          motif={team.crest.motif}
          primary={team.primary}
          secondary={team.secondary}
          accent={team.accent}
          className="h-16 w-16 sm:h-20 sm:w-20"
          title={`${team.name} crest`}
        />
      </div>
      <div className={`flex flex-col gap-1 ${side === 'away' ? 'md:items-end' : ''}`}>
        <p className="font-pixel text-[9px] leading-relaxed text-chalk sm:text-[11px]">
          {team.code}
        </p>
        <h3 className="font-pixel text-[10px] leading-relaxed text-gold sm:text-xs">
          {team.name.toUpperCase()}
        </h3>
        <p className="font-mono text-[11px] text-chalk/50">
          {team.nickname} · est. {team.founded}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <PixelKit
            primary={team.primary}
            secondary={team.secondary}
            accent={team.accent}
            pattern={team.kit}
            className="h-12 w-10 border-2 border-navy bg-[#1E3A52] p-0.5"
          />
          <span className="font-mono text-[10px] uppercase tracking-widest text-chalk/40">
            Home kit
          </span>
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, home, away }: { label: string; home: number; away: number }) {
  const total = home + away || 1;
  return (
    <div className="px-3 py-2">
      <p className="text-center text-[9px] uppercase tracking-widest text-chalk/40">{label}</p>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="w-6 text-right font-bold text-chalk">{home}</span>
        <div className="flex h-2.5 flex-1 overflow-hidden border-2 border-navy bg-[#1B4D3E]">
          <div className="h-full bg-redcard" style={{ width: `${(home / total) * 100}%` }} />
          <div className="h-full bg-gold" style={{ width: `${(away / total) * 100}%` }} />
        </div>
        <span className="w-6 font-bold text-chalk">{away}</span>
      </div>
    </div>
  );
}
