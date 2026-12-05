import { useQuery } from "@tanstack/react-query";
import { STATIC_MATCHES } from "./static-data";
import type { MatchRow } from "./types";
import { useMemo } from "react";
import { useSeason } from "./use-season";
import { filterSeasonMatches } from "./seasons";

export const matchesQueryKey = ["matches"] as const;

export function useMatches() {
  const { season } = useSeason();
  const matches = useMemo(() => filterSeasonMatches(STATIC_MATCHES, season), [season]);
  return useQuery({
    queryKey: [...matchesQueryKey, season],
    queryFn: async (): Promise<MatchRow[]> => matches,
    initialData: matches,
    staleTime: Infinity,
  });
}
