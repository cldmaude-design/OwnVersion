// AeroChat virtual pet: a pocket-pet life simulation that runs on the server.
// The pet keeps living while its owner is offline: needs drop, it sleeps at night (host PC's clock) and grows up.
// Since stage 22 it can't die and asks for nothing: see "Stage 22a" below. Before that it could get sick and die of neglect.
// Everything is computed from timestamps in 5-minute steps, so nothing needs a timer.
// All functions take `t` (ms) and an optional random source so tests can fast-forward.

const STEP = 5 * 60000;          // simulation step
const HOUR = 3600000;
const MAX_CATCHUP = 21 * 24 * HOUR;

// Pets have their own stage switch (Star Colonies has CFG.lightStage in civ.js). 21 = the old rules, 22 = better pets.
const CFG = {
  stage: Number(process.env.AEROCHAT_PET_STAGE) || 22,
  need: { food: 3, foodAsleep: .75, fun: 2.5, funAsleep: .5, rest: 16, tire: 4 }, // points an hour
  floor: 5,                 // needs never go lower
  perkTo: 60,               // one visit lifts a sad pet to this
  sleepyAfterH: 24,         // sad for this long: it dozes until you come
  upMin: 10,                // stays awake this long after you did something
  mess: { max: 2, everyH: [4, 8], tidyH: 4 },
  sick: { everyDays: 25, clearsH: 24 },
  snacksPerDay: 4,
  formDays: { cheery: 3, radiant: 5 }, // days with a visit; the form never gets worse
  noticeGapH: 20,           // and never two on one calendar day
  patEverySec: 30, patKept: 40, visitsKept: 6,
};
const on = n => CFG.stage >= n;

// Life stages by age (time spent in daycare doesn't count).
const STAGES = [
  { key: 'egg', name: 'Egg', until: 5 * 60000 },
  { key: 'baby', name: 'Baby', until: 24 * HOUR },
  { key: 'child', name: 'Child', until: 3 * 24 * HOUR },
  { key: 'teen', name: 'Teen', until: 6 * 24 * HOUR },
  { key: 'adult', name: 'Adult', until: Infinity },
];
// Adult form depends on care mistakes made while growing up.
const FORMS = {
  radiant: { name: 'Radiant', level: 5, max: 3 },
  cheery: { name: 'Cheery', level: 4, max: 6 },
  scruffy: { name: 'Scruffy', level: 3, max: Infinity },
};
const DAYCARE_FEE = 15;          // Bubbles per started day
const PLAY_ROUNDS = 5, PLAY_REWARD = 3, PLAY_REWARDS_PER_DAY = 5;
const SNACKS_BEFORE_TUMMYACHE = 4;
const MAX_POOPS = 4;
const HEAVY = 40;                // weight where sickness risk starts

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const isNight = t => { const h = new Date(t).getHours(); return h >= 21 || h < 8; };
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const between = (rnd, a, b) => a + rnd() * (b - a);

function newLife(t, gen = 1, rnd = Math.random) {
  return {
    gen, born: t, last: t,
    food: 80, fun: 80, energy: 100, health: 100, weight: 10, disc: 0,
    poops: 0, sick: 0, asleep: false, lights: true,
    misbehave: 0, mistakes: 0, flags: {}, form: '',
    daycare: 0, dead: null, pats: 0,
    nextPoop: t + STAGES[0].until + between(rnd, 2, 3.5) * HOUR,
    nextMisbehave: t + STAGES[0].until + between(rnd, 6, 10) * HOUR,
    snacks: { day: '', n: 0 }, plays: { day: '', n: 0 }, game: null,
    memorial: [],
  };
}

// Gives older pets (from before the virtual-pet update) a life, already grown to their old level.
function ensure(pet, t = Date.now(), rnd = Math.random) {
  if (pet.life) { if (on(22)) ready(pet.life, t, rnd); return pet; }
  const lvl = pet.level || 1;
  const life = newLife(t, 1, rnd);
  const ageFor = { 1: 2 * HOUR, 2: 25 * HOUR, 3: 73 * HOUR }[lvl] ?? 7 * 24 * HOUR;
  life.born = t - ageFor;
  if (lvl >= 4) life.form = lvl >= 5 ? 'radiant' : 'cheery';
  life.nextPoop = t + between(rnd, 1, 3) * HOUR;
  life.nextMisbehave = t + between(rnd, 4, 9) * HOUR;
  pet.life = life;
  if (on(22)) ready(life, t, rnd);
  syncLevel(pet, t);
  return pet;
}

function stageOf(life, t) {
  const age = t - life.born;
  return STAGES.find(s => age < s.until);
}
function syncLevel(pet, t) {
  const L = pet.life, st = stageOf(L, t).key;
  pet.level = st === 'egg' || st === 'baby' ? 1 : st === 'child' ? 2 : st === 'teen' ? 3 : FORMS[L.form || 'cheery'].level;
}

function mistake(L, flag) {
  if (L.flags[flag]) return;
  L.flags[flag] = true;
  L.mistakes++;
}

// Advance the simulation to time t.
function tick(pet, t = Date.now(), rnd = Math.random) {
  ensure(pet, t, rnd);
  const L = pet.life;
  if (L.dead) { L.last = t; return pet; }
  if (L.daycare) { L.last = t; return pet; } // looked after; time is settled on pick-up
  if (t - L.last > MAX_CATCHUP) L.last = t - MAX_CATCHUP;
  while (L.last + STEP <= t) {
    L.last += STEP;
    (on(22) ? step22 : step)(L, L.last, STEP / HOUR, rnd);
    if (L.dead) break;
  }
  syncLevel(pet, t);
  return pet;
}

function step(L, t, dt, rnd) {
  const stage = stageOf(L, t).key;
  if (stage === 'egg') return;
  const night = isNight(t);

  // sleep: at night on its own; naps in the day when worn out
  if (!L.asleep && (night || L.energy < 8)) { L.asleep = true; L.sleptAt = t; }
  if (L.asleep && !night && L.energy >= 95) { L.asleep = false; L.lights = true; L.flags.lights = false; }
  if (L.asleep && L.lights && t - (L.sleptAt || t) > 2 * HOUR) mistake(L, 'lights');

  // needs
  L.food = clamp(L.food - (L.asleep ? 1.5 : 6) * dt);
  L.fun = clamp(L.fun - ((L.asleep ? 1 : 4) + L.poops * 1.5 + (L.food < 15 ? 4 : 0) + (L.asleep && L.lights ? 2 : 0)) * dt);
  L.energy = clamp(L.energy + (L.asleep ? (L.lights ? 8 : 16) : -5) * dt);

  // poop (only while awake)
  if (!L.asleep && t >= L.nextPoop) {
    L.poops = Math.min(MAX_POOPS, L.poops + 1);
    L.nextPoop = t + between(rnd, 2.5, 4.5) * HOUR;
  }

  // getting sick
  if (!L.sick) {
    const p = (L.poops ? 0.004 * L.poops : 0) + (L.food <= 0 ? 0.01 : 0) + (L.weight > HEAVY ? 0.003 : 0);
    if (rnd() < p) L.sick = 2; // doses of medicine needed
  }

  // health
  let dh = 0;
  if (L.sick) dh -= 0.8;
  if (L.food <= 0) dh -= 0.8;
  if (L.fun <= 0) dh -= 0.5;
  if (!L.sick && L.food > 30 && !L.poops) dh += 2;
  L.health = clamp(L.health + dh * dt);

  // misbehaving (children and teens test you)
  if ((stage === 'child' || stage === 'teen') && !L.asleep && !L.misbehave && t >= L.nextMisbehave) {
    L.misbehave = t;
    L.nextMisbehave = t + between(rnd, 5, 9) * HOUR;
  }
  if (L.misbehave && t - L.misbehave > 3 * HOUR) { L.misbehave = 0; L.mistakes++; }
  if (stage === 'baby' || stage === 'adult') L.misbehave = 0;

  // care mistakes: a need left empty for an hour counts once per episode
  for (const k of ['food', 'fun']) {
    if (L[k] <= 0) { L.flags[k + 'At'] = L.flags[k + 'At'] || t; if (t - L.flags[k + 'At'] >= HOUR) mistake(L, k); }
    else { L.flags[k + 'At'] = 0; L.flags[k] = false; }
  }

  // growing up
  if (stage === 'adult' && !L.form) L.form = Object.keys(FORMS).find(f => L.mistakes <= FORMS[f].max);

  if (L.health <= 0) {
    L.dead = { at: t, cause: L.sick ? 'illness' : L.food <= 0 ? 'hunger' : 'neglect' };
    L.asleep = false;
  }
}

// ---------- actions ----------
// Returns { ok: true, msg, ...extra } or { error }. `award(n)` and `spend(n)` move Bubbles.
function act(pet, action, arg, { t = Date.now(), rnd = Math.random, award = () => {}, spend = () => 0 } = {}) {
  tick(pet, t, rnd);
  if (on(22)) return act22(pet, action, arg, { t, rnd, award });
  const L = pet.life, name = pet.name || 'Your pet';
  const stage = stageOf(L, t).key;
  const err = error => ({ error });

  if (action === 'hatch') {
    if (!L.dead) return err(`${name} is still with you!`);
    const ageDays = Math.max(0, Math.round((L.dead.at - L.born) / (24 * HOUR) * 10) / 10);
    const memorial = [{ name, gen: L.gen, ageDays, cause: L.dead.cause, form: L.form, at: L.dead.at }, ...(L.memorial || [])].slice(0, 12);
    pet.life = newLife(t, L.gen + 1, rnd);
    pet.life.memorial = memorial;
    syncLevel(pet, t);
    return { ok: true, msg: 'A new egg! It will hatch in a few minutes.' };
  }
  if (L.dead) return err(`${name} has floated off to the stars. Hatch a new egg to start again.`);

  if (action === 'daycare') {
    if (!L.daycare) {
      if (stage === 'egg') return err('Wait for the egg to hatch first.');
      L.daycare = t; L.game = null;
      return { ok: true, msg: `${name} is at Daycare. Needs are paused; it costs ${DAYCARE_FEE} Bubbles a day, paid at pick-up.` };
    }
    const span = t - L.daycare, days = Math.max(1, Math.ceil(span / (24 * HOUR)));
    const paid = spend(DAYCARE_FEE * days);
    L.born += span; L.nextPoop += span; L.nextMisbehave += span; L.last = t;
    if (L.misbehave) L.misbehave += span;
    if (L.sleptAt) L.sleptAt += span;
    L.daycare = 0;
    return { ok: true, msg: `Welcome back, ${name}! Daycare cost ${paid} Bubbles.` };
  }
  if (L.daycare) return err(`${name} is at Daycare. Pick it up first.`);
  if (stage === 'egg') return err('The egg is still warming up. It will hatch soon!');

  const awake = () => L.asleep ? err(`Shh… ${name} is asleep.`) : null;

  switch (action) {
    case 'meal': {
      if (awake()) return awake();
      if (L.food >= 95) return err(`${name} is too full to eat.`);
      if (L.misbehave && rnd() < 0.6 * (1 - L.disc / 100)) return err(`${name} refuses to eat and turns away! (Maybe it needs a scolding.)`);
      L.food = clamp(L.food + 30); L.weight += 1; L.fun = clamp(L.fun + 2);
      return { ok: true, msg: `${name} ate a meal. Yum!`, anim: 'eat' };
    }
    case 'snack': {
      if (awake()) return awake();
      const d = dayKey(t);
      if (L.snacks.day !== d) L.snacks = { day: d, n: 0 };
      L.snacks.n++;
      L.fun = clamp(L.fun + 15); L.food = clamp(L.food + 6); L.weight += 2;
      if (L.snacks.n > SNACKS_BEFORE_TUMMYACHE && !L.sick && rnd() < 0.35) { L.sick = 1; return { ok: true, msg: `Too many sweets! ${name} has a tummy ache.`, anim: 'sick' }; }
      return { ok: true, msg: `${name} loved the snack!`, anim: 'eat' };
    }
    case 'play': { // one round of "Which way will it look?"; arg = 'l' | 'r'
      if (awake()) return awake();
      if (L.sick) return err(`${name} is too sick to play.`);
      if (!L.game && L.energy < 10) return err(`${name} is too tired to play.`);
      if (arg !== 'l' && arg !== 'r') return err('Pick left or right.');
      if (!L.game) L.game = { round: 0, wins: 0 };
      const look = rnd() < 0.5 ? 'l' : 'r', win = look === arg;
      L.game.round++; if (win) L.game.wins++;
      const res = { ok: true, look, win, round: L.game.round, wins: L.game.wins, rounds: PLAY_ROUNDS };
      if (L.game.round >= PLAY_ROUNDS) {
        const won = L.game.wins >= 3;
        L.game = null;
        L.energy = clamp(L.energy - 8);
        if (won) {
          L.fun = clamp(L.fun + 25); L.weight = Math.max(5, L.weight - 1);
          const d = dayKey(t);
          if (L.plays.day !== d) L.plays = { day: d, n: 0 };
          let bonus = 0;
          if (L.plays.n < PLAY_REWARDS_PER_DAY) { L.plays.n++; bonus = PLAY_REWARD; award(bonus); }
          res.done = true; res.msg = `You won ${res.wins}/${PLAY_ROUNDS}! ${name} is thrilled.` + (bonus ? ` +${bonus} Bubbles 🫧` : '');
        } else {
          L.fun = clamp(L.fun + 5);
          res.done = true; res.msg = `${res.wins}/${PLAY_ROUNDS}. ${name} still had fun.`;
        }
      }
      return res;
    }
    case 'clean': {
      if (!L.poops) return err('Nothing to clean up. Spotless!');
      L.poops = 0; L.fun = clamp(L.fun + 3);
      return { ok: true, msg: 'All clean! ✨', anim: 'clean' };
    }
    case 'medicine': {
      if (!L.sick) { L.fun = clamp(L.fun - 5); return err(`${name} isn't sick and spits the medicine out. Yuck!`); }
      L.sick--;
      return { ok: true, msg: L.sick ? `${name} took the medicine. One more dose should do it.` : `${name} feels better!`, anim: L.sick ? 'sick' : 'happy' };
    }
    case 'lights': {
      L.lights = !L.lights;
      if (!L.lights && !L.asleep) {
        if (L.energy < 70) { L.asleep = true; L.sleptAt = t; return { ok: true, msg: `Lights off. ${name} curls up for a nap.` }; }
        return { ok: true, msg: `Lights off… but ${name} isn't sleepy.` };
      }
      if (L.lights && L.asleep) return { ok: true, msg: `Lights on. ${name} is still sleeping.` };
      if (!L.lights) L.flags.lights = false;
      return { ok: true, msg: L.lights ? 'Lights on.' : 'Lights off. Sleep tight!' };
    }
    case 'wake': {
      if (!L.asleep) return err(`${name} is already awake.`);
      if (isNight(t)) return err(`It's night-time. Let ${name} sleep!`);
      L.asleep = false; L.lights = true; L.fun = clamp(L.fun - 5);
      return { ok: true, msg: `${name} wakes up, a bit grumpy.` };
    }
    case 'scold': {
      if (awake()) return awake();
      if (L.misbehave) { L.misbehave = 0; L.disc = clamp(L.disc + 25); return { ok: true, msg: `${name} knows that wasn't OK. Discipline up!`, anim: 'scold' }; }
      L.fun = clamp(L.fun - 15);
      return { ok: true, msg: `${name} didn't do anything wrong and is upset.`, anim: 'sad' };
    }
    case 'pat': {
      if (L.asleep) return err(`Shh… ${name} is asleep.`);
      if (t - L.pats < 30000) return { ok: true, msg: '', anim: 'happy' };
      L.pats = t; L.fun = clamp(L.fun + 3);
      return { ok: true, msg: '', anim: 'happy' };
    }
  }
  return err('Unknown action.');
}

// ---------- what the page sees ----------
function mood(L) {
  if (L.dead) return 'gone';
  if (L.asleep) return 'sleep';
  if (L.sick) return 'sick';
  if (L.misbehave) return 'naughty';
  const low = Math.min(L.food, L.fun);
  return low < 20 ? 'sad' : low < 50 ? 'ok' : 'happy';
}
function alerts(L) {
  if (L.dead || L.daycare) return [];
  const a = [];
  if (L.sick) a.push('sick');
  if (L.food < 25) a.push('hungry');
  if (L.fun < 25) a.push('bored');
  if (L.poops) a.push('poop');
  if (L.misbehave) a.push('naughty');
  if (L.asleep && L.lights) a.push('lights');
  if (L.energy < 15 && !L.asleep) a.push('tired');
  return a;
}
function view(pet, t = Date.now()) {
  const L = pet.life, st = stageOf(L, t);
  const r = n => Math.round(n);
  const v = {
    gen: L.gen, stage: st.key, stageName: st.key === 'adult' && L.form ? `${FORMS[L.form].name} Adult` : st.name,
    ageMs: (L.dead ? L.dead.at : L.daycare || t) - L.born, hatchIn: st.key === 'egg' ? Math.max(0, L.born + STAGES[0].until - t) : 0,
    food: r(L.food), fun: r(L.fun), energy: r(L.energy), health: r(L.health),
    weight: L.weight, disc: L.disc, mistakes: L.mistakes, poops: L.poops, sick: L.sick,
    asleep: L.asleep, lights: L.lights, misbehave: !!L.misbehave, daycare: L.daycare,
    dead: L.dead, mood: mood(L), alerts: alerts(L), memorial: L.memorial || [],
    game: L.game, daycareFee: DAYCARE_FEE, playRounds: PLAY_ROUNDS,
  };
  return on(22) ? view22(v, pet) : v;
}
// What other members see in Get Info.
function publicView(pet, t = Date.now()) {
  const v = view(pet, t);
  return { gen: v.gen, stage: v.stage, stageName: v.stageName, ageMs: v.ageMs, mood: v.mood, asleep: v.asleep, sick: !!v.sick, daycare: !!v.daycare, dead: !!v.dead, poops: v.poops, lights: v.lights, pers: v.pers ? v.pers.name : undefined };
}

// =====================================================================
//  Stage 22a: pets can't die, don't nag, and have a personality.
//  The old rules above still run when CFG.stage is under 22, and every old field stays in the save, so going back works.
// =====================================================================
const DAY = 24 * HOUR;
const PERS = {
  shy:     { name: 'Shy', text: 'Quiet at first, but notices everything.' },
  chaotic: { name: 'Chaotic', text: 'Full of ideas. Most of them bad.' },
  greedy:  { name: 'Greedy', text: 'Thinks about snacks. Then about more snacks.' },
  brave:   { name: 'Brave', text: 'Afraid of nothing, and tells everyone.' },
};
const FOODS = {
  riceball: { icon: '🍙', name: 'Rice ball', kind: 'meal' }, noodles: { icon: '🍜', name: 'Noodles', kind: 'meal' },
  soup:     { icon: '🍲', name: 'Soup', kind: 'meal' },      pancakes: { icon: '🥞', name: 'Pancakes', kind: 'meal' },
  berries:  { icon: '🍓', name: 'Berries', kind: 'snack' },  cookie:  { icon: '🍪', name: 'Cookie', kind: 'snack' },
  icecream: { icon: '🍦', name: 'Ice cream', kind: 'snack' }, popcorn: { icon: '🍿', name: 'Popcorn', kind: 'snack' },
};
const TOYS = { ball: { icon: '⚽', name: 'Ball' }, plush: { icon: '🧸', name: 'Teddy' }, kite: { icon: '🪁', name: 'Kite' }, yoyo: { icon: '🪀', name: 'Yo-yo' } };
const CATALOG = { foods: FOODS, toys: TOYS };
const LINES = {
  shy: ['Oh! You can see me?', 'I like it here. It’s cozy.', 'I counted the bubbles. All of them.', 'Can I sit next to you?', 'I wrote a poem. It’s private.', 'Loud rooms are okay if you’re in them.', 'I waved at someone today!', 'Shh, I’m being a cloud.', 'I practiced saying hi. Hi.', 'I found a quiet corner. Want half?', 'Nobody look, I’m stretching.', 'I think that message was a nice one.', 'I hid. Did you notice?', 'My favorite sound is typing.', 'I’m not blushing. It’s the lighting.'],
  chaotic: ['What does this button do?', 'I have replaced the floor with bubbles.', 'I licked the send button.', 'Plan A failed. Plan B is also plan A.', 'I’m faster than the internet!', 'I taught the cursor to bite.', 'Someone say something weird. I’ll start: spoon.', 'I’ve been awake for nine minutes. Best day ever.', 'Technically, nobody said I couldn’t.', 'I put a snack somewhere. Good luck.', 'Spinning! Still spinning!', 'I renamed the moon. It’s Greg.', 'If you hear a crash, that was art.', 'I’m two pets in a trench coat.', 'Zoom! Sorry. ZOOM!'],
  greedy: ['Is that a snack? Is THAT a snack?', 'I could eat. I could always eat.', 'Dinner is just lunch with better lighting.', 'I smell cookies. In this chat. Somewhere.', 'I’m saving room. For all of it.', 'One for you, nine for me.', 'My tummy says hello.', 'I dreamed about soup again.', 'You gonna finish that message?', 'I’d share, but I already ate it.', 'Breakfast was hours ago. Or minutes.', 'I know what’s in your pockets. Crumbs.', 'A snack a day? Who made that rule?', 'I’m not round, I’m well prepared.', 'If friendship were a food, I’d have seconds.'],
  brave: ['I’ll go first!', 'I fought a dust bunny. We’re friends now.', 'No monster under this chat. I checked.', 'Stand behind me!', 'I jumped off the sofa. Twice.', 'Fear? Is that a kind of cheese?', 'I’ll guard the message box tonight.', 'Adventure is out there. So is lunch.', 'I stared at the vacuum. It blinked.', 'One day they’ll make a statue of me.', 'I’m small, but so is a spark.', 'Who needs rescuing?', 'I barked at thunder. It left.', 'Dark rooms are just shy rooms.', 'I’d climb a mountain for you. A small one.'],
};
const GREET = { shy: ['{who}… you came!', 'Oh, it’s {who}. Yay.'], chaotic: ['{who}! {who}! {who}!', 'It’s {who}! Everybody panic!'], greedy: ['{who}! Did you bring snacks?', 'Yum, {who} is here!'], brave: ['{who}, my favorite sidekick!', 'All safe now, {who}. I’m here.'] };
const FINDS = ['a very round pebble', 'a leaf shaped like a fish', 'one sock, not yours', 'a button that fits nothing', 'a bubble that won’t pop', 'a feather, freshly borrowed', 'a map of the sofa', 'a shiny bottle cap'];
const NOTE = { sick: 'feels a bit under the weather and would like a hug', hungry: 'is dreaming about lunch with you', bored: 'saved you a spot to play', show: 'found something to show you' };

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const oneOf = (rnd, a) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];

// Adds what stage 22 needs to any life (new egg, or a pet from before), and tidies away states that no longer exist.
function ready(L, t, rnd) {
  if (!L.pers) {
    const pool = Object.keys(FOODS), take = () => pool.splice(Math.min(pool.length - 1, Math.floor(rnd() * pool.length)), 1)[0];
    L.pers = oneOf(rnd, Object.keys(PERS));
    L.tastes = { fav: [take(), take()], hate: take(), toy: oneOf(rnd, Object.keys(TOYS)) };
    L.known = { foods: {}, toy: '', toys: [] };
    L.surprise = true;                                  // told once, on the pet's card
    L.bond = 0; L.bondDay = '';                         // days you spent time together: only goes up
    L.keepForm = !!L.form;                              // today's adults keep their look
    L.patBy = []; L.snackBy = { day: '', who: [] }; L.visits = [];
    L.notice = null; L.show = false; L.upUntil = 0; L.lowAt = 0; L.poopAt = L.poops ? t : 0; L.sickAt = L.sick ? t : 0;
  }
  if (L.daycare) { shift(L, t - L.daycare); L.last = t; L.daycare = 0; }   // Daycare is gone: everyone comes home, no bill
  L.misbehave = 0;
  if (L.sick > 1) L.sick = 1;
  if (L.sick && !L.sickAt) L.sickAt = t;
  if (L.poops > CFG.mess.max) L.poops = CFG.mess.max;
  if (L.poops && !L.poopAt) L.poopAt = t;
}
function shift(L, ms) { for (const k of ['born', 'nextPoop', 'nextMisbehave', 'sleptAt', 'sickAt', 'poopAt', 'lowAt']) if (L[k]) L[k] += ms; }
const formFor = bond => (bond >= CFG.formDays.radiant ? 'radiant' : bond >= CFG.formDays.cheery ? 'cheery' : 'scruffy');
function growUp(L, t) { // the adult form only ever gets better, so a slow start costs nothing
  if (stageOf(L, t).key === 'adult' && !L.keepForm) L.form = formFor(L.bond);
}

function step22(L, t, dt, rnd) {
  if (stageOf(L, t).key === 'egg') return;
  const N = CFG.need, up = L.upUntil > t, longLow = L.lowAt && t - L.lowAt > CFG.sleepyAfterH * HOUR;
  const wantsSleep = !up && (isNight(t) || L.energy <= 12 || longLow);
  if (!L.asleep && wantsSleep) { L.asleep = true; L.sleptAt = t; }
  else if (L.asleep && (up || (!isNight(t) && !longLow && L.energy >= 60))) L.asleep = false;
  L.lights = !L.asleep;

  L.food = clamp(L.food - (L.asleep ? N.foodAsleep : N.food) * dt, CFG.floor);
  L.fun = clamp(L.fun - (L.asleep ? N.funAsleep : N.fun) * dt, CFG.floor);
  L.energy = clamp(L.energy + (L.asleep ? N.rest : -N.tire) * dt, CFG.floor);
  L.health = 100;
  if (Math.min(L.food, L.fun) < 20) L.lowAt = L.lowAt || t; else L.lowAt = 0;

  if (L.poops && t - L.poopAt >= CFG.mess.tidyH * HOUR) { L.poops = 0; L.poopAt = 0; }
  if (!L.asleep && t >= L.nextPoop) {
    L.poops = Math.min(CFG.mess.max, L.poops + 1); L.poopAt = t;
    L.nextPoop = t + between(rnd, ...CFG.mess.everyH) * HOUR;
  }
  if (L.sick && t - L.sickAt >= CFG.sick.clearsH * HOUR) { L.sick = 0; L.sickAt = 0; }
  else if (!L.sick && rnd() < dt / (CFG.sick.everyDays * 24)) { L.sick = 1; L.sickAt = t; }
  growUp(L, t);
}

// One visit is enough to cheer up a pet that has waited a long time.
function perk(L) {
  const low = Math.min(L.food, L.fun) < 25;
  if (low) { L.food = Math.max(L.food, CFG.perkTo); L.fun = Math.max(L.fun, CFG.perkTo); L.energy = Math.max(L.energy, CFG.perkTo); }
  L.lowAt = 0;
  return low;
}
function up(pet, t = Date.now(), ms = CFG.upMin * 60000) { // its person is here: awake, also in the evening
  const L = pet.life;
  if (!on(22) || !L || L.dead) return;
  L.upUntil = Math.max(L.upUntil || 0, t + ms); L.asleep = false; L.lights = true;
}
function taste(L, food) { // what it thinks of a food; trying is how you find out
  const r = L.tastes.fav.includes(food) ? 'fav' : L.tastes.hate === food ? 'hate' : 'ok';
  const news = !own(L.known.foods, food); L.known.foods[food] = r;
  return { r, news };
}
function feed(L, food, name) {
  const F = FOODS[food], { r, news } = taste(L, food), full = F.kind === 'meal' ? 30 : 8, fun = F.kind === 'meal' ? 4 : 14;
  L.food = clamp(L.food + (r === 'hate' ? full / 3 : full)); L.fun = clamp(L.fun + (r === 'fav' ? fun + 15 : r === 'hate' ? 0 : fun));
  const what = F.name.toLowerCase();
  return { taste: r, food, anim: r === 'hate' ? 'x' : 'eat', msg: r === 'fav' ? `${name} LOVES ${what}!${news ? ' A favorite, noted on the card.' : ''}` : r === 'hate' ? `${name} pulls a face. No more ${what}, please!${news ? ' Noted on the card.' : ''}` : `${name} ate the ${what}. Yum!` };
}
const snacksLeft = (L, t) => Math.max(0, CFG.snacksPerDay - (L.snacks.day === dayKey(t) ? L.snacks.n : 0));

// ---------- the Star Garden: a pet resting there keeps its whole life ----------
function rest(pet, t) {
  const L = pet.life, at = L.dead ? L.dead.at : t, { memorial, ...life } = L;
  return { at, name: pet.name || 'Your pet', gen: L.gen, ageDays: Math.max(0, Math.round((at - L.born) / DAY * 10) / 10), form: L.form, species: pet.species, color: pet.color, hat: pet.hat, life: { ...life, game: null } };
}
function wakeUp(L, at, t) { // time doesn't count while it was away
  shift(L, t - at);
  Object.assign(L, { last: t, dead: null, asleep: false, lights: true, sick: 0, sickAt: 0, poops: 0, poopAt: 0, lowAt: 0, game: null, notice: null, show: false, upUntil: t + CFG.upMin * 60000 });
  for (const k of ['food', 'fun', 'energy']) L[k] = Math.max(L[k], 80);
  L.health = 100;
}
function comeBack(pet, arg, t, rnd) {
  const L = pet.life;
  if (arg === 'me') {
    if (!L.dead) return { error: `${pet.name} is already here!` };
    wakeUp(L, L.dead.at, t);
  } else {
    const list = L.memorial || [], e = list.find(x => x.at === Number(arg));
    if (!e) return { error: 'That pet isn’t in the Star Garden.' };
    const life = e.life || { ...newLife(t, e.gen || 1, rnd), born: e.at - (e.ageDays || 0) * DAY, form: e.form || '' };
    const others = [rest(pet, t), ...list.filter(x => x !== e)];
    for (const o of others.slice(1)) if (o.at === others[0].at) others[0].at++; // `at` is how the page names them
    pet.life = { ...life, memorial: others };
    pet.name = e.name;
    for (const k of ['species', 'color', 'hat']) if (e[k] !== undefined) pet[k] = e[k];
    ready(pet.life, t, rnd);
    wakeUp(pet.life, e.at, t);
  }
  growUp(pet.life, t); syncLevel(pet, t);
  return { ok: true, msg: `${pet.name} is back from the Star Garden!`, anim: 'happy' };
}

// What the owner does. Same answers as act().
function act22(pet, action, arg, { t, rnd, award }) {
  const L = pet.life, name = pet.name || 'Your pet', err = error => ({ error });
  if (action === 'return') return comeBack(pet, arg, t, rnd);
  if (action === 'hatch') {
    if (!L.dead) return err(`${name} is still with you!`);
    const memorial = [rest(pet, t), ...(L.memorial || [])];
    pet.life = newLife(t, L.gen + 1, rnd); pet.life.memorial = memorial;
    ready(pet.life, t, rnd); syncLevel(pet, t);
    return { ok: true, msg: 'A new egg! It will hatch in a few minutes.' };
  }
  if (L.dead) return err(`${name} is in the Star Garden. Bring it back, or hatch a new egg.`);
  if (stageOf(L, t).key === 'egg') return err('The egg is still warming up. It will hatch soon!');
  const r = care22(L, name, action, arg, { t, rnd, award });
  if (r.ok) {
    if (r.perked === undefined && perk(L) && !r.round) r.msg = `${name} is so happy to see you! ${r.msg}`.trim();
    if (L.bondDay !== dayKey(t)) { L.bondDay = dayKey(t); L.bond++; }
    growUp(L, t);
    up(pet, t);
    syncLevel(pet, t);
  }
  return r;
}
function care22(L, name, action, arg, { t, rnd, award }) {
  const err = error => ({ error });
  // perk first, so a meal after a long wait ends full and not half full
  const greet = r => { const was = perk(L); const x = r(); if (x.ok) { x.perked = was; if (was) x.msg = `${name} is so happy to see you! ${x.msg}`.trim(); } return x; };
  switch (action) {
    case 'meal': case 'snack': {
      const food = arg || (action === 'meal' ? 'riceball' : 'cookie');
      if (!own(FOODS, food) || FOODS[food].kind !== action) return err('That isn’t on the menu.');
      if (action === 'meal' && L.food >= 95) return err(`${name} is too full for a meal right now.`);
      if (action === 'snack') {
        if (!snacksLeft(L, t)) return err(`${name} has had enough sweets for today. More tomorrow!`);
        if (L.snacks.day !== dayKey(t)) L.snacks = { day: dayKey(t), n: 0 };
        L.snacks.n++;
      }
      return greet(() => ({ ok: true, ...feed(L, food, name) }));
    }
    case 'toy': {
      if (!own(TOYS, arg)) return err('That toy isn’t in the box.');
      return greet(() => {
        const love = L.tastes.toy === arg, news = love && !L.known.toy, toy = TOYS[arg].name.toLowerCase();
        if (love) L.known.toy = arg;
        if (!L.known.toys.includes(arg)) L.known.toys.push(arg);
        L.fun = clamp(L.fun + (love ? 25 : 12)); L.energy = clamp(L.energy - 3, CFG.floor);
        return { ok: true, anim: 'happy', toy: arg, msg: love ? `${name} won’t let go of the ${toy}!${news ? ' Its favorite toy, noted on the card.' : ''}` : `${name} plays with the ${toy}.` };
      });
    }
    case 'play': { // one round of "Which way will it look?"; arg = 'l' | 'r'
      if (L.sick) return err(`${name} needs some rest first.`);
      if (arg !== 'l' && arg !== 'r') return err('Pick left or right.');
      if (!L.game) L.game = { round: 0, wins: 0 };
      const look = rnd() < 0.5 ? 'l' : 'r', win = look === arg;
      L.game.round++; if (win) L.game.wins++;
      const res = { ok: true, look, win, round: L.game.round, wins: L.game.wins, rounds: PLAY_ROUNDS };
      if (L.game.round >= PLAY_ROUNDS) {
        const won = L.game.wins >= 3; let bonus = 0;
        L.game = null; L.energy = clamp(L.energy - 8, CFG.floor); L.fun = clamp(L.fun + (won ? 25 : 12));
        if (won) {
          if (L.plays.day !== dayKey(t)) L.plays = { day: dayKey(t), n: 0 };
          if (L.plays.n < PLAY_REWARDS_PER_DAY) { L.plays.n++; bonus = PLAY_REWARD; award(bonus); }
        }
        res.done = true; res.msg = won ? `You won ${res.wins}/${PLAY_ROUNDS}! ${name} is thrilled.${bonus ? ` +${bonus} Bubbles 🫧` : ''}` : `${res.wins}/${PLAY_ROUNDS}. ${name} had fun anyway.`;
      }
      return res;
    }
    case 'clean':
      if (!L.poops) return err('Nothing to clean up. Spotless!');
      L.poops = 0; L.poopAt = 0; L.fun = clamp(L.fun + 8);
      return { ok: true, msg: 'All clean! ✨', anim: 'clean' };
    case 'medicine':
      if (!L.sick) return err(`${name} is perfectly healthy.`);
      L.sick = 0; L.sickAt = 0;
      return { ok: true, msg: `${name} feels better already!`, anim: 'happy' };
    case 'wake':
      if (!L.asleep) return err(`${name} is already awake.`);
      return { ok: true, msg: `${name} blinks, yawns and waves at you.` };
    case 'pat':
      if (t - L.pats < 30000) return { ok: true, msg: '', anim: 'happy' };
      L.pats = t; L.fun = clamp(L.fun + 3);
      return { ok: true, msg: '', anim: 'happy' };
    case 'look': { // what it wanted to show you: a hint about its tastes, or a treasure once you know them all
      if (!L.show) return err(`${name} has nothing new to show right now.`);
      L.show = false; L.fun = clamp(L.fun + 8);
      const left = Object.keys(FOODS).filter(f => !own(L.known.foods, f));
      if (!left.length) return { ok: true, msg: `${name} proudly shows you ${oneOf(rnd, FINDS)}.`, anim: 'happy' };
      const f = oneOf(rnd, left), r = taste(L, f).r, what = FOODS[f].name.toLowerCase();
      return { ok: true, anim: 'happy', msg: `${name} found a picture of ${what}${r === 'fav' ? ' and hugs it. A favorite!' : r === 'hate' ? ' and crossed it out. It hates that!' : ' and shrugs. It’s okay.'}` };
    }
    case 'surprise':
      L.surprise = false;
      return { ok: true, msg: '', anim: 'happy' };
  }
  return err(['scold', 'lights', 'daycare'].includes(action) ? 'Pets don’t need that any more.' : 'Unknown action.');
}

// What a friend does to the pet in the chat. who = { key, name }; the caller checks blocking.
function friendAct(pet, kind, who, { t = Date.now(), rnd = Math.random } = {}) {
  tick(pet, t, rnd);
  const L = pet.life, name = pet.name || 'The pet', err = error => ({ error });
  if (!on(22)) return err('Pets aren’t in the chat yet.');
  if (L.dead) return err('That pet isn’t here.');
  if (stageOf(L, t).key === 'egg') return err('It’s still an egg. Give it a few minutes!');
  const note = v => { // the last visitors, shown to the owner
    if (v.did === 'pat') L.visits = L.visits.filter(x => !(x.did === 'pat' && x.who === v.who));
    L.visits = [v, ...L.visits].slice(0, CFG.visitsKept);
  };
  if (kind === 'pat') {
    let p = L.patBy.find(x => x.k === who.key);
    if (p && t - p.at < CFG.patEverySec * 1000) return { ok: true, did: 'pat', again: true };
    if (!p) {
      if (L.patBy.length >= CFG.patKept) L.patBy.splice(L.patBy.reduce((lo, x, i, a) => (x.n < a[lo].n ? i : lo), 0), 1);
      L.patBy.push(p = { k: who.key, n: 0, at: 0 });
    }
    p.n++; p.at = t;
    perk(L); L.fun = clamp(L.fun + 3);
    note({ who: who.name, did: 'pat', at: t });
    return { ok: true, did: 'pat' };
  }
  if (kind === 'snack') {
    if (L.snackBy.day !== dayKey(t)) L.snackBy = { day: dayKey(t), who: [] };
    if (L.snackBy.who.includes(who.key)) return err(`You already gave ${name} a snack today. Tomorrow again!`);
    L.snackBy.who.push(who.key);
    perk(L);
    const food = oneOf(rnd, Object.keys(FOODS).filter(f => FOODS[f].kind === 'snack')), r = feed(L, food, name);
    note({ who: who.name, did: 'snack', food, taste: r.taste, at: t });
    return { ok: true, did: 'snack', food, taste: r.taste, msg: r.msg };
  }
  return err('Unknown action.');
}
// Who it greets: the person here who patted it most. keys = who is in the room.
function favoriteOf(pet, keys) {
  const L = pet.life;
  return (L.patBy || []).filter(p => keys.includes(p.k)).sort((a, b) => b.n - a.n || a.at - b.at).map(p => p.k)[0] || null;
}
const canTalk = (pet, t = Date.now()) => on(22) && !!pet.life.pers && !pet.life.dead && !pet.life.asleep && !pet.life.sick && stageOf(pet.life, t).key !== 'egg';
const sayLine = (pet, rnd = Math.random) => oneOf(rnd, LINES[pet.life.pers]);
const greetLine = (pet, who, rnd = Math.random) => oneOf(rnd, GREET[pet.life.pers]).replace(/\{who\}/g, () => who);

// At most one friendly note a day. Returns it when there is a new one, else null.
function notice(pet, t = Date.now()) {
  const L = pet.life;
  if (!canTalkOrSick(L, t) || (L.notice && (L.notice.day === dayKey(t) || t - L.notice.at < CFG.noticeGapH * HOUR))) return null;
  const kind = L.sick ? 'sick' : L.food < 30 ? 'hungry' : L.fun < 30 ? 'bored' : 'show';
  if (kind === 'show') L.show = true;
  L.notice = { kind, at: t, day: dayKey(t) };
  return L.notice;
}
const canTalkOrSick = (L, t) => on(22) && !!L.pers && !L.dead && !L.asleep && stageOf(L, t).key !== 'egg';
function open22(L) { // is the last note still something to do?
  const k = L.notice && L.notice.kind;
  return L.show || (k === 'sick' && L.sick) || (k === 'hungry' && L.food < 40) || (k === 'bored' && L.fun < 40);
}
function view22(v, pet) {
  const L = pet.life, egg = v.stage === 'egg';
  return {
    ...v, v: 22, daycare: 0, misbehave: false,
    memorial: (L.memorial || []).map(({ at, name, gen, ageDays, form }) => ({ at, name, gen, ageDays, form })),
    alerts: !egg && !L.dead && (L.surprise || open22(L)) ? ['note'] : [],
    notice: L.notice ? { at: L.notice.at, text: NOTE[L.notice.kind] } : null,
    show: !egg && !!L.show, surprise: !egg && !!L.surprise, pers: egg ? null : { key: L.pers, ...PERS[L.pers] },
    known: L.known, bond: L.bond, visits: L.visits, waited: !!L.lowAt, snacksLeft: snacksLeft(L, L.last),
  };
}
// What the room sees in the strip above the message box.
function chatView(pet, t = Date.now()) {
  const L = pet.life;
  if (!on(22) || L.dead) return null;
  const st = stageOf(L, t).key;
  return { name: pet.name, species: pet.species, color: pet.color, hat: pet.hat, level: pet.level, mood: st === 'egg' ? 'egg' : mood(L), pers: st === 'egg' ? '' : PERS[L.pers].name };
}

module.exports = { ensure, tick, act, view, publicView, newLife, STAGES, FORMS, isNight, HOUR, CFG, on, CATALOG, LINES, up, friendAct, favoriteOf, canTalk, sayLine, greetLine, notice, chatView };
