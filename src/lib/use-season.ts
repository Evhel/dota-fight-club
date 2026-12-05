import { useNavigate, useSearch, useRouterState } from "@tanstack/react-router";
import { resolveSeason, type SeasonId } from "./seasons";

export function useSeason() {
  const search = useSearch({ from: "__root__" });
  const season = resolveSeason(search.season);
  const navigate = useNavigate({ from: "/" });
  const from = useRouterState({ select: (state) => state.matches.at(-1)?.fullPath ?? "/" });
  const setSeason = (value: SeasonId) =>
    navigate({ from, search: (previous) => ({ ...previous, season: value }) });
  return { season, setSeason };
}
