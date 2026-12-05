import type { MatchRow } from "./types";

export type SeasonId = 2 | 3;
export const DEFAULT_SEASON: SeasonId = 3;
// After November 5, inclusive of midnight November 6 in Moscow.
export const SEASON_3_START = Date.parse("2026-11-06T00:00:00+03:00");
export const SEASON_1_URL =
  "https://docs.google.com/spreadsheets/d/1eWdSEiJrhVUUe84iyFrD9SlGWktPkVfD7UXd-gaUZug/edit?gid=0#gid=0";

export function resolveSeason(value: unknown): SeasonId {
  return value === 2 || value === "2" ? 2 : DEFAULT_SEASON;
}

export function validateSeasonSearch(search: { season?: unknown }): { season?: SeasonId } {
  // A missing value must stay absent here: a default would overwrite the
  // retained season when navigating to a route without explicit search params.
  return search.season === undefined ? {} : { season: resolveSeason(search.season) };
}

export function matchSeason(match: Pick<MatchRow, "start_time">): SeasonId {
  return Date.parse(match.start_time) >= SEASON_3_START ? 3 : 2;
}

export function filterSeasonMatches(matches: MatchRow[], season: SeasonId): MatchRow[] {
  return matches.filter((match) => matchSeason(match) === season);
}
