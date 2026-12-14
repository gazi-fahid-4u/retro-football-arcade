import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Ticker from './components/Ticker';
import Navbar, { type View } from './components/Navbar';
import MatchRadar from './components/MatchRadar';
import LeagueTable from './components/LeagueTable';
import StickerAlbum from './components/StickerAlbum';
import PenaltyGame from './components/PenaltyGame';
import { FIXTURES } from './data/teams';
import { sound } from './lib/sound';

const SECTION_TINT: Record<View, string> = {
  matchday: 'from-[#246A55] via-[#1B4D3E] to-[#123B2F]',
  league: 'from-[#123B2F] via-[#1B4D3E] to-[#0f3327]',
  album: 'from-[#1B4D3E] via-[#16463a] to-[#0d2a21]',
  penalty: 'from-[#123B2F] via-[#1B4D3E] to-[#0a2018]',
};

export default function App() {
  const [view, setView] = useState<View>('matchday');
  const [muted, setMuted] = useState(false);
  const [crt, setCrt] = useState(true);

  /* The Web Audio context needs one user gesture before it can make sound. */
  useEffect(() => {
    const unlock = () => sound.init();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  return (
    <div className="relative min-h-screen bg-turf-dark">
      {/* turf texture */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.05)_0_40px,transparent_40px_80px),radial-gradient(circle_at_20%_0%,rgba(242,193,78,0.08),transparent_45%),radial-gradient(circle_at_85%_30%,rgba(13,27,42,0.5),transparent_55%)]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Ticker />
        <Navbar
          view={view}
          onChange={setView}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          crt={crt}
          onToggleCrt={() => setCrt((c) => !c)}
        />

        <main
          className={`flex-1 bg-gradient-to-b ${SECTION_TINT[view]} transition-colors duration-500`}
        >
          <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-5 sm:py-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                {view === 'matchday' && (
                  <div className="space-y-5">
                    <PageIntro
                      kicker="MATCHDAY · ROUND 25"
                      title="LIVE FROM THE IRON YARD"
                      body="Twenty-two pixel pros, one ball, and a radar that never blinks. Follow the title race in real time."
                    />
                    <MatchRadar />
                    <ScoresStrip />
                  </div>
                )}
                {view === 'league' && (
                  <div className="space-y-5">
                    <PageIntro
                      kicker="TELETEXT PAGE 302"
                      title="THE SUPER LEAGUE TABLE"
                      body="Ten clubs. Twenty-six games. No goal-line technology, just a chalk line and a firm decision."
                    />
                    <LeagueTable />
                  </div>
                )}
                {view === 'album' && (
                  <div className="space-y-5">
                    <PageIntro
                      kicker="PANINI '94 · SERIES A"
                      title="THE STICKER ALBUM"
                      body="Peel, stick, swap. Twelve shiny squad stickers with the full 16-bit stat sheet on the back."
                    />
                    <StickerAlbum />
                  </div>
                )}
                {view === 'penalty' && (
                  <div className="space-y-5">
                    <PageIntro
                      kicker="ARCADE MODE · 1 PLAYER"
                      title="94' PENALTY SHOOTOUT"
                      body="Five kicks. Six zones. One very confident keeper in a green jersey. Score four to lift the cup."
                    />
                    <PenaltyGame />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <Footer crt={crt} />
      </div>

      {/* CRT scanline overlay */}
      <AnimatePresence>
        {crt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40"
          >
            <div className="absolute inset-0 crt-overlay" />
            <div className="absolute inset-0 crt-vignette" />
            <div className="absolute inset-x-0 top-0 h-16 animate-[crt_6s_linear_infinite] bg-[linear-gradient(180deg,rgba(244,241,222,0.06),transparent)]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PageIntro({ kicker, title, body }: { kicker: string; title: string; body: string }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-pixel text-[7px] text-gold/80 sm:text-[8px]">{kicker}</p>
        <h1 className="mt-2 font-pixel text-[13px] leading-relaxed text-chalk sm:text-lg">
          {title}
        </h1>
        <p className="mt-2 max-w-xl font-mono text-[12px] leading-relaxed text-chalk/50">
          {body}
        </p>
      </div>
      <div className="hidden shrink-0 items-center gap-2 border-4 border-navy bg-navy/60 px-3 py-2 sm:flex">
        <span className="h-2 w-2 animate-pulse bg-redcard" />
        <span className="font-pixel text-[7px] text-chalk/60">LIVE DATA FEED</span>
      </div>
    </div>
  );
}

function ScoresStrip() {
  return (
    <section className="pixel-panel bg-navy">
      <div className="flex items-center justify-between border-b-4 border-navy bg-[#152A3C] px-3 py-2">
        <h2 className="font-pixel text-[8px] text-chalk sm:text-[9px]">AROUND THE GROUNDS</h2>
        <p className="font-mono text-[10px] uppercase tracking-widest text-chalk/40">
          Saturday 15:00
        </p>
      </div>
      <div className="grid grid-cols-1 divide-y-2 divide-navy sm:grid-cols-2 sm:divide-y-0">
        {FIXTURES.slice(0, 6).map((f) => (
          <div
            key={`${f.home}-${f.away}`}
            className="flex items-center justify-between gap-3 border-b-2 border-navy/60 px-3 py-2 font-mono text-[12px] odd:bg-[#0A1A28] even:bg-[#0c2133] sm:odd:bg-transparent sm:even:bg-transparent sm:border-r-2 sm:[&:nth-child(2n)]:border-r-0"
          >
            <span className="truncate text-chalk/80">
              {f.home} <span className="text-chalk/30">v</span> {f.away}
            </span>
            <span className="flex items-center gap-2">
              <span className="font-bold text-gold">{f.score}</span>
              <span
                className={`w-8 text-right text-[10px] uppercase ${
                  f.live ? 'text-redcard' : 'text-chalk/35'
                }`}
              >
                {f.minute}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer({ crt }: { crt: boolean }) {
  return (
    <footer className="relative z-10 border-t-4 border-navy bg-[#07131f]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-pixel text-[9px] text-gold">SUPER STRIKER '94</p>
          <p className="mt-2 max-w-md font-mono text-[11px] leading-relaxed text-chalk/40">
            A fan-made tribute to 16-bit arcade football and Panini sticker albums. Every
            player, club and scoreline here is invented.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-chalk/35">
          <span>© 1994–2026 NORTHFIELD SOFT</span>
          <span className="hidden h-3 w-px bg-chalk/20 sm:block" />
          <span className={crt ? 'text-gold/70' : ''}>CRT {crt ? 'ON' : 'OFF'}</span>
          <span className="blink text-redcard">INSERT COIN</span>
        </div>
      </div>
    </footer>
  );
}
