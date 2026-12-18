# Stages 22 and 23 plan: Better pets (22a, 22b and 23 built and tested, not live; the desktop pet not built)

Goal: pets that are fun all day in the chat, not only in Star Colonies. Built on the stage 21 branch (`claude/hybrid-art-fixes`).
Order: **22a** (fix and personality), **22b** (adventures and growth), **23** (together). One chat per part.
All numbers below are first guesses to tune, not measured. No code before the owner's yes.

## Why (measured on today's `pet.js`, 400 simulated pets per row, 30 days)
| Visits a day | Radiant | Cheery | Scruffy |
|---|---|---|---|
| 2 (8:00 and 19:00, or 18:00 and 22:00) | 0% | 0% | 100% |
| 3 (8:00, 17:00, 22:00) | 22% | 64% | 14% |
| 5 | 96% | 5% | 0% |

- The simulated player did everything right at each visit, so the form only measures how often you show up.
- An adult left alone dies in about 2.5 days. About 6 alerts a day. Nothing new after day 6.
- Weight goes up with every meal and down only by winning the guessing game. Often-fed pets pass 40 in about a month and get sick more.
- Growing up is 5% more size per level plus sparkles. The four species act the same. Friends see a pet only in Get Info.

## Rules for every part
- Never punish being away. Good things wait for you; nothing is lost.
- Rewards are mostly looks, stickers and reactions. Pets never become needed to win in Star Colonies.
- Not included (owner's choice): paid extras, trading items, decorating rooms or placing souvenirs.
- Desktop only, like the rest of AeroChat.

---

# Stage 22a: fix the chores, put the pet in the chat

### 1. No more dying, no more nagging
- Pets can't die. Unhappy for long = sad and sleepy, and it perks up after one visit.
- Gone: care mistakes, scolding, discipline, weight, the lights chore, and Daycare (nothing left to pause).
- Mess tidies itself after a few hours. Cleaning it yourself still gives Fun.
- Sickness is rare, needs one dose, and clears by itself after a day.
- At most one pet alert a day, and it's friendly ("Bubbles found something to show you").
- Pets that already died can come back from the Star Garden, one at a time. Pets in Daycare come home free.

### 2. The pet lives in the chat
- A small pet sits in a strip above the message box, one per person in the room.
- Hops while its owner types. The `typing` event already goes to the room, so this needs no new traffic.
- `/me dances`: the pet dances. Dice rolls: it cheers on a high roll and hides on a low one.
- Naps when its owner is away. Runs in when someone joins.
- Click a friend's pet to pat it or throw a snack. The owner sees who did it. Limit: one snack per person per pet per day.
- Off switch in preferences: "Show pets in chat". With more than 8 people, show only those who talked recently.
- No lines in the message log, so it never becomes spam.

### 3. Personality and tastes
- Each pet hatches shy, chaotic, greedy or brave. Pets that exist today get one at random, shown as a small surprise.
- Two secret favorite foods, one it hates, one favorite toy. You find out by trying, and it's noted on the pet's card.
- About 15 short lines per personality, shown in a bubble over the pet, now and then.
- It remembers who pats it most and greets that person first.

**Tests:** a pet left alone for 30 days is alive; no path leads to `dead`; an old dead pet can return; alerts never exceed one a day; snack limit; the off switch; blocked people can't touch your pet.

### Result of 22a (built on `claude/pets-22a`, not live)
All of 1 to 3 above is in, behind `CFG.stage` in `pet.js` (22; `AEROCHAT_PET_STAGE=21` gives the old pets back, also on a newer save).

| Simulated, 30 days | Before | Now |
|---|---|---|
| Visits at 8:00 and 19:00, or 18:00 and 22:00 | 100% Scruffy | 100% Radiant, full and happy after every visit |
| Alerts a day | about 6 | at most 1 |
| Left alone for 30 days | dead in about 2.5 days | alive, sad and sleepy, happy after one visit |

Choices the plan left open (easy to change, all in `CFG`):
- **Adult form until 22b:** counts the days you visited and only goes up. 3 days = Cheery, 5 = Radiant. Adults from before keep theirs. Star Colonies bonuses are the same 3, 4 and 5, but more players will now reach 5.
- **Health is off the screen:** nothing lowers it any more. Three meters are left.
- **8 foods and 4 toys**, free. 4 sweets a day, meals until full. 22b can give each stat two foods.
- **The daily note is real:** the pet shows you a hint about one food, or a small treasure when you know them all.
- **Evenings:** a pet stays awake while its owner is signed on and active, and you can feed a napping pet. Before, pets slept from 21:00, when people chat.
- **Star Garden:** bringing one back swaps it with the pet you have. Nothing is lost, and you can swap again.
- The food and toy icons are normal emoji, not pixel art.

---

# Stage 22b: adventures, friends, growing up

### 4. Adventures
- Send the pet out for 1, 4 or 8 hours. It comes back by itself and waits with what it found.
- It returns with a two or three line story and one find: a sticker, a toy or, rarely, a hat.
- A collection book shows what you have and what's still hidden. Start with 40 stickers in 5 places.
- Doubles become crumbs, and enough crumbs let you pick a missing sticker. No endless bad luck.
- If you have colonies, it can visit a real planet on the Star Map. Looks and story only.

### 5. Pet friends and gifts (added)
- A friend's pet can come along if the friend says yes once.
- Adventures, pats and time in the same room make two pets friends, then best friends.
- Friends sometimes bring each other a small gift from the book. Best friends sit together in the chat strip.
- Gifts are found by the pets, never picked by players, so this isn't trading.

### 6. Food that raises stats (added)
- Four stats: speed, brains, charm, strength. Each food raises one. Favorites count a bit more.
- The limit is per day, so you can't rush it and missing a day costs nothing.
- The stats matter for the adult form now and for races in stage 23.

### 7. Adult forms that look different
- Eight forms, two per stat. Which of the two depends on what you did together most:

| Top stat | Mostly adventures | Mostly chat and play |
|---|---|---|
| Speed | Explorer | Racer |
| Brains | Stargazer | Gamer |
| Charm | Pop star | Party pet |
| Strength | Guardian | Chef |

- Each form has its own outfit, its own idle move and one chat trick. No form is better than another.
- Today's adults keep their look and can choose to grow into a new form once.
- Friendship level replaces the end at day 6: it keeps rising and unlocks tricks and lines. It never goes down.

**Star Colonies:** today Scruffy, Cheery and Radiant give 3, 4 and 5 habitability. New forms take those same values from the friendship level instead, so the highest bonus stays what it is.

**Art:** the big cost. Draw one form on all four species first and get a yes before drawing the other seven.

**Tests:** adventure ends while the server is off; no double reward from two clicks; crumbs always finish the book; every form gives a valid Star Colonies bonus; old adults keep their form.

---

### Result of 22b (finished on branch `claude/pets-22b`, not live)
Tests: `run.js node` 29 of 29, `run.js ui` 30 of 30, `ui-pet` 2 of 2. All eight forms checked in the page in both looks, idle habit and `/me shows off`: `tests/ui-pet-forms-shot.js` makes one sheet (`forms-1-sheet.png`).
Parts 4 to 7 are in, behind `on(23)` in `pet.js` (`CFG.stage` 23; `AEROCHAT_PET_STAGE=22` gives 22a back, also on a newer save).

| Simulated, 200 pets | Stickers on day 7 | Day 30 | Book full |
|---|---|---|---|
| One 8-hour trip a day | 6 | 21 | about day 87 |
| A 4-hour and an 8-hour trip a day | 11 | 34 | about day 42 |
| Four 1-hour trips a day | 20 | full | about day 22 |

Choices the plan left open (all in `CFG`):
- **Foods:** noodles and popcorn = speed; berries and soup = brains; ice cream and cookie = charm; rice ball and pancakes = strength. 3 points a day in total; a favorite counts 1.5, a hated food 0.5.
- **On the road:** needs stand still. A pet can be called home early, without a find. The next trip waits until the last find is unpacked.
- **Finds:** 8 hours gives the best odds of a rare sticker, a toy or a hat. A double is 1 crumb, 5 crumbs pick a missing sticker.
- **Travelling together:** one yes works both ways and can be stopped. Only for friends who haven't blocked each other. Both pets are out, and each finds something.
- **Pet friends:** ten minutes in one room or a pat counts as one day, a trip adds one more. 3 = friends, 7 = best friends. Counted per pet (owner and generation).
- **Forms:** top stat, then adventures against play and chat. Today's adults choose once. Shop hats replace the outfit's hat, shades go with it.
- **Star Colonies:** `L.form` keeps the old three names and never gets worse; the new form is `L.look`.

---

# Stage 23: together

### 8. Pet races and real games
- Races in the chat room, 2 to 6 pets, about 30 seconds, everyone watches. Stats help, luck matters, small cheers from the room help a little.
- Two real mini-games replace the left-or-right guess: catch the bubbles (reflexes) and copy the pattern (memory).
- Bubbles stay at today's limit of 15 a day for all pet games together, so the economy doesn't move.

### 9. The room pet, with a memory (part added)
- One shared pet in the main room. Anyone can feed and play with it.
- It remembers who fed it, who played and who ignored it, and says so in its lines. Teasing, never mean.
- When it's sick, three different people have to help. With fewer than three people active that day, one is enough.
- A weekly scrapbook page: who helped most, and what happened.

### 10. Eggs from two pets
- Two best friends' pets can have an egg if both owners say yes. Each owner gets one.
- The baby mixes color, species and personality. Your first pet stays; switch between pets on the pet card.

### 11. A pet on your desktop
- The pet walks along your taskbar and hops while you type in AeroChat.
- A small see-through Electron window, off until you turn it on. Clicks outside the pet go to your desktop.
- It reacts only to AeroChat. It never reads what you type in other programs.
- Build this last: it needs a new installer, and it's the part most likely to behave differently per PC.

**Tests:** race result decided on the server; sick room pet can always be cured; both owners must agree to an egg; desktop pet off by default.

### Result of 23 (built on branch `claude/pets-23`, not live)
Switch: `CFG.stage` 24 (default). `AEROCHAT_PET_STAGE=23` gives 22b back, 22 gives 22a. Every number is in `CFG.games`, `CFG.bubbles`, `CFG.pattern`, `CFG.race`, `CFG.room` and `CFG.egg`.
- **Games:** "Catch the bubbles" (24 bubbles in 20 s, catch 14) and "Copy the pattern" (4 colors, starts at 3, reach 6). The server keeps the bubbles and the pattern, refuses an answer that comes too early, and ignores made-up or double catches. The guessing game is gone. A win pays 3 Bubbles from one pot of 15 a day for all games and races together.
- **Races:** `/race` starts or joins one in any room (2 to 6 pets, 20 s to join, 30 s run), `/cheer Name` once per race. The server picks the order before anyone sees it run; the page only shows it. Luck 60%, stats 40%, a cheer +2%. Measured: equal pets 50/50, a week of speed food against none about 67%, a month about 80%. The winner's prize comes from the same 15. Nothing goes into the message log. Blocked people can't race or cheer each other.
- **Room pet:** Pebble lives in the Lobby strip. Anyone can feed it and play with it once a day; it remembers who did and says so (a favorite, a gentle tease for people who come but never help). Sick about once a week, never two days in a row. Three helpers cure it, or one when fewer than three people came that day, and it gets better by itself after 48 hours, so it can always be cured. A scrapbook page each week (who helped most, meals, games, what happened), the last 8 kept. Saved in `roompet.json`.
- **Eggs:** click a best friend's pet, "Ask for an egg". Nothing happens until the other owner says yes on their card. Then each owner gets an egg (species from one parent, color from the other, personality from one) that waits with their other pets; the first pet stays. "Switch" on the card hatches it. Once a week, 8 pets at most, grown-ups only, not while on an adventure. Blocked people can't.
- **Old saves:** a 22b save gets `eggAt` in `ready()` and works; 22b's tests still pass pinned to `AEROCHAT_PET_STAGE=23`.
- **Desktop pet: not built.** It needs a new installer and its own chat (see the stage 23 prompt).
Tests: `pet-together-test` (rules and server, port 8838) and `ui-pet-together-test` (page, port 8839). `run.js node` 30 of 30, `run.js ui` 31 of 31. Pictures: `together-1-roompet.png` to `together-5-egg.png`.

---

# For the builder
| What | Where |
|---|---|
| Rules, stats, adventures | `pet.js` (timestamps only, no timers, random source passed in) |
| Requests, snacks, races, room pet | `server.js`: `case 'care'`, `'say'` (dice, `/me`), `'typing'`, `SHOP` |
| Screens | `public/index.html`: `drawPet`, `drawCare`, `habitatInto`, `setEco` (alerts) |
| Pixel art | `public/pxpet.js` (pixel look) **and** `petSVG` in `index.html` (other look) |
| Star Colonies | `civ.js` `CFG.pet` and `petBonus`. It only gets the `petOf` snapshot; keep it that way |

- The stage switch `CFG.lightStage` is in `civ.js`, and pets aren't. Give `pet.js` its own switch.
- `CFG.pet` has no row for a new form, and `petBonus` then gives nothing. Send one of the three old names in the snapshot.
- Old saves: add new fields with defaults in `ensure()`. Don't delete old ones, so going back a version works.
- `pet-sim-test.js` tests today's dying, mistakes and forms: those checks need rewriting in 22a.
- `server.js` and `pet.js` changes need a new install, not a hot update.

## Done when
- A player who visits twice a day gets a full, happy pet, and nobody gets more than one alert a day.
- The pet does something you notice in the chat without opening a window.
- There is something new to find after day 6, day 14 and day 30.

## Decided
1. Pets never die (no "hard mode" egg).
2. Pets show in chat by default, with an off switch.
3. Four ideas added: pet friends and gifts, food stats, curing the room pet together, remembering who helped.

Points 1 and 2 were built this way in 22a when the owner asked for stage 22.
