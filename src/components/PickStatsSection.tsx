import { Pick, PickStats } from "@/lib/filmUtils";

interface PickStatsSectionProps {
  stats: PickStats[];
  onPickClick: (pick: Pick) => void;
}

const LABELS: Record<Pick, string> = { Igor: "Igor", Valeria: "Valéria", Cinema: "Cinema", Others: "Others" };
const TEXT: Record<Pick, string> = {
  Igor: "text-lb-green",
  Valeria: "text-lb-orange",
  Cinema: "text-lb-blue",
  Others: "text-lb-text",
};
const BG: Record<Pick, string> = {
  Igor: "bg-lb-green",
  Valeria: "bg-lb-orange",
  Cinema: "bg-lb-blue",
  Others: "bg-lb-text/60",
};

const stars = (n: number) => `${n.toFixed(2)}★`;

function CrossRating({ rater, own, other, otherName }: { rater: string; own: number; other: number; otherName: string }) {
  const prefersOther = other > own;
  return (
    <p className="text-xs text-lb-text leading-relaxed">
      <span className="text-lb-bright font-medium">{rater}</span> rates {otherName}'s picks{" "}
      <span className="text-lb-bright font-bold tabular-nums">{stars(other)}</span> vs{" "}
      <span className="text-lb-bright font-bold tabular-nums">{stars(own)}</span> for {rater}'s own
      {prefersOther ? ` — likes ${otherName}'s taste better!` : "."}
    </p>
  );
}

export default function PickStatsSection({ stats, onPickClick }: PickStatsSectionProps) {
  const byPick = Object.fromEntries(stats.map((s) => [s.pick, s])) as Record<Pick, PickStats>;
  const igor = byPick.Igor;
  const valeria = byPick.Valeria;
  const ranked = stats.filter((s) => s.count > 0).sort((a, b) => b.avgCouple - a.avgCouple);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-lb-surface rounded-lg p-5 md:p-6">
        <h3 className="text-sm uppercase tracking-widest text-lb-text mb-4 font-medium">Whose Pick</h3>
        <div className="flex h-4 rounded-full overflow-hidden bg-lb-bar mb-5">
          {stats.map((s) => (
            <div
              key={s.pick}
              className={`${BG[s.pick]} h-full transition-all duration-700 ease-out`}
              style={{ width: `${s.share}%` }}
              title={`${LABELS[s.pick]}: ${s.count} films`}
            />
          ))}
        </div>
        <div className="space-y-1">
          {stats.map((s) => (
            <button
              key={s.pick}
              type="button"
              onClick={() => onPickClick(s.pick)}
              className="w-full flex items-center gap-3 py-2 px-2 -mx-2 rounded-md hover:bg-white/5 transition-colors text-left"
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${BG[s.pick]}`} />
              <span className="text-sm text-lb-bright font-medium flex-1">{LABELS[s.pick]}</span>
              <span className="text-sm text-lb-bright font-bold tabular-nums">{s.count}</span>
              <span className="text-xs text-lb-text tabular-nums w-12 text-right">{s.share.toFixed(0)}%</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-lb-surface rounded-lg p-5 md:p-6">
        <h3 className="text-sm uppercase tracking-widest text-lb-text mb-4 font-medium">Who Picks Better</h3>
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-3 sm:gap-x-5 gap-y-2.5 items-center text-sm tabular-nums mb-5">
          <span className="text-[10px] uppercase tracking-wider text-lb-text">Picked by</span>
          <span className="text-[10px] uppercase tracking-wider text-lb-green text-right">Igor</span>
          <span className="text-[10px] uppercase tracking-wider text-lb-orange text-right">Valéria</span>
          <span className="text-[10px] uppercase tracking-wider text-lb-text text-right">Us</span>
          {ranked.map((s) => (
            <div key={s.pick} className="contents">
              <span className={`font-medium ${TEXT[s.pick]}`}>
                {LABELS[s.pick]} <span className="text-lb-text font-normal text-[11px]">({s.count})</span>
              </span>
              <span className="text-lb-bright text-right">{s.avgIgor.toFixed(2)}</span>
              <span className="text-lb-bright text-right">{s.avgValeria.toFixed(2)}</span>
              <span className="text-lb-bright font-bold text-right">{stars(s.avgCouple)}</span>
            </div>
          ))}
        </div>
        {igor.count > 0 && valeria.count > 0 && (
          <div className="space-y-2 border-t border-white/5 pt-4">
            <CrossRating rater="Igor" own={igor.avgIgor} other={valeria.avgIgor} otherName="Valéria" />
            <CrossRating rater="Valéria" own={valeria.avgValeria} other={igor.avgValeria} otherName="Igor" />
          </div>
        )}
      </div>

      <div className="bg-lb-surface rounded-lg p-5 md:p-6 md:col-span-2">
        <h3 className="text-sm uppercase tracking-widest text-lb-text mb-4 font-medium">Best Pick of Each</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {stats.map(({ pick, best }) =>
            best ? (
              <a key={pick} href={best.Film_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group min-w-0">
                <img src={best.Poster_Movie} alt={best.Film_title} className="w-12 h-[72px] object-cover rounded shrink-0" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className={`text-[11px] uppercase tracking-widest font-medium ${TEXT[pick]}`}>{LABELS[pick]}</p>
                  <p className="text-sm text-lb-bright font-medium truncate group-hover:underline">{best.Film_title}</p>
                  <p className="text-[11px] text-lb-text tabular-nums">
                    Igor {best.Rating_Igor}★ · Valéria {best.Rating_Valeria}★
                  </p>
                </div>
              </a>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
