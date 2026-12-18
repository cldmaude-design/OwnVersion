# Stage 24: every resource useful, every choice real (handoff, 2026-12-18)

Branch `claude/stage-24-choices`, made from `claude/hybrid-pets` at b8872a3 (business deals included). **Pushed as its own branch. Not live, not merged.** `CFG.lightStage` is 24 here, so merging this branch into the live build turns it on. Every rule is behind `on(24)`, every number in CFG under "stage 24".

## CHECKPOINT (2026-12-18, 03:45, work in progress)
Done: all 37 screen tests pass (ui-light and ui-civ56 were outdated tests); stages 8 and 11 to 20 give the same sim output as `claude/hybrid-pets`, checked before the first tuning round, so check again; `--verify` is exact (the sim slept through market days); endless Money on the Exchange closed for stage 24 (the live game, stage 20, still has it: buy a crashed business in bits, sell in one go, about +25% each time).
First tuning round is in: dearer rares and cheaper Money for deep research, land costs Crystal, plating costs Titanium, 3 more spots on Crystal worlds, EMP Grid +25%, water makes room, a Farm sells part of its harvest.
Still to do: Farm is too strong and Factory too weak, the Tourist Liner earns nothing, deep lines and raid preparations not settled; final sims, before and after table, ten insights, full tests, docs. Compare choices with `STUDY=1 node tools/hybrid-sim.js ... --json x.json && node tools/sim-study.js x.json`.
The sections below are from BEFORE this work.

## Owner's requests (all from one chat)
1. Every resource useful enough to exist; every choice a real one.
2. Losing raids should hurt a lot. A high level raid that fails completely can wipe out a colony; otherwise damage in proportion to how badly the defense failed.
3. Cash very important. Investing is worthwhile, investing in other players' businesses far more, owning one the most. A cap on investing in your own business, strong reasons to invest in others'. Businesses integral and interesting.
4. All resources valuable, all research of value, all research paths valid, strategy key to every major element.
5. A few more warships, each with value against certain enemies.
6. All buildings worth their cost; if not, remove the fat.
7. A comprehensive bug check when it is done.
8. Sim runs with no strategy, some strategy, and advanced play that uses many mechanics, on a fully up-to-date sim; then ten major insights.

## What is built
| Problem | Answer |
|---|---|
| Perennial Strains stopped the Auto-Replanter | It now brings crops in after half the usual window (`perennialWait`) |
| Science, Crystal, Titanium, Quantum, Alien Tech had no late use | Deep research: six endless lines, one per branch, opened by that branch's tier 5 (`DEEP`). Top building levels need Crystal and Quantum. Alien Forge: 3 Alien Tech gives 60 Titanium |
| Orbital Assembly lost to Terraforming | Crews go on with the next level by themselves, +15% colony defense, repairs take half as long |
| Excavators, Deterrence Grid, Rare Planet Detection, Long-Range Survey | Stronger or new effects (`TECH24`) |
| Divert power was worse than a fitting order | It keeps the order's higher bonus |
| Lush and Ocean homes the same | Lush 15% more room, Ocean +40% Money from taxes and markets |
| Farm and Factory roles weak | Farm 35% more room; Factory one more construction and +20% from businesses there |
| Four business kinds the same | Each earns by its surroundings (`BIZ_SITE`), grows on other resources (`BIZ_GROW`) and has a perk (`BIZ_PERK`) that Partners and Co-owners share |
| Habitability buildings useless after day 7 | Comfort: points past the cap open up to 5 more spots. Decorations take no spot |
| Storage, Water Purifier, Cargo Ship, Tourist Liner | Storage protects the stockpile; water speeds crops; docked cargo ships lift business takings; tours pay an hour of the host colony's Money |
| Losing cost nothing | Levels lost = 7% + 45% x severity of the colony; more stolen; the colony is damaged (half production, no building) until repaired or paid for. A raid of strength 200+ with severity 0.5+ destroys a colony even with ships there. Never the home, and not when the owner has been away a day or more |
| Money bought no growth | Land: Money buys up to 10 more building spots per colony. Research and buildings from level 3 cost Money |
| Business returns | First business 3,000 Money + 3,000 metal, each next one x2. Takings 2,500 a day at price 100. Other players' shares pay 0.8% a day plus the cut. Cap x0.25 in your own, x1.5 in others'. Levels 4 and 5 need 10,000 / 25,000 from backers (not for a lone player) |
| Warships | Flame Corvette (2x Gloom Swarm, Blight Spores), Lance Frigate (2x Shard Hive, Null Legion), Shield Tender (+15% to ships beside it, 2 count) |

Tried and removed: hired building crews for Money. They added no growth, because building spots are the limit.

## Measured (sim, casual:3, 28 days; bots are guesses)
- Old build: science 8% used, crystal 5%, titanium 9%, quantum 1%, alien tech 0%. During tuning: 55%, 46%, 25%, 27%, 22%. **Not measured again after the last changes (land, cheaper businesses).**
- Raids won in weeks 3 and 4, last full run of all three styles: none 64%, some 86%, advanced 94%. After land and cheaper businesses: some 78%, advanced 90%, **none not run again**.
- Without businesses: 54 fewer building levels (306 against 360).
- 20,000 Money held 28 days: trading planet +53%, another player's level 1 business +165%. A level 1 business earns its owner about 120,000.
- Terraforming against Orbital Assembly: no measurable difference in levels (was 58). **Forks, homes, roles and orders were last compared before land and cheaper businesses.**

## STILL WEAK (fix, prove or remove these)
Resources (share of what is earned that gets spent, some-strategy casual players, measured before land and cheaper businesses):
| Resource | Spent | State |
|---|---|---|
| Alien Tech | 22% | WEAK. No specific fix planned yet |
| Titanium | 25% | WEAK, and uneven: some players have almost none, others thousands. Stays out of the Market (owner's rule) |
| Quantum | 27% | WEAK. No specific fix planned yet |
| Crystal | 46% | Better (was 5%), not proven enough |
| Science | 55% | Better (was 8%) |
| Minerals, Energy, Metal, Money, Food | 73% to 96% | Good |

Choices:
| Choice | State |
|---|---|
| Farm role | WEAK. No measurable benefit over no role |
| Deterrence Grid or EMP Grid | WEAK. Deterrence still wins about 4 fewer elite raids per player |
| Rare Planet Detection or Long-Range Survey | NOT PROVEN. Both stronger, no clear difference measured |
| Crystal home | Grows slower (about 26 levels), wins more elite raids. Check that it is a fair trade |
| Four kinds of business | NOT TESTED against each other |
| Six deep research lines | NOT TESTED against each other (`DEEPLINE=x` in the sim) |
| Tourist Liner | NOT TESTED. The sim's players never use it |
| Seal the stores, Shelter colonists | NOT TESTED as a choice during a raid. As standing orders they lose about twice as many raids |
| Every building | Has a purpose, NOT PROVEN worth its cost |

Strategy gap: raids were already like this before stage 24 (stage 20: 61 / 87 / 95% of late raids won by none / some / advanced; stage 24: 64 / 86 / 94%). What stage 24 changed is growth: building levels on day 28 were 219 / 208 / 199, then 201 / 278 / 247. With land and cheaper businesses some has 360 and advanced 387; **none was not run again, so the final gap is not confirmed.**

## Tests
- `run.js node`: 38 of 38 files pass. New: `civ-choices-test` (52 checks, with 9,000 random moves; `SEED=n` for another game; 25 seeds had no crash, NaN or negative stock), `ui-choices-test` (port 8843).
- `run.js ui` was stopped halfway: 13 files passed. `ui-light-test` failed 3 checks and `ui-civ56-test` had a step that found no Cheer button. HYBRID-LIVE-HANDOFF.md already lists a `ui-light-test` failure at "click Visit Bolt". Both stop at the same thing: finding a friend's planet on the star map by the owner's name, which c67c2e3 moved out of the planet's label. Probably the tests need updating, not the game; not confirmed. The rest of the list did not run.
- Stages 8 and 11 to 20 gave the same sim output as before, checked before the business and warship rules went in, and 8, 14 and 20 again with the new sim. **Check all of them again against `claude/hybrid-pets`.**

## To do
1. Finish the screen tests; look into ui-light and ui-civ56 (do they fail on `claude/hybrid-pets` too?).
2. Bug check: the hash check above, `hybrid-sim.js --verify --runs 2` (one seed differed between the fast and slow way in an early run: a missing `ex` record; find out if the old build does it too), more SEEDs.
3. Final sim: none / some / advanced for casual and regular (`UNSKILLED=1`; default; `SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`), then the comparisons again, then the ten insights.
4. Look at: raids a bit harder for some-strategy players since land (78%); Alien Tech, Titanium and Quantum still the least used; crystal homes grow slower; whether each building earns its spot.
5. Add lessons to DEVELOPING.md. Ask the owner before pushing to any existing branch or going live.

The sim for this stage is `tools/hybrid-sim.js` here (from `claude/hybrid-sim-month1` f3f324a, plus bots for stage 24 and takeovers). Switches: `NOBIZ=1`, `WARSHIP=lancer`, `DEEPLINE=xeno`.
