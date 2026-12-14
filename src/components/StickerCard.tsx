import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Player } from '../data/players';
import { teamById } from '../data/teams';
import { sound } from '../lib/sound';

const SKIN = ['#E8B98A', '#C68642', '#8D5524', '#F1C27D', '#6B4423', '#DEB887'];
const HAIR = ['#1a120b', '#3b2a18', '#0b0b0b', '#63421f', '#d9c07a', '#2b1d10'];

/** 16x16 pixel portrait, deterministic from the player id. */
function PixelPortrait({ player }: { player: Player }) {
  const team = teamById(player.clubId);
  const cells = useMemo(() => {
    const v = player.id;
    const skin = SKIN[v % SKIN.length];
    const hair = HAIR[(v * 3) % HAIR.length];
    const style = v % 4;
    const out: Array<{ x: number; y: number; fill: string }> = [];
    const put = (x: number, y: number, fill: string) => out.push({ x, y, fill });

    // shoulders / jersey
    for (let y = 12; y < 16; y++)
      for (let x = 2; x < 14; x++) {
        const edge = x === 2 || x === 13 || y === 15;
        let fill = team.primary;
        if (player.position !== 'GK') {
          if (y === 13 && (x === 6 || x === 9)) fill = team.secondary;
        }
        put(x, y, edge ? '#0D1B2A' : fill);
      }
    // collar
    put(6, 12, '#F4F1DE');
    put(7, 12, '#F4F1DE');
    put(8, 12, '#F4F1DE');
    put(9, 12, '#F4F1DE');

    // neck
    for (let x = 6; x < 10; x++) put(x, 11, skin);

    // face
    for (let y = 4; y < 11; y++)
      for (let x = 5; x < 11; x++) put(x, y, skin);

    // ears
    put(4, 6, skin);
    put(4, 7, skin);
    put(11, 6, skin);
    put(11, 7, skin);

    // hair styles
    if (style === 0) {
      for (let x = 4; x < 12; x++) put(x, 2, hair);
      for (let x = 4; x < 12; x++) put(x, 3, hair);
      for (let x = 5; x < 11; x++) put(x, 4, hair);
    } else if (style === 1) {
      for (let x = 4; x < 12; x++) put(x, 2, hair);
      for (let x = 5; x < 12; x++) put(x, 3, hair);
      put(4, 3, hair);
      put(4, 4, hair);
      put(10, 4, hair);
    } else if (style === 2) {
      for (let x = 3; x < 13; x++) put(x, 2, hair);
      for (let x = 3; x < 13; x++) put(x, 3, hair);
      put(3, 4, hair);
      put(3, 5, hair);
      put(12, 4, hair);
      put(12, 5, hair);
      for (let x = 5; x < 11; x++) put(x, 4, hair);
    } else {
      for (let x = 4; x < 12; x++) put(x, 2, hair);
      put(4, 3, hair);
      put(4, 4, hair);
      put(4, 5, hair);
      put(11, 3, hair);
      put(11, 4, hair);
      put(11, 5, hair);
    }

    // eyes
    put(6, 6, '#0D1B2A');
    put(9, 6, '#0D1B2A');
    // brows
    put(6, 5, hair);
    put(9, 5, hair);
    // mouth
    put(7, 9, '#8a3b2e');
    put(8, 9, '#8a3b2e');
    // jaw shadow
    put(5, 10, 'rgba(0,0,0,0.18)');
    put(10, 10, 'rgba(0,0,0,0.18)');
    return out;
  }, [player, team]);

  return (
    <svg
      viewBox="0 0 16 16"
      className="h-full w-full"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={1} height={1} fill={c.fill} />
      ))}
    </svg>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  const segs = 20;
  const filled = Math.round(value / 5);
  return (
    <div className="flex items-center gap-2">
      <span className="w-11 shrink-0 font-pixel text-[6px] text-chalk/55">{label}</span>
      <div className="flex flex-1 gap-[2px]">
        {Array.from({ length: segs }).map((_, i) => (
          <span
            key={i}
            className="h-2 flex-1"
            style={{ background: i < filled ? color : '#1c3346' }}
          />
        ))}
      </div>
      <span className="w-6 shrink-0 text-right font-mono text-[10px] text-gold">{value}</span>
    </div>
  );
}

const RARITY: Record<Player['rarity'], string> = {
  HOLO: 'bg-[#8B5CF6] text-chalk',
  GOLD: 'bg-gold text-navy',
  SILVER: 'bg-chalk text-navy',
};

export default function StickerCard({ player, index }: { player: Player; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const team = teamById(player.clubId);

  return (
    <div className="group [perspective:1200px]">
      <motion.button
        onClick={() => {
          sound.blip();
          setFlipped((f) => !f);
        }}
        aria-pressed={flipped}
        aria-label={`${player.name}, ${player.position}, rating ${player.rating}. ${
          flipped ? 'Hide stats' : 'Show stats'
        }`}
        className="relative block h-[340px] w-full text-left outline-none focus-visible:ring-4 focus-visible:ring-gold"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* ---------- FRONT ---------- */}
        <div
          className="absolute inset-0 overflow-hidden border-4 border-navy shadow-[4px_4px_0px_#0D1B2A] [backface-visibility:hidden]"
          style={{ background: team.primary }}
        >
          <div className="stripes absolute inset-0 opacity-40" />
          <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.28),transparent_45%,rgba(0,0,0,0.35))]" />

          {/* foil shimmer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="foil-sweep absolute -inset-y-8 w-1/2 bg-[linear-gradient(100deg,transparent,rgba(255,255,255,0.55),rgba(242,193,78,0.35),transparent)] mix-blend-screen" />
            {player.rarity === 'HOLO' && (
              <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,0,128,0.25),rgba(0,200,255,0.25),rgba(255,230,0,0.25),rgba(140,0,255,0.25))] bg-[length:300%_300%] mix-blend-color-dodge opacity-60" />
            )}
          </div>

          <div className="relative flex h-full flex-col gap-2 p-2">
            <div className="flex items-center justify-between gap-1">
              <span className="border-2 border-navy bg-navy px-1.5 py-1 font-pixel text-[7px] text-gold">
                #{String(player.number).padStart(2, '0')}
              </span>
              <span className={`border-2 border-navy px-1.5 py-1 font-pixel text-[6px] ${RARITY[player.rarity]}`}>
                {player.rarity}
              </span>
            </div>

            {/* portrait */}
            <div className="relative flex-1 overflow-hidden border-4 border-navy bg-[linear-gradient(180deg,#16324a,#0a1622)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(242,193,78,0.22),transparent_65%)]" />
              <div className="absolute inset-x-6 bottom-0 top-2">
                <PixelPortrait player={player} />
              </div>
              <div className="absolute bottom-1 left-1 border-2 border-navy bg-navy/85 px-1 py-0.5 font-pixel text-[6px] text-chalk/80">
                {team.code}
              </div>
              <div className="absolute bottom-1 right-1 grid h-7 w-7 place-items-center border-2 border-navy bg-gold font-pixel text-[9px] text-navy">
                {player.rating}
              </div>
            </div>

            <div className="border-2 border-navy bg-chalk px-2 py-1.5">
              <p className="truncate font-pixel text-[8px] leading-relaxed text-navy">
                {player.name.toUpperCase()}
              </p>
              <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-navy/60">
                {player.alias}
              </p>
            </div>

            <div className="flex items-center justify-between gap-1 border-2 border-navy bg-navy px-1.5 py-1 font-mono text-[9px] uppercase tracking-wider">
              <span className="text-gold">{player.position}</span>
              <span className="truncate text-chalk/80">{player.nation}</span>
              <span className="text-chalk/50">PANINI '94</span>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 border-[6px] border-[#0D1B2A]/30" />
        </div>

        {/* ---------- BACK ---------- */}
        <div
          className="absolute inset-0 flex flex-col gap-2 border-4 border-navy bg-[#0D1B2A] p-3 shadow-[4px_4px_0px_#0D1B2A] [backface-visibility:hidden]"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-pixel text-[7px] text-gold">PLAYER FILE</p>
              <p className="mt-1 font-pixel text-[9px] leading-relaxed text-chalk">
                {player.name.toUpperCase()}
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center border-2 border-navy bg-gold font-pixel text-[11px] text-navy">
              {player.rating}
            </span>
          </div>

          <div className="flex items-center gap-2 border-y-2 border-[#1c3346] py-2">
            <span className="grid h-6 w-6 place-items-center border-2 border-navy bg-gold font-pixel text-[8px] text-navy">
              {player.position}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-chalk/60">
              #{player.number} · {team.name}
            </span>
          </div>

          <div className="flex-1 space-y-2 py-1">
            <StatBar label="PACE" value={player.pace} color="#5BD08A" />
            <StatBar label="SHOT" value={player.shot} color="#F2725B" />
            <StatBar label="PASS" value={player.pass} color="#F2C14E" />
            <StatBar label="DEF" value={player.def} color="#6FB7E8" />
          </div>

          <p className="border-t-2 border-[#1c3346] pt-2 font-mono text-[10px] italic leading-snug text-chalk/55">
            “{player.quote}”
          </p>

          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-chalk/35">
            <span>STICKER {String(index + 1).padStart(3, '0')}</span>
            <span>TAP TO FLIP ↺</span>
          </div>
        </div>
      </motion.button>
    </div>
  );
}
