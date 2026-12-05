import { createFileRoute, Link } from "@tanstack/react-router";
import { useMatches } from "@/lib/matches";
import {
  buildIdentities,
  computeAllPlayerStats,
  computeGlobalStats,
  formatDuration,
} from "@/lib/stats";
import { useMemo } from "react";
import { WARD_OBSERVER_ICON, WARD_SENTRY_ICON } from "@/lib/heroes";
import forest from "@/assets/forest-sword.jpg";
import { SeasonSwitch } from "@/components/SeasonSwitch";
import { useSeason } from "@/lib/use-season";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { season } = useSeason();
  const { data: matches = [], isLoading } = useMatches();
  const { players, global } = useMemo(() => {
    const identities = buildIdentities(matches);
    const players = computeAllPlayerStats(matches, identities);
    const global = computeGlobalStats(matches, identities, players);
    return { players, global };
  }, [matches]);

  return (
    <div className="space-y-4">
      <section
        className="panel p-4 relative overflow-hidden text-center"
        style={{
          backgroundImage: `linear-gradient(120deg, oklch(0.18 0.03 150 / 0.85), oklch(0.18 0.03 150 / 0.4)), url(${forest})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <h1 className="text-3xl md:text-4xl font-display text-glow">
          Бойцовский Клуб Dota 2
        </h1>
        <div className="text-xl md:text-2xl font-display mt-1">🌟 {season} Сезон 🌟</div>
        <div className="mt-3">
          <SeasonSwitch archive />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {season === 3 ? "Матчи с 6 ноября 2026 · МСК" : "Матчи по 5 ноября 2026 включительно · МСК"}
          {" · Все разделы показывают выбранный сезон"}
        </p>
        <div className="mt-4 flex flex-wrap gap-10 justify-center text-base">
          <Stat label="Игр" value={global.total_games} />
          <Stat label="Бойцов" value={global.total_players} />
          <Stat label="Времени в бою" value={formatDuration(global.total_seconds)} />
        </div>
      </section>

      {isLoading && <p className="text-muted-foreground text-center">Загрузка...</p>}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="panel p-4">
          <h2 className="font-display text-xl mb-2 text-center">Общая статистика</h2>
          <ul className="space-y-1 text-sm">
            <Row k="Всего игр" v={global.total_games} />
            <Row k="Время игр + пиков" v={formatDuration(global.total_seconds)} />
            <Row k="Уникальных бойцов" v={global.total_players} />
            <Row k="Побед сил Света" v={global.radiant_wins} />
            <Row k="Побед сил Тьмы" v={global.dire_wins} />
            <Row k="WR фп" v={`${global.first_pick_winrate}%`} />
          </ul>
          <div className="mt-3">
            <div className="text-xs text-muted-foreground mb-1 text-center">Игр по режимам</div>
            <ul className="text-sm space-y-1">
              {Object.entries(global.modes).map(([m, c]) => (
                <Row key={m} k={m} v={c} />
              ))}
            </ul>
          </div>
        </div>

        <div className="panel p-4">
          <h2 className="font-display text-xl mb-2 text-center">Рекорды</h2>
          <ul className="space-y-1 text-sm">
            {global.records.shortest_match && (
              <RecLink
                label="Самая короткая игра"
                value={`${Math.round(global.records.shortest_match.minutes)} мин`}
                to={`/match/${global.records.shortest_match.match_id}`}
              />
            )}
            {global.records.longest_match && (
              <RecLink
                label="Самая длинная игра"
                value={`${Math.round(global.records.longest_match.minutes)} мин`}
                to={`/match/${global.records.longest_match.match_id}`}
              />
            )}
            {global.records.most_obs && (
              <RecLink
                icon={WARD_OBSERVER_ICON}
                label="Макс."
                value={`${global.records.most_obs.value} — ${global.records.most_obs.name}`}
                to={`/match/${global.records.most_obs.match_id}`}
              />
            )}
            {global.records.most_sen && (
              <RecLink
                icon={WARD_SENTRY_ICON}
                label="Макс."
                value={`${global.records.most_sen.value} — ${global.records.most_sen.name}`}
                to={`/match/${global.records.most_sen.match_id}`}
              />
            )}
            {global.records.most_dewards && (
              <RecLink
                icon={WARD_OBSERVER_ICON}
                iconStyle={{ filter: "grayscale(1) brightness(0.7)" }}
                label="Макс."
                value={`${global.records.most_dewards.value} — ${global.records.most_dewards.name}`}
                to={`/match/${global.records.most_dewards.match_id}`}
              />
            )}
            {global.records.top_word && (
              <li className="flex justify-between gap-3 border-b border-border/40 pb-1">
                <span className="text-muted-foreground">Самое популярное слово в чате</span>
                <span className="font-medium">«{global.records.top_word}»</span>
              </li>
            )}
            {global.records.most_games_player && (
              <RecLink
                label="Больше всего игр"
                value={`${global.records.most_games_player.name} — ${global.records.most_games_player.games}`}
                to="/player"
                nick={global.records.most_games_player.name}
              />
            )}
            {global.records.best_winrate_player && (
              <RecLink
                label="Лучший винрейт (от 10 игр)"
                value={`${global.records.best_winrate_player.name} — ${global.records.best_winrate_player.winrate}%`}
                to="/player"
                nick={global.records.best_winrate_player.name}
              />
            )}
            {global.records.most_chat_player && (
              <RecLink
                label="Наспамил фраз"
                value={`${global.records.most_chat_player.name} — ${global.records.most_chat_player.messages}`}
                to="/player"
                nick={global.records.most_chat_player.name}
              />
            )}
            {global.records.most_high_fives_player && (
              <RecLink
                label="Больше всех пятюнь"
                value={`${global.records.most_high_fives_player.name} — ${global.records.most_high_fives_player.high_fives}`}
                to="/player"
                nick={global.records.most_high_fives_player.name}
              />
            )}
          </ul>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <ActivityCalendar activity={global.activity_by_date} />
        <WordCloud words={global.word_cloud} />
      </div>

      {players.length === 0 && !isLoading && (
        <p className="text-center text-muted-foreground py-8">
          Нет данных. Админ может загрузить первый матч в{" "}
          <Link to="/admin" className="text-primary underline">
            панели администратора
          </Link>
          .
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div className="text-4xl md:text-5xl font-display text-glow">{value}</div>
      <div className="text-sm mt-1 uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: number | string }) {
  return (
    <li className="flex justify-between gap-3 border-b border-border/40 pb-1">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </li>
  );
}

function RecLink({ label, value, to, nick, icon, iconStyle }: { label: string; value: string; to: string; nick?: string; icon?: string; iconStyle?: React.CSSProperties }) {
  return (
    <li className="flex justify-between gap-3 border-b border-border/40 pb-1">
      <span className="text-muted-foreground flex items-center gap-1.5">
        {icon && <img src={icon} alt="" className="w-4 h-4 inline-block" style={iconStyle} />}
        {label}
      </span>
      <Link to={to} search={nick ? { nick } : undefined} className="font-medium text-primary hover:underline text-right">
        {value}
      </Link>
    </li>
  );
}

function ActivityCalendar({ activity }: { activity: Record<string, number> }) {
  // Start from the month of the first match (or 12 months back if no data)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allActiveDates = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  const firstDateStr = allActiveDates[0];

  // Calendar start = first day of the first match's month (Monday of that week)
  let startDate: Date;
  if (firstDateStr) {
    const f = new Date(firstDateStr);
    startDate = new Date(f.getFullYear(), f.getMonth(), 1);
  } else {
    startDate = new Date(today);
    startDate.setMonth(startDate.getMonth() - 11);
    startDate.setDate(1);
  }
  // Snap to previous Monday for grid alignment
  const startDow = (startDate.getDay() + 6) % 7; // 0=Mon
  startDate.setDate(startDate.getDate() - startDow);

  // End = end of this week (Sunday)
  const endOfWeek = new Date(today);
  const endDow = (endOfWeek.getDay() + 6) % 7;
  endOfWeek.setDate(endOfWeek.getDate() + (6 - endDow));

  const totalDays = Math.round((endOfWeek.getTime() - startDate.getTime()) / 86400000) + 1;
  const days: { date: string; count: number; dt: Date }[] = [];
  const localKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const key = localKey(d);
    days.push({ date: key, count: activity[key] || 0, dt: d });
  }
  const max = Math.max(1, ...days.map((d) => d.count));
  const numWeeks = totalDays / 7;

  // Build columns
  const weeks: { date: string; count: number; dt: Date }[][] = [];
  for (let w = 0; w < numWeeks; w++) {
    weeks.push(days.slice(w * 7, w * 7 + 7));
  }

  const monthNames = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"];
  const monthLabels: { week: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, idx) => {
    const firstOfMonth = week.find((d) => d.dt.getDate() <= 7);
    if (firstOfMonth) {
      const m = firstOfMonth.dt.getMonth();
      if (m !== lastMonth) {
        monthLabels.push({ week: idx, label: monthNames[m] });
        lastMonth = m;
      }
    }
  });

  // Stats
  let currentStreak = 0;
  {
    const cursor = new Date(today);
    const todayKey = localKey(today);
    while (true) {
      const key = localKey(cursor);
      if (activity[key]) {
        currentStreak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        if (key === todayKey) {
          cursor.setDate(cursor.getDate() - 1);
          continue;
        }
        break;
      }
    }
  }
  let maxStreak = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of allActiveDates) {
    const d = new Date(k);
    if (prev && d.getTime() - prev.getTime() === 86400000) run += 1;
    else run = 1;
    if (run > maxStreak) maxStreak = run;
    prev = d;
  }
  const totalDaysWithGames = allActiveDates.length;

  const cell = 18;
  const gap = 3;
  const colW = cell + gap;

  return (
    <div className="panel p-4">
      <h2 className="font-display text-xl mb-2 text-center">Активность</h2>
      <div className="flex justify-center overflow-x-auto">
        <div>
          <div
            className="grid grid-flow-col grid-rows-7"
            style={{ gap }}
          >
            {days.map((d) => {
              const intensity = d.count / max;
              const dateLabel = d.dt.toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "long",
                year: "numeric",
              });
              const gamesWord =
                d.count % 10 === 1 && d.count % 100 !== 11
                  ? "игра"
                  : d.count % 10 >= 2 && d.count % 10 <= 4 && (d.count % 100 < 10 || d.count % 100 >= 20)
                    ? "игры"
                    : "игр";
              const tip = d.count > 0 ? `${dateLabel} — ${d.count} ${gamesWord}` : "";
              return (
                <div key={d.date} className="relative group">
                  <div
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 2,
                      backgroundColor:
                        d.count === 0
                          ? "oklch(0.25 0.03 150 / 0.5)"
                          : `oklch(${0.35 + intensity * 0.35} 0.12 145)`,
                      cursor: d.count > 0 ? "help" : "default",
                    }}
                  />
                  {tip && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded bg-popover text-popover-foreground text-xs whitespace-nowrap shadow-lg border border-border opacity-0 group-hover:opacity-100 transition z-50">
                      {tip}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="relative h-5 mt-1" style={{ width: numWeeks * colW - gap }}>
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.week}`}
                className="absolute text-xs text-muted-foreground"
                style={{ left: m.week * colW }}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-6 text-sm">
        <div className="text-center">
          <div className="text-xl font-display text-glow">{currentStreak}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            дней сейчас без перерыва
          </div>
        </div>
        <div className="text-center">
          <div className="text-xl font-display text-glow">{maxStreak}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            дней без перерыва (макс.)
          </div>
        </div>
        <div className="text-center">
          <div className="text-xl font-display text-glow">{totalDaysWithGames}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            дней были игры
          </div>
        </div>
      </div>
    </div>
  );
}

function WordCloud({ words }: { words: { word: string; count: number }[] }) {
  // Filter to words mentioned 3+ times
  const filtered = words.filter((w) => w.count >= 3);
  if (filtered.length === 0) return null;
  const max = filtered[0].count;
  const min = filtered[filtered.length - 1].count;

  const W = 560;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const PAD = 4;

  type Box = { x: number; y: number; w: number; h: number };
  const placed: (Box & {
    word: string;
    count: number;
    size: number;
    lightness: number;
  })[] = [];

  for (const w of filtered) {
    const t = max === min ? 1 : (w.count - min) / (max - min);
    const sizeRem = 0.75 + t * 1.85;
    const fontPx = sizeRem * 16;
    // Rough text bbox
    const bw = w.word.length * fontPx * 0.58 + 6;
    const bh = fontPx * 1.05;
    const lightness = 0.55 + t * 0.4; // more frequent → lighter
    // Spiral search for a non-overlapping spot
    let placedOk = false;
    for (let i = 0; i < 1400 && !placedOk; i++) {
      const angle = i * 0.35;
      const radius = 4 * Math.sqrt(i);
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius * 0.7;
      const box = { x: x - bw / 2, y: y - bh / 2, w: bw, h: bh };
      if (box.x < 2 || box.y < 2 || box.x + box.w > W - 2 || box.y + box.h > H - 2)
        continue;
      const hit = placed.some(
        (p) =>
          !(
            box.x + box.w + PAD < p.x ||
            p.x + p.w + PAD < box.x ||
            box.y + box.h + PAD < p.y ||
            p.y + p.h + PAD < box.y
          ),
      );
      if (!hit) {
        placed.push({ ...box, word: w.word, count: w.count, size: sizeRem, lightness });
        placedOk = true;
      }
    }
  }

  return (
    <div className="panel p-4">
      <h2 className="font-display text-xl mb-2 text-center">Облако слов из общего чата</h2>
      <div
        className="relative mx-auto"
        style={{ width: "100%", maxWidth: W, height: H }}
      >
        {placed.map((p) => (
          <span
            key={p.word}
            className="absolute whitespace-nowrap select-none font-medium"
            style={{
              left: `${((p.x + p.w / 2) / W) * 100}%`,
              top: `${((p.y + p.h / 2) / H) * 100}%`,
              transform: "translate(-50%, -50%)",
              fontSize: `${p.size}rem`,
              color: `oklch(${p.lightness} 0.12 145)`,
              lineHeight: 1,
            }}
            title={`${p.word} — ${p.count}`}
          >
            {p.word}
          </span>
        ))}
      </div>
    </div>
  );
}
