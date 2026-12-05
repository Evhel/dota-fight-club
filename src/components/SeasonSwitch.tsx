import { useSeason } from "@/lib/use-season";
import { SEASON_1_URL } from "@/lib/seasons";

export function SeasonSwitch({ archive = false }: { archive?: boolean }) {
  const { season, setSeason } = useSeason();
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      role="group"
      aria-label="Сезон матчей"
    >
      {archive && (
        <a
          href={SEASON_1_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          1 сезон ↗
        </a>
      )}
      {([2, 3] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={season === value}
          onClick={() => setSeason(value)}
          className={`rounded-md border px-3 py-1.5 text-sm transition ${season === value ? "border-primary/40 bg-primary/20 text-foreground" : "border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
        >
          {value} сезон
        </button>
      ))}
    </div>
  );
}
