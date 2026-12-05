import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  filterSeasonMatches,
  matchSeason,
  resolveSeason,
  validateSeasonSearch,
} from "../src/lib/seasons.ts";
import {
  createRootRoute,
  createRoute,
  createRouter,
  createMemoryHistory,
  retainSearchParams,
} from "@tanstack/react-router";
import { buildIdentities, computeAllPlayerStats, computeGlobalStats } from "../src/lib/stats.ts";
import { computeHeroDetails } from "../src/lib/hero-details.ts";
import { computeConnections, connectionScore } from "../src/lib/connections.ts";

test("new visits default to season 3; explicit season 2 stays selectable", () => {
  for (const value of [undefined, null, "", 1, "bad", 3, "3", [2]]) {
    assert.equal(resolveSeason(value), 3);
  }
  assert.equal(resolveSeason(2), 2);
  assert.equal(resolveSeason("2"), 2);
});

test("the whole of November 5 belongs to season 2 in Moscow", () => {
  const rows = [
    { match_id: 1, start_time: "2026-11-05T00:00:00+03:00" },
    { match_id: 2, start_time: "2026-11-05T20:59:59Z" },
    { match_id: 3, start_time: "2026-11-05T21:00:00Z" },
    { match_id: 4, start_time: "2026-12-05T12:00:00+03:00" },
  ];
  assert.deepEqual(rows.map(matchSeason), [2, 2, 3, 3]);
  assert.deepEqual(
    filterSeasonMatches(rows, 2).map((row) => row.match_id),
    [1, 2],
  );
  assert.deepEqual(
    filterSeasonMatches(rows, 3).map((row) => row.match_id),
    [3, 4],
  );
  assert.equal(rows.length, 4, "selection must not change source data");
});

test("router retains season 2 for tabs and links with their own search parameters", async () => {
  const root = createRootRoute({
    validateSearch: validateSeasonSearch,
    search: { middlewares: [retainSearchParams(["season"])] },
  });
  const home = createRoute({ getParentRoute: () => root, path: "/" });
  const matches = createRoute({ getParentRoute: () => root, path: "/matches" });
  const player = createRoute({
    getParentRoute: () => root,
    path: "/player",
    validateSearch: (search) => ({ nick: search.nick }),
  });
  const router = createRouter({
    routeTree: root.addChildren([home, matches, player]),
    history: createMemoryHistory({ initialEntries: ["/?season=2"] }),
  });
  await router.load();
  assert.equal(router.buildLocation({ to: "/matches" }).search.season, 2);
  const target = router.buildLocation({ to: "/player", search: { nick: "???&" } });
  assert.equal(target.search.season, 2);
  assert.equal(target.search.nick, "???&");
  assert.equal(router.buildLocation({ to: "/matches", search: { season: 3 } }).search.season, 3);
  await router.navigate({ to: "/matches" });
  assert.equal(router.state.location.search.season, 2);
  await router.navigate({ to: "/player", search: { nick: "???&" } });
  assert.equal(router.state.location.search.season, 2);
  assert.equal(router.state.location.search.nick, "???&");
});

test("global, player, hero records and connections cannot leak across seasons", () => {
  const data = JSON.parse(
    readFileSync(new URL("../src/data/matches/9034069535.json", import.meta.url), "utf8"),
  );
  const old = { match_id: 1, start_time: "2026-11-05T20:59:59Z", data: structuredClone(data) };
  const fresh = { match_id: 2, start_time: "2026-11-05T21:00:00Z", data: structuredClone(data) };
  for (const row of [old, fresh]) {
    row.data.match_id = row.match_id;
    row.data.start_time = row.start_time;
  }
  old.data.winner = "dire";
  fresh.data.winner = "radiant";
  const me = data.radiant_team[0];
  old.data.hero_damage[me.nickname] = 999999;
  fresh.data.hero_damage[me.nickname] = 123;
  const all = [old, fresh];
  for (const season of [2, 3]) {
    const matches = filterSeasonMatches(all, season);
    const identities = buildIdentities(matches);
    const players = computeAllPlayerStats(matches, identities);
    const global = computeGlobalStats(matches, identities, players);
    const hero = computeHeroDetails(matches, me.hero);
    const player = players.find((p) => p.steam_id === String(me.steam_id));
    const relation = computeConnections(String(me.steam_id), matches, identities)[0];
    assert.equal(global.total_games, 1);
    assert.equal(global.radiant_wins, season === 3 ? 1 : 0);
    assert.equal(player.games, 1);
    assert.equal(player.wins, season === 3 ? 1 : 0);
    assert.equal(hero.summary.games, 1);
    assert.equal(hero.records.top_dmg.value, season === 2 ? 999999 : 123);
    assert.equal(hero.records.top_dmg.match_id, season === 2 ? 1 : 2);
    assert.equal(connectionScore(relation, "all").games, 1);
  }
});
