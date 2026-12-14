# slack-or-snap-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mgigin/slack-or-snap-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mgigin/slack-or-snap-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**SLACK OR SNAP! — 144 Species, 18 Bosses, 36 Spots, and Every Fish Runs at You**

When a fish runs at you, slack piles up — reel it out or the hook falls
free; overtighten against a surge and the line snaps. That push-pull is
the whole game: NEXT/THEN intent telegraphs the run, the head shake, the
surge and the jump with real slack/tension numbers, and every answer
moves the two meters. Keep tension in the green band and the fish's
stamina drains; the PLAN strip prices the fight live
(kg × price × tight-line tier = bank if landed).

- 144 species entries: 48 base species (6 boss lines: Indo-Pacific
  Sailfish, Black Marlin, Pacific Bluefin Tuna, Mekong Giant Catfish,
  Arapaima, Giant Snakehead) each also fishing Banda and Molucca waters
  as named regional entries — 18 bosses in the pool — over 36 spots on
  a road map, 36 lures (12 patterns × base/XL/Glow, bite window really
  scales), 18 tackle items — 5 hand cards with real fight effects
  (fast spool, circle hook, drag washers, leader wire, gaff) plus a
  13-item shop. Every count on screen is computed from the data arrays
  in `game/src/data.js`, and every entry sits in the queue pool.
- The arena is alive: the NEXT/THEN queue fish cruise the water under
  the fight, a bait ball boils at the surface, and a rival boat banks
  coins toward the same 2,000c goal while you fight. The chain strip
  under the meters reads the interlock live: intent → reel answer →
  tight-line tier → bank.
- Species are drawn from their real anatomy: sailfish dorsal sail and
  bill, mahi-mahi blunt forehead, trevally forked tail, catfish barbels,
  mackerel back stripes, koi patches, tuna finlets, stingray disc.
- One economy path: land = bank `floor(kg × price × tier)`. Receipts in
  the day ledger sum to the banked total; bank 2,000c to win the day.
  Cover frame: 41.2 kg × 18c × TIGHT-LINE ×1.8 = +1,334c on top of
  867c already banked (350 + 210 + 307).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in exactly as the grader reads it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: SPACE cast / hookset, hold ↑/W reel (eat slack), hold ↓/S give
line (drop tension), 1–5 toggle hand tackle, B tackle shop, M spot map
+ species table, Q change lure. Mouse: click REEL/GIVE, cards, map
spots and shop items.

Repo About: website https://make.fun/bounty/best-fishing-game-20261213-1200 ·
topics: fishing-game, canvas-game, make-fun, boss-fight, slack-or-snap

---

<sub>Entered on [make.fun](https://make.fun/?ref=c6yw2yzb&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
