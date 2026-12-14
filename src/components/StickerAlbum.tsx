import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StickerCard from './StickerCard';
import { PLAYERS, POSITIONS, type Position } from '../data/players';
import { sound } from '../lib/sound';

type Filter = 'ALL' | Position;

export default function StickerAlbum() {
  const [filter, setFilter] = useState<Filter>('ALL');
  const shown = useMemo(
    () => (filter === 'ALL' ? PLAYERS : PLAYERS.filter((p) => p.position === filter)),
    [filter]
  );

  const total = PLAYERS.length;

  return (
    <div className="space-y-5">
      <section className="pixel-panel bg-navy">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-navy bg-gold px-4 py-2 text-navy">
          <div className="flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center border-2 border-navy bg-navy font-pixel text-[9px] text-gold">
              94
            </span>
            <h2 className="font-pixel text-[10px] sm:text-xs">STICKER ALBUM · SERIES A</h2>
          </div>
          <p className="font-pixel text-[8px]">
            COLLECTED {total}/{total} ★
          </p>
        </div>

        <div className="flex flex-col gap-4 bg-[linear-gradient(180deg,#152A3C,#0D1B2A)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-pixel text-[9px] leading-relaxed text-chalk">
              SHINY SQUAD CARDS
            </p>
            <p className="mt-2 max-w-md font-mono text-[12px] leading-relaxed text-chalk/55">
              Twelve foil stickers from the 1994/95 season. Tap a card to flip it over and
              read the 16-bit stats. Hover for the metallic shine.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="border-4 border-navy bg-[#0A1A28] px-3 py-2">
              <p className="font-pixel text-[7px] text-chalk/40">DUPLICATES</p>
              <p className="mt-1 font-pixel text-[11px] text-gold">0</p>
            </div>
            <div className="border-4 border-navy bg-[#0A1A28] px-3 py-2">
              <p className="font-pixel text-[7px] text-chalk/40">HOLO</p>
              <p className="mt-1 font-pixel text-[11px] text-[#B69BFF]">3</p>
            </div>
          </div>
        </div>

        {/* filters */}
        <div className="flex flex-wrap gap-2 border-t-4 border-navy bg-[#07131f] p-3">
          <p className="mr-1 self-center font-pixel text-[7px] text-chalk/35">FILTER</p>
          {POSITIONS.map((pos) => {
            const active = filter === pos;
            const count =
              pos === 'ALL' ? PLAYERS.length : PLAYERS.filter((p) => p.position === pos).length;
            return (
              <button
                key={pos}
                onClick={() => {
                  sound.blip();
                  setFilter(pos);
                }}
                aria-pressed={active}
                className={`border-4 border-navy px-3 py-2 font-pixel text-[7px] leading-none transition-colors
                  ${
                    active
                      ? 'bg-gold text-navy shadow-[3px_3px_0px_#0D1B2A]'
                      : 'bg-navy text-chalk/60 shadow-[3px_3px_0px_#06101a] hover:text-chalk'
                  }
                  active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`}
              >
                {pos} <span className="ml-1 opacity-50">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      <motion.div
        layout
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {shown.map((player, i) => (
            <motion.div
              key={player.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2, delay: i * 0.02 }}
            >
              <StickerCard player={player} index={PLAYERS.indexOf(player)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {shown.length === 0 && (
        <p className="pixel-panel bg-navy p-6 text-center font-mono text-sm text-chalk/60">
          No stickers in this position yet. Check back after the next pack.
        </p>
      )}
    </div>
  );
}
