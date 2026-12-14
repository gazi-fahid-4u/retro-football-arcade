import { motion } from 'framer-motion';
import { sound } from '../lib/sound';

export type View = 'matchday' | 'league' | 'album' | 'penalty';

const TABS: Array<{ id: View; label: string; code: string }> = [
  { id: 'matchday', label: 'MATCHDAY', code: '01' },
  { id: 'league', label: 'LEAGUE TABLE', code: '02' },
  { id: 'album', label: 'STICKER ALBUM', code: '03' },
  { id: 'penalty', label: 'PENALTY GAME', code: '04' },
];

interface NavbarProps {
  view: View;
  onChange: (view: View) => void;
  muted: boolean;
  onToggleMute: () => void;
  crt: boolean;
  onToggleCrt: () => void;
}

export default function Navbar({
  view,
  onChange,
  muted,
  onToggleMute,
  crt,
  onToggleCrt,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b-4 border-navy bg-turf-dark/95 backdrop-blur-[2px]">
      <div className="mx-auto max-w-7xl px-3 py-3 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          {/* Wordmark */}
          <button
            onClick={() => {
              sound.select();
              onChange('matchday');
            }}
            className="group flex shrink-0 items-center gap-3 text-left"
            aria-label="Super Striker 94 home"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center border-4 border-navy bg-gold shadow-[3px_3px_0px_#0D1B2A]">
              <svg viewBox="0 0 12 12" className="h-6 w-6" shapeRendering="crispEdges">
                <rect x="1" y="1" width="10" height="10" fill="#F4F1DE" />
                <rect x="5" y="1" width="2" height="10" fill="#0D1B2A" />
                <rect x="1" y="5" width="10" height="2" fill="#0D1B2A" />
                <rect x="4" y="4" width="4" height="4" fill="#D9381E" />
              </svg>
            </div>
            <div className="whitespace-nowrap leading-none">
              <p className="font-pixel text-[10px] text-gold sm:text-sm">
                SUPER STRIKER '94
              </p>
              <p className="mt-1.5 font-pixel text-[7px] text-chalk/60 sm:text-[8px]">
                WORLD SUPER LEAGUE
              </p>
            </div>
          </button>

          {/* Toggles */}
          <div className="flex shrink-0 items-center gap-2">
            <Toggle
              on={!muted}
              onClick={() => {
                onToggleMute();
                sound.blip();
              }}
              label={muted ? 'SOUND OFF' : 'SOUND ON'}
              icon={muted ? 'mute' : 'sound'}
            />
            <Toggle
              on={crt}
              onClick={() => {
                onToggleCrt();
                sound.blip();
              }}
              label={crt ? 'CRT ON' : 'CRT OFF'}
              icon="crt"
            />
          </div>
        </div>

        {/* Cartridge tabs */}
        <nav
          aria-label="Main views"
          className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center"
        >
          {TABS.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  sound.select();
                  onChange(tab.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative shrink-0 border-4 border-navy px-3 py-2.5 font-pixel text-[8px] uppercase leading-none transition-colors sm:text-[9px]
                  ${
                    active
                      ? 'bg-gold text-navy shadow-[3px_3px_0px_#0D1B2A]'
                      : 'bg-navy text-chalk/80 shadow-[3px_3px_0px_#06101a] hover:bg-[#152A3C] hover:text-chalk'
                  }
                  active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`}
              >
                <span className="mr-2 text-[7px] opacity-60">{tab.code}</span>
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="tab-ledge"
                    className="absolute -bottom-[7px] left-1/2 h-[4px] w-6 -translate-x-1/2 bg-redcard"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function Toggle({
  on,
  onClick,
  label,
  icon,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  icon: 'sound' | 'mute' | 'crt';
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex items-center gap-2 border-4 border-navy px-2 py-2 font-pixel text-[7px] leading-none transition-colors active:translate-x-[2px] active:translate-y-[2px] active:shadow-none
        ${
          on
            ? 'bg-turf-light text-chalk shadow-[3px_3px_0px_#0D1B2A]'
            : 'bg-navy text-chalk/50 shadow-[3px_3px_0px_#06101a]'
        }`}
    >
      {icon === 'crt' ? (
        <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" shapeRendering="crispEdges">
          <rect x="1" y="2" width="10" height="7" fill={on ? '#F2C14E' : '#33475b'} />
          <rect x="3" y="10" width="6" height="1" fill={on ? '#F4F1DE' : '#33475b'} />
        </svg>
      ) : (
        <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" shapeRendering="crispEdges">
          <rect x="2" y="4" width="3" height="4" fill={on ? '#F2C14E' : '#33475b'} />
          <rect x="5" y="3" width="1" height="6" fill={on ? '#F2C14E' : '#33475b'} />
          {on ? (
            <>
              <rect x="8" y="4" width="1" height="4" fill="#F4F1DE" />
              <rect x="10" y="3" width="1" height="6" fill="#F4F1DE" />
            </>
          ) : (
            <>
              <rect x="7" y="5" width="5" height="1" fill="#D9381E" />
              <rect x="8" y="7" width="4" height="1" fill="#D9381E" />
            </>
          )}
        </svg>
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
