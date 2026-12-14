import { FIXTURES } from '../data/teams';

/** Continuous LED-style score marquee pinned to the very top of the page. */
export default function Ticker() {
  const items = FIXTURES.map((f) => (
    <span key={`${f.home}-${f.away}-${f.minute}`} className="inline-flex items-center gap-2">
      <span className={f.live ? 'text-redcard' : 'text-gold'}>
        {f.live ? '●' : '◆'}
      </span>
      <span className="text-chalk">{f.home}</span>
      <span className="text-gold">{f.score}</span>
      <span className="text-chalk">{f.away}</span>
      <span
        className={`text-[9px] ${f.live ? 'text-redcard blink' : 'text-chalk/60'}`}
      >
        {f.minute}
      </span>
      <span className="mx-3 text-gold/40">|</span>
    </span>
  ));

  return (
    <div className="relative z-30 overflow-hidden border-b-4 border-navy bg-navy">
      <div className="pointer-events-none absolute inset-0 z-10 bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.35)_0_2px,transparent_2px_4px)] opacity-40" />
      <div className="flex w-max animate-marquee py-2 font-pixel text-[9px] leading-none sm:text-[10px]">
        <div className="flex shrink-0 items-center whitespace-nowrap px-4">{items}</div>
        <div className="flex shrink-0 items-center whitespace-nowrap px-4" aria-hidden="true">
          {items}
        </div>
      </div>
    </div>
  );
}
