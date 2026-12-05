import { useQuery } from "@tanstack/react-query";
import { STATIC_AWARDS, type StaticAward } from "./static-data";
import { useSeason } from "./use-season";
import { useMemo } from "react";

export type Award = StaticAward;

export const awardsKey = ["awards"] as const;
export const AWARD_LINK =
  "https://docs.google.com/spreadsheets/d/1eWdSEiJrhVUUe84iyFrD9SlGWktPkVfD7UXd-gaUZug/edit?gid=0#gid=0";

export function useAwards() {
  const { season } = useSeason();
  const awards = useMemo(() => STATIC_AWARDS.filter((award) => award.season === season), [season]);
  return useQuery({
    queryKey: [...awardsKey, season],
    queryFn: async (): Promise<Award[]> => awards,
    initialData: awards,
    staleTime: Infinity,
  });
}
