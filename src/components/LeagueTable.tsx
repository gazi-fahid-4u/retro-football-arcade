import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Crest from './Crest';
import PixelKit from './PixelKit';
import {
  goalDiff,
  points,
  sortedTable,
  type FormResult,
  type Team,
} from '../data/teams';
import { sound } from '../lib/sound';

const FORM_STYLE: Record<FormResult, string> = {
  W: 'bg-[#3DBE72] text-[#04170c]',
  D: 'bg-gold text-navy',
  L: 'bg-redcard text-chalk',
};

export default function LeagueTable() {
  const table = sortedTable();
  const [selected, setSelected] = useState<Team | null>(null);

  return (
    <div className="space-y-5">
      <section className="pixel-panel overflow-hidden bg-navy">
        {/* Teletext header bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-navy bg-[#152A3C] px-3 py-2">
          <div className="flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center border-2 border-navy bg-gold font-pixel text-[10px] text-navy">
              302
            </span>
            <h2 className="font-pixel text-[10px] text-chalk sm:text-xs">
              SUPER LEAGUE TABLE
            </h2>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-gold/80">
            P24 · DIV 1 · SEASON 1994/95
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-navy bg-[#07131f] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-chalk/50">
          <span>Tap a club for the full dossier</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <i className="h-2.5 w-2.5 bg-[#2E9E5B]" /> W
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2.5 w-2.5 bg-gold" /> D
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2.5 w-2.5 bg-redcard" /> L
            </span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse font-mono text-[12px] sm:text-[13px]">
            <caption className="sr-only">
              Ten-team retro super league standings with points and form guide
            </caption>
            <thead>
              <tr className="border-b-4 border-navy bg-[#123044] text-gold">
                {['POS', 'CLUB', 'P', 'W', 'D', 'L', 'GD', 'PTS'].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className={`px-2 py-2 font-pixel text-[8px] uppercase tracking-wider ${
                      h === 'CLUB' ? 'text-left' : 'text-center'
                    }`}
                  >
                    {h}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-center font-pixel text-[8px]">
                  FORM
                </th>
              </tr>
            </thead>
            <tbody>
              {table.map((team, i) => {
                const pos = i + 1;
                const gd = goalDiff(team);
                const marker = pos <= 3 ? 'bg-gold' : pos >= 9 ? 'bg-redcard' : 'bg-transparent';
                return (
                  <tr
                    key={team.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open ${team.name} club dossier`}
                    onClick={() => {
                      sound.blip();
                      setSelected(team);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        sound.blip();
                        setSelected(team);
                      }
                    }}
                    className="group cursor-pointer border-b-2 border-navy/70 outline-none transition-colors odd:bg-[#0A1A28] even:bg-[#0c2133] hover:bg-[#163B52] focus-visible:bg-[#163B52]"
                  >
                    <td className="relative py-2 pl-1 text-center font-bold text-chalk">
                      <span className={`absolute left-0 top-0 h-full w-1.5 ${marker}`} />
                      {String(pos).padStart(2, '0')}
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2.5">
                        <Crest
                          shape={team.crest.shape}
                          motif={team.crest.motif}
                          primary={team.primary}
                          secondary={team.secondary}
                          accent={team.accent}
                          className="h-7 w-7 shrink-0"
                        />
                        <span className="font-pixel text-[8px] text-chalk transition-colors group-hover:text-gold sm:text-[9px]">
                          {team.name.toUpperCase()}
                        </span>
                      </div>
                    </td>
                    {[team.p, team.w, team.d, team.l].map((v, idx) => (
                      <td key={idx} className="px-2 py-2 text-center text-chalk/80">
                        {v}
                      </td>
                    ))}
                    <td
                      className={`px-2 py-2 text-center font-bold ${
                        gd > 0 ? 'text-[#5BD08A]' : gd < 0 ? 'text-[#F2725B]' : 'text-chalk/70'
                      }`}
                    >
                      {gd > 0 ? `+${gd}` : gd}
                    </td>
                    <td className="px-2 py-2 text-center font-pixel text-[10px] text-gold">
                      {points(team)}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center gap-1">
                        {team.form.map((r, idx) => (
                          <span
                            key={idx}
                            title={r}
                            className={`grid h-5 w-5 place-items-center border-2 border-navy text-[10px] font-bold ${FORM_STYLE[r]}`}
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t-4 border-navy bg-[#07131f] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-chalk/50">
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 bg-gold" /> Champions' Cup
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 bg-redcard" /> Relegation
          </span>
          <span className="ml-auto">Updated 16:52 · Page 302</span>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <FactCard label="TOP SCORER" value="D. KANE" sub="19 goals · Northfield United" />
        <FactCard label="MOST SAVES" value="P. VAN DER KROON" sub="84 saves · Ironworks City" />
        <FactCard label="SACK RACE" value="3 MANAGERS" sub="Since 14 August · A record" />
      </div>

      <ClubModal team={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function FactCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="pixel-panel bg-[#0A1A28] p-3">
      <p className="font-pixel text-[7px] text-gold">{label}</p>
      <p className="mt-2 font-pixel text-[10px] leading-relaxed text-chalk">{value}</p>
      <p className="mt-1 font-mono text-[11px] text-chalk/50">{sub}</p>
    </div>
  );
}

function ClubModal({ team, onClose }: { team: Team | null; onClose: () => void }) {
  useEffect(() => {
    if (!team) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [team, onClose]);

  return (
    <AnimatePresence>
      {team && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03090f]/85 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${team.name} club dossier`}
            initial={{ scale: 0.9, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="pixel-panel max-h-[90vh] w-full max-w-lg overflow-y-auto bg-navy"
          >
            <div className="flex items-center justify-between border-b-4 border-navy bg-gold px-4 py-2 text-navy">
              <p className="font-pixel text-[9px]">CLUB DOSSIER · {team.code}</p>
              <button
                onClick={() => {
                  sound.blip();
                  onClose();
                }}
                className="pixel-btn bg-chalk px-2 py-1 font-pixel text-[9px] text-navy"
                aria-label="Close club dossier"
              >
                X
              </button>
            </div>

            <div className="flex flex-col items-center gap-3 border-b-4 border-navy bg-[linear-gradient(180deg,#152A3C,#0D1B2A)] px-4 pb-4 pt-6">
              <Crest
                shape={team.crest.shape}
                motif={team.crest.motif}
                primary={team.primary}
                secondary={team.secondary}
                accent={team.accent}
                className="h-24 w-24 drop-shadow-[4px_4px_0_rgba(0,0,0,0.5)]"
                title={`${team.name} crest`}
              />
              <h3 className="text-center font-pixel text-[11px] leading-relaxed text-gold">
                {team.name.toUpperCase()}
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-widest text-chalk/50">
                {team.nickname} · {team.ground}
              </p>
              <PixelKit
                primary={team.primary}
                secondary={team.secondary}
                accent={team.accent}
                pattern={team.kit}
                number={9}
                className="mt-1 h-24 w-20 border-2 border-navy bg-[#1E3A52] p-1"
              />
              <p className="font-mono text-[10px] uppercase tracking-widest text-chalk/40">
                Home kit 1994/95
              </p>
            </div>

            <div className="grid grid-cols-3 divide-x-4 divide-navy border-b-4 border-navy text-center">
              <Mini label="POSITION" value={`#${sortedTable().findIndex((t) => t.id === team.id) + 1}`} />
              <Mini label="POINTS" value={String(points(team))} />
              <Mini label="GOAL DIFF" value={`${goalDiff(team) > 0 ? '+' : ''}${goalDiff(team)}`} />
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="border-4 border-navy bg-[#0A1A28] p-3">
                <p className="font-pixel text-[7px] text-gold">TOP SCORER</p>
                <p className="mt-2 font-pixel text-[9px] leading-relaxed text-chalk">
                  {team.topScorer.name.toUpperCase()}
                </p>
                <p className="mt-1 font-mono text-[12px] text-chalk/60">
                  {team.topScorer.goals} goals
                </p>
              </div>
              <div className="border-4 border-navy bg-[#0A1A28] p-3">
                <p className="font-pixel text-[7px] text-gold">FORM GUIDE</p>
                <div className="mt-2 flex gap-1.5">
                  {team.form.map((r, i) => (
                    <span
                      key={i}
                      className={`grid h-5 w-5 place-items-center border-2 border-navy font-mono text-[10px] font-bold ${FORM_STYLE[r]}`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] text-chalk/50">Last five league games</p>
              </div>
              <div className="border-4 border-navy bg-[#0A1A28] p-3">
                <p className="font-pixel text-[7px] text-gold">FOUNDED</p>
                <p className="mt-2 font-pixel text-[10px] text-chalk">{team.founded}</p>
              </div>
              <div className="border-4 border-navy bg-[#0A1A28] p-3">
                <p className="font-pixel text-[7px] text-gold">HOME RECORD</p>
                <p className="mt-2 font-mono text-[12px] text-chalk/70">
                  {team.w}W {team.d}D {team.l}L · {team.gf} GF
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-3">
      <p className="font-pixel text-[7px] text-chalk/45">{label}</p>
      <p className="mt-2 font-pixel text-[12px] text-gold">{value}</p>
    </div>
  );
}
