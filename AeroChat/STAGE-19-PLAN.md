# Stage 19 plan: safety net, building choices, Money for defense (outline, nothing built)

Order set by the owner (2026-12-17): stage 18 = `STAGE-18-PLAN.md`, stage 19 = these three ideas (4 to 6 of the short list), stage 20 = `STAGE-20-MONEY-PLAN.md`.
Measure stage 18 first: these three are tuned on top of it. Not simulated yet. Each needs a plan with sim numbers and the owner's yes before code.

## 4. A shield after a heavy loss
- Like Clash of Clans' shield after a raid or Travian's protection: a colony that just lost a big raid can't be raided again for a while (`lossShieldHours` in CFG, behind `on(19)`). There's already `absentCooldownHours` (48) for colonies whose owner is away; this one is for everyone, after a heavy loss only.
- Why: stage 18 makes raids harder. This keeps a bad day from turning into a bad week, so play-and-leave still works.
- Cost: small (a timestamp on the colony, the raid roll skips it, one line in the report and on the colony screen).
- Sim: count raids lost in a row, before and after.

## 5. Neighbour bonuses for buildings
- Like Civ 6 districts or Islanders: some buildings give more next to the right neighbour (mine beside storage, farms together, lab beside a park). The bonus shows before you build, so nobody has to guess.
- Why: today a random build order grows as fast as a planned one (216 vs 205 buildings on day 28). This makes planning pay without hurting anyone who doesn't plan.
- Cost: medium (the rule, a hint on the build screen, and a sim bot that places by neighbours, so the gap can be measured).
- Target: a planned colony out-grows a random one by about 10 to 15% by day 28.

## 6. Money spent on defense before a raid you can see coming
- Turns spare Money into a choice: during a raid warning (or as a standing purchase that kicks in while you're away), Money buys a short defense boost. Today raid supplies (ammo, plating) cost mostly other resources.
- Why: unskilled players hold 220k unused Money; smart players spend it. Ties in with stage 20, where Money becomes as central as Metal.
- Cost: medium (a supply or standing purchase paid in Money, priced against a day's Money income: about 16,600 by day 28).
- Rules: no daily must-do; a standing purchase is optional and capped.
