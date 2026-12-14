import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { sound } from '../lib/sound';

type Row = 'top' | 'bottom';
type Result = 'goal' | 'save';
type Phase = 'aim' | 'flight' | 'result' | 'over';

interface Zone {
  id: number;
  col: number;
  row: Row;
}

const COLS = [24.7, 50, 75.3];
const ROW_Y: Record<Row, number> = { top: 30, bottom: 51 };
const ROWS: Row[] = ['top', 'bottom'];

const ZONES: Zone[] = ROWS.flatMap((row, ri) =>
  COLS.map((_, ci) => ({ id: ri * 3 + ci, col: ci, row }))
);

const ZONE_NAMES = ['TOP LEFT', 'TOP CENTRE', 'TOP RIGHT', 'BOTTOM LEFT', 'BOTTOM CENTRE', 'BOTTOM RIGHT'];

function shotPoint(zoneId: number) {
  const z = ZONES[zoneId];
  return { left: COLS[z.col], top: ROW_Y[z.row] + (z.row === 'bottom' ? 2 : -1) };
}

export default function PenaltyGame() {
  const [shots, setShots] = useState<Result[]>([]);
  const [phase, setPhase] = useState<Phase>('aim');
  const [keeperZone, setKeeperZone] = useState(4);
  const [target, setTarget] = useState<number | null>(null);
  const [last, setLast] = useState<Result | null>(null);
  const timers = useRef<number[]>([]);

  const goals = shots.filter((s) => s === 'goal').length;
  const saves = shots.filter((s) => s === 'save').length;
  const won = shots.length === 5 && goals >= 4;
  const round = Math.min(shots.length + 1, 5);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const reset = useCallback(() => {
    clearTimers();
    setShots([]);
    setPhase('aim');
    setTarget(null);
    setLast(null);
    setKeeperZone(4);
    sound.select();
  }, []);

  const shoot = (zoneId: number) => {
    if (phase !== 'aim') return;
    const kickIndex = shots.length;
    const guess = Math.floor(Math.random() * 6);
    const result: Result = guess === zoneId ? 'save' : 'goal';
    setKeeperZone(guess);
    setTarget(zoneId);
    setPhase('flight');
    sound.kick();

    timers.current.push(
      window.setTimeout(() => {
        setLast(result);
        setShots((prev) => [...prev, result]);
        setPhase('result');
        if (result === 'goal') sound.goal();
        else {
          sound.save();
          sound.whistle();
        }
      }, 520)
    );

    timers.current.push(
      window.setTimeout(() => {
        if (kickIndex + 1 >= 5) {
          setPhase('over');
          const total = goals + (result === 'goal' ? 1 : 0);
          window.setTimeout(() => (total >= 4 ? sound.fanfare() : sound.deny()), 350);
        } else {
          setPhase('aim');
          setTarget(null);
          setLast(null);
        }
      }, 1900)
    );
  };

  const keeperPos = shotPoint(keeperZone);
  const ballPos = target !== null ? shotPoint(target) : null;

  return (
    <div className="space-y-5">
      <section className="pixel-panel overflow-hidden bg-navy">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-navy bg-gold px-4 py-2 text-navy">
          <h2 className="font-pixel text-[10px] sm:text-xs">★ 94' PENALTY SHOOTOUT ★</h2>
          <p className="font-pixel text-[8px]">NORTHFIELD vs RIVERPORT</p>
        </div>

        {/* scoreboard */}
        <div className="grid grid-cols-3 divide-x-4 divide-navy border-b-4 border-navy bg-[#0A1A28] text-center">
          <div className="px-2 py-3">
            <p className="font-pixel text-[7px] text-chalk/40">YOU</p>
            <p className="mt-1 font-pixel text-xl text-gold sm:text-2xl">
              {String(goals).padStart(2, '0')}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-chalk/40">Goals</p>
          </div>
          <div className="px-2 py-3">
            <p className="font-pixel text-[7px] text-chalk/40">ROUND</p>
            <p className="mt-1 font-pixel text-xl text-chalk sm:text-2xl">
              {Math.min(shots.length + (phase === 'over' ? 0 : 1), 5)}/5
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-chalk/40">
              Need 4 to win
            </p>
          </div>
          <div className="px-2 py-3">
            <p className="font-pixel text-[7px] text-chalk/40">KEEPER</p>
            <p className="mt-1 font-pixel text-xl text-chalk sm:text-2xl">
              {String(saves).padStart(2, '0')}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-chalk/40">Saves</p>
          </div>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            {phase === 'over' ? (
              <motion.div
                key="summary"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="relative overflow-hidden bg-[linear-gradient(180deg,#152A3C,#0A1A28)] px-4 py-8 text-center"
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  {[...Array(26)].map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: -30, opacity: 1 }}
                      animate={{ y: 320, opacity: 0, rotate: 220 }}
                      transition={{
                        duration: 2.4 + (i % 5) * 0.4,
                        delay: (i % 9) * 0.13,
                        repeat: won ? Infinity : 0,
                        ease: 'linear',
                      }}
                      className="absolute block h-2.5 w-1.5"
                      style={{
                        left: `${(i * 17) % 96}%`,
                        background: won
                          ? ['#F2C14E', '#F4F1DE', '#5BD08A', '#F2725B'][i % 4]
                          : '#33475b',
                      }}
                    />
                  ))}
                </div>

                <div className="relative">
                  <Trophy won={won} />
                  <h3
                    className={`mt-4 font-pixel text-lg leading-relaxed sm:text-2xl ${
                      won ? 'text-gold' : 'text-chalk/70'
                    }`}
                  >
                    {won ? 'CHAMPION!' : 'CUP DREAM OVER'}
                  </h3>
                  <p className="mt-3 font-mono text-sm text-chalk/60">
                    {won
                      ? `You scored ${goals} of 5. The Iron Yard is on its feet.`
                      : `You scored ${goals} of 5. The keeper wins this one.`}
                  </p>

                  <div className="mx-auto mt-5 flex max-w-xs justify-center gap-2">
                    {shots.map((s, i) => (
                      <span
                        key={i}
                        className={`grid h-8 w-8 place-items-center border-4 border-navy font-pixel text-[9px] ${
                          s === 'goal' ? 'bg-[#2E9E5B] text-[#04170c]' : 'bg-redcard text-chalk'
                        }`}
                      >
                        {s === 'goal' ? '✓' : '✕'}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={reset}
                    className="pixel-btn mt-6 bg-gold px-4 py-3 text-[9px] text-navy hover:bg-[#ffd166]"
                  >
                    PLAY AGAIN
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="pitch"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3 sm:p-4"
              >
                {/* stadium night sky + pitch */}
                <div className="relative aspect-[16/11] w-full overflow-hidden border-4 border-navy bg-[linear-gradient(180deg,#0b1b29_0%,#14334a_45%,#0d1b2a_100%)] sm:aspect-[16/10]">
                  {/* crowd dots */}
                  <div className="absolute inset-x-0 top-0 h-[16%] bg-[repeating-linear-gradient(90deg,#20384d_0_3px,#132535_3px_6px)] opacity-70" />
                  {/* floodlights */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(244,241,222,0.22),transparent_55%)]" />
                  {/* turf */}
                  <div className="absolute inset-x-0 bottom-0 h-[52%] bg-[repeating-linear-gradient(90deg,#246A55_0_7%,#1B4D3E_7%_14%)]" />
                  <div className="absolute inset-x-0 bottom-0 h-[52%] border-t-4 border-chalk/40" />

                  {/* goal */}
                  <div
                    className="absolute"
                    style={{ left: '12%', right: '12%', top: '10%', height: '52%' }}
                  >
                    {/* net */}
                    <div className="absolute inset-0 border-[6px] border-chalk bg-[#0a1622]/45 shadow-[inset_0_0_0_2px_rgba(13,27,42,0.6)]">
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(244,241,222,0.13)_0_1px,transparent_1px_9px),repeating-linear-gradient(90deg,rgba(244,241,222,0.13)_0_1px,transparent_1px_9px)]" />
                    </div>

                    {/* clickable zones */}
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-2">
                      {ZONES.map((z) => (
                        <button
                          key={z.id}
                          onClick={() => shoot(z.id)}
                          disabled={phase !== 'aim'}
                          aria-label={`Shoot ${ZONE_NAMES[z.id].toLowerCase()}`}
                          className={`group relative border-2 border-chalk/15 outline-none transition-colors
                            ${
                              phase === 'aim'
                                ? 'cursor-crosshair hover:border-gold hover:bg-gold/25 focus-visible:bg-gold/30'
                                : 'cursor-default'
                            }`}
                        >
                          {phase === 'aim' && (
                            <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-50 transition-opacity group-hover:opacity-100">
                              <span className="h-2.5 w-2.5 border-2 border-gold/70 bg-gold/20" />
                            </span>
                          )}
                          <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="border-2 border-navy bg-gold px-1.5 py-1 font-pixel text-[6px] text-navy">
                              SHOOT
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* keeper */}
                    <motion.div
                      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
                      animate={{
                        left: `${keeperPos.left}%`,
                        top: `${keeperPos.top}%`,
                        rotate: phase === 'aim' ? 0 : (keeperZone % 3 - 1) * 26,
                      }}
                      transition={{ type: 'spring', stiffness: 210, damping: 16 }}
                    >
                      <Keeper diving={phase !== 'aim'} />
                    </motion.div>
                  </div>

                  {/* ball */}
                  <motion.div
                    className="pointer-events-none absolute z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 border-2 border-navy bg-chalk sm:h-6 sm:w-6"
                    animate={{
                      left: `${ballPos ? ballPos.left : 50}%`,
                      top: `${ballPos ? ballPos.top : 91}%`,
                      scale: ballPos ? 0.7 : 1,
                      rotate: ballPos ? 360 : 0,
                    }}
                    transition={{ duration: ballPos ? 0.46 : 0.25, ease: 'easeOut' }}
                  >
                    <span className="absolute inset-[30%] bg-navy" />
                    <span className="absolute inset-x-0 top-1/2 h-[2px] bg-navy/60" />
                  </motion.div>

                  {/* result toast */}
                  <AnimatePresence>
                    {phase === 'result' && last && (
                      <motion.div
                        initial={{ opacity: 0, y: -14, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`absolute inset-x-0 top-2 z-30 mx-auto w-max border-4 border-navy px-3 py-2 font-pixel text-[9px] shadow-[4px_4px_0px_#06101a] ${
                          last === 'goal' ? 'bg-gold text-navy' : 'bg-redcard text-chalk'
                        }`}
                      >
                        {last === 'goal' ? 'GOAL! TOP DRAWER!' : 'SAVED! GREAT HANDS!'}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="absolute bottom-2 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap border-2 border-navy bg-navy/80 px-2 py-1 font-pixel text-[6px] text-chalk/70 sm:text-[7px]">
                    {phase === 'aim' ? 'PICK A ZONE TO STRIKE' : phase === 'flight' ? 'THE BALL IS FLYING...' : 'NEXT TAKER STEPS UP'}
                  </div>
                </div>

                {/* round pips */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <p className="font-pixel text-[7px] text-chalk/40">PENS</p>
                    {[0, 1, 2, 3, 4].map((i) => {
                      const result = shots[i];
                      const active = i === shots.length;
                      return (
                        <span
                          key={i}
                          className={`grid h-6 w-6 place-items-center border-2 border-navy font-pixel text-[8px] ${
                            result
                              ? result === 'goal'
                                ? 'bg-[#2E9E5B] text-[#04170c]'
                                : 'bg-redcard text-chalk'
                              : active
                                ? 'bg-gold/25 text-gold'
                                : 'bg-[#0A1A28] text-chalk/25'
                          }`}
                        >
                          {result ? (result === 'goal' ? '✓' : '✕') : i + 1}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-chalk/40">
                      Round {round}
                    </p>
                    <button
                      onClick={reset}
                      className="border-4 border-navy bg-navy px-3 py-1.5 font-pixel text-[7px] text-chalk/70 shadow-[3px_3px_0px_#06101a] hover:text-chalk active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                    >
                      RESET
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <RuleCard n="1" title="PICK A ZONE" body="Six zones. Tap one to send the ball flying." />
        <RuleCard n="2" title="BEAT THE KEEPER" body="The keeper dives to a random zone. If he guesses right, he saves it." />
        <RuleCard n="3" title="SCORE 4 OF 5" body="Four goals from five kicks lifts the trophy and the champion screen." />
      </section>
    </div>
  );
}

function Keeper({ diving }: { diving: boolean }) {
  return (
    <svg
      viewBox="0 0 20 24"
      className="h-16 w-14 drop-shadow-[2px_3px_0_rgba(0,0,0,0.4)] sm:h-20 sm:w-16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* gloves */}
      <rect x="0" y={diving ? 3 : 7} width="3" height="3" fill="#F4F1DE" stroke="#0D1B2A" strokeWidth="1" />
      <rect x="17" y={diving ? 3 : 7} width="3" height="3" fill="#F4F1DE" stroke="#0D1B2A" strokeWidth="1" />
      {/* arms */}
      <rect x="2" y={diving ? 6 : 9} width="6" height="3" fill="#7BC043" stroke="#0D1B2A" strokeWidth="1" />
      <rect x="12" y={diving ? 6 : 9} width="6" height="3" fill="#7BC043" stroke="#0D1B2A" strokeWidth="1" />
      {/* head */}
      <rect x="7" y="1" width="6" height="6" fill="#E8B98A" stroke="#0D1B2A" strokeWidth="1" />
      <rect x="7" y="1" width="6" height="2" fill="#2b1d10" />
      <rect x="8" y="4" width="1" height="1" fill="#0D1B2A" />
      <rect x="11" y="4" width="1" height="1" fill="#0D1B2A" />
      {/* body */}
      <rect x="6" y="7" width="8" height="9" fill="#7BC043" stroke="#0D1B2A" strokeWidth="1" />
      <rect x="9" y="9" width="2" height="5" fill="#F2C14E" />
      {/* shorts + legs */}
      <rect x="6" y="16" width="8" height="3" fill="#0D1B2A" />
      <rect x="6" y="19" width="3" height="5" fill="#E8B98A" stroke="#0D1B2A" strokeWidth="1" />
      <rect x="11" y="19" width="3" height="5" fill="#E8B98A" stroke="#0D1B2A" strokeWidth="1" />
    </svg>
  );
}

function Trophy({ won }: { won: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="mx-auto h-24 w-24"
      shapeRendering="crispEdges"
      initial={{ scale: 0.6, rotate: -8 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
      aria-hidden="true"
    >
      <g fill={won ? '#F2C14E' : '#33475b'} stroke="#0D1B2A" strokeWidth="1">
        <rect x="4" y="2" width="16" height="3" />
        <rect x="5" y="5" width="14" height="4" />
        <rect x="6" y="9" width="12" height="2" />
        <rect x="7" y="11" width="10" height="2" />
        <rect x="10" y="13" width="4" height="3" />
        <rect x="8" y="16" width="8" height="2" />
        <rect x="6" y="18" width="12" height="2" />
        <rect x="4" y="20" width="16" height="3" />
        <rect x="1" y="5" width="3" height="6" />
        <rect x="20" y="5" width="3" height="6" />
      </g>
      <rect x="6" y="5" width="2" height="4" fill="#F4F1DE" opacity="0.45" />
      <rect x="11" y="6" width="2" height="4" fill="#0D1B2A" opacity="0.3" />
      <rect x="8" y="10" width="8" height="2" fill="#0D1B2A" opacity="0.25" />
    </motion.svg>
  );
}

function RuleCard({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="pixel-panel bg-[#0A1A28] p-3">
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center border-2 border-navy bg-gold font-pixel text-[8px] text-navy">
          {n}
        </span>
        <p className="font-pixel text-[8px] text-chalk">{title}</p>
      </div>
      <p className="mt-2 font-mono text-[11px] leading-relaxed text-chalk/50">{body}</p>
    </div>
  );
}
