// civ.js: "Star Colonies", the galaxy survival game inside AeroChat.
// Everything here runs on the server: the page only shows results and asks for actions.
// Timers use the server clock and are worked out lazily ("settled") whenever a colony or
// player is read or changed, so nothing depends on anyone being online or on browser timers.
// All tuning numbers are in CFG and the catalogs below.
'use strict';
const fs = require('fs');
const path = require('path');

// ===================== tuning =====================
const CFG = {
  speed: 1,                 // 2 = every timer runs twice as fast (handy for testing)
  startRes: { food: 120, energy: 60, metal: 160, minerals: 110, crystal: 10, money: 100 },
  basePop: 4,               // the landing pod's room before any domes
  startPop: 4,
  popGrowthPerHour: 3,      // at habitability 50; scales with habitability
  maxLevel: 5,
  costGrowth: 1.7,          // each building level costs this much more
  timeGrowth: 1.8,          // and takes this much longer
  builders: 1,              // constructions at once per colony
  bufferBase: 200,          // how much a colony holds before you collect
  bufferPerStorage: 300,    // per Resource Storage level
  rareBufferFactor: 0.2,    // rare resources hold this fraction of that
  powerPerGenerator: 6,     // power per generator level
  energyPerGenerator: 10,   // Energy per hour per generator level
  demolishRefund: 0.25,
  // money
  taxPerColonist: 0.5,      // Money per colonist per hour (times the tier bonus)
  marketPerLevel: 6,        // Trade Market Money per hour per level, +5% per colonist
  rushPerMin: 2,            // Money to finish a construction right now, per minute left
  rushMin: 5,               // the cheapest rush
  repairMoneyPerHp: 0.5,    // Money per health point for an instant repair paid in Money
  // visits (stage C): walking your president around a friend's colony. Flavour + a tiny reward, never harms anyone.
  visit: { greetShare: 0.1, hostMoney: 5 }, // greet = shake hands with the owner's president: 10% of that president's hourly Money income (new money, not taken from them), once per president per day
  // tourist ships (stage D): a Tourist Liner takes some colonists on holiday to a friend's colony. Fares for the sender, spending for the host.
  tour: { seats: 6, keepHome: 2, stayMin: 20, farePer: 3, spendPer: 5, tierBonus: 0.25, paidTrips: 4, hostDailyCap: 150 },
  // president outfits (stage B): Money price of each style; 0 = free. Colours and hair are always free.
  presPrices: {
    suit: [0, 0, 40, 70, 150, 50, 100, 90],   // office suit, jumpsuit, tuxedo, space suit, royal robe, lab coat, admiral uniform, gala dress
    hat: [0, 0, 40, 25, 150, 80, 60, 20],     // none, cap, top hat, beret, crown, space helmet, captain hat, party hat
    acc: [0, 30, 50, 90, 35, 25],             // nothing, sash, medal, cape, sunglasses, briefcase
  },
  tiers: [
    { min: 0, name: 'Rough', slots: 6, bonus: 0, emoji: '🌱' },
    { min: 40, name: 'Settled', slots: 9, bonus: 0.10, emoji: '🏘️' },
    { min: 65, name: 'Thriving', slots: 12, bonus: 0.25, emoji: '🌈' },
    { min: 85, name: 'Paradise', slots: 16, bonus: 0.40, emoji: '✨' },
  ],
  habCaps: { housing: 20, food: 20, energy: 10, env: 32, tech: 12, infra: 20 },
  systems: 9,
  planetsPerSystem: 4,      // frontier planets per system (unexplored at first)
  homesPerSystem: 3,
  logMax: 40,
  reportsMax: 15,
  // ships & missions
  baseColonies: 2,          // colonies you can own before research adds more
  fleetBase: 3,             // ship slots before Spaceports
  fleetPerSpaceport: 2,     // per Spaceport level
  exploreRange: 650,        // map units an explorer can reach without Deep-Space Charts
  travelBaseMin: 2,         // every trip takes at least this long
  travelUnit: 8,            // map units per minute per point of speed
  repairDockedPerHour: 0.25,// of max health, at a colony with a Spaceport (a tenth of that elsewhere)
  repairCostPerHp: 1,       // Metal per health point for an instant repair
  shipUpgradeGrowth: 1.6,
  // aliens
  invasionHours: 8,         // average hours between invasions on one eligible colony
  invasionMinDev: 8,        // colonies need this much development (sum of building levels)
  invasionGraceHours: 3,    // new colonies are left alone this long
  invasionCooldownHours: 4, // and get this long of peace after a battle
  invasionWarnMin: 45,      // warning before the aliens arrive
  invasionActiveDays: 3,    // only colonies whose owner was here recently get invaded
  baseColonyDefense: 8,
  turretDefense: 15,
  shieldDefense: 20,        // per Environment Shield level
  // raids (Stage 4: survival rules)
  newPlayerShieldHours: 24, // a brand-new player's colonies are never raided this long
  mercyHours: 12,           // owner not seen this long: raid damage halved and the colony can't be wiped out
  wipeSeverity: 0.6,        // an undefended raid at least this one-sided destroys a (non-home) colony
  raidPopLoss: [0.1, 0.4],  // colonists lost: base + severity × extra
  raidBuildingHits: 4,      // up to this many building levels knocked out (scaled by severity)
  raidStealCap: [100, 4],   // stolen per resource: up to a + b × strength
  raidWalletShare: 0.25,    // of the owner's stockpile that's in reach
  // social
  giftsPerDay: 5,
  maxTrades: 5,             // open offers per player
  tradeHours: 48,           // offers expire (and are refunded) after this long
  // output contracts: pay upfront, get a share of another player's production of one resource for a while
  contractGraceMin: 10,     // after accepting, the seller has this long before the share starts
  contractMinShare: 5, contractMaxShare: 50,   // % per contract
  contractMaxTotal: 50,     // % of one resource a player can have sold at once
  contractMinHours: 1, contractMaxHours: 48,
  eventGapHours: [3, 8],    // quiet time between galaxy events
  eventFirstMin: 20,        // the first event after a restart starts this soon
  eventAwayMin: 20,         // ships that strike the mothership are away this long
  // The Legacy Journey (LEGACY-PLAN.md): the Harrow glasses the old galaxy once; every player flees to a new one and starts again small.
  // Joey 2026-12-16: nothing carries over but the starter crate, a few citizens, the pet and you (no charters, Bubbles-shop items wiped).
  // When: world.harrow.at (set with AEROCHAT_HARROW_AT=<ISO time> or +<n>m when the server starts). Everyone with a home before then
  // gets it at that moment; a player who joins later gets it the next day they sign in after their first day.
  legacy: {
    crew: 4,                  // citizens who board (the president and the pet come anyway)
    candidates: 30,           // citizens per colony you can pick from (the rest are only names on the memorial)
    startRes: { food: 60, metal: 140, minerals: 50 }, // the crate: a generator + a farm now, a mine once the generator has made 20 Energy
    colonies: 1,              // colonies you can own in the new galaxy before research adds more
    hulkStrip: { metal: 120 },// stripping the Landing Hulk once a real dome stands
    survey: 3,                // worlds surveyed for landfall (each gets Metal and Minerals deposits, like the old home worlds)
    bands: [{ id: 'home', name: 'Home Cluster', n: 6, r: 380 }, { id: 'reach', name: 'The Reach', n: 10, r: 820 }, { id: 'deep', name: 'The Deep', n: 8, r: 1260 }],
    bodies: [2, 5],           // bodies per system in the new galaxy
    memorialNames: 300,       // most lost citizens listed by name
    allowedWhileDue: ['state', 'map', 'colony', 'hub', 'pres', 'tutorial', 'legacyoffer', 'legacyboard'], // the Harrow is here: only these until you board
  },
  // The Inherited World (WORLD-PLAN.md), demo part A: the planet you landed on, your claim growing from a dot, explorers,
  // and the first settlement step. Distances are in map widths (u: 0..1 around the planet).
  world: {
    genWidth: 512,            // the server's copy of the map (the page paints a finer one from the same seed)
    tiers: ['Bare Bones', 'Small Town', 'Small City', 'Large City', 'Super Metropolis'], // the owner's ladder; the demo stops at Small Town
    power0: 0.25, powerPerPop: 0.06, powerPerLevel: 0.04, powerPerClaim: 0.15, townPower: 1.5, // power -> reach = 11 x power^0.52 / 1024
    seeHome: 0.07,            // how far you can see around your landing site (map widths), plus 2.5 x your reach
    seeSite: 0.045,           // how far an explored site lets you see around it
    claimReach: 4,            // an explored site within this many reaches of home becomes yours (a second district)
    explorerCost: { food: 15, metal: 10 },
    explorerBaseMin: 2, explorerMinPerTenth: 10, // travel: 2 min + 10 min per 0.1 map widths
    explorers: [1, 2],        // explorers out at once, by settlement tier
    finds: [8, 24],           // a few supplies found at each explored site
    town: { pop: 10, buildings: 5, needs: ['dome', 'farm', 'solar'], claims: 1 }, // Bare Bones -> Small Town
    // demo part B: one tribe with full behaviour (WORLD-PLAN §6, §7, §10). Minutes are game minutes (divided by speed).
    tribe: {
      name: 'Hesh Collective', col: '#6fae8e',
      power0: 3.6, growPerHour: 0.04, powerMax: 40,   // starts at Age 2 (Forge), brisk
      scoutMin: 6, scoutStayMin: 5,                   // a scout watches from the ridge this long after you land
      contactMin: 3, contactHours: 48,                // the delegation comes this long after they notice you; first answers fade over 2 days
      alien: -20, alienHours: 12,                     // "you are alien": a flat -20 that fades as they get used to you
      townMin: 12, maxTowns: 7, hop: 0.07, townGap: 0.02, pull: 0.6, gapHome: 0.035, gapSite: 0.025, townR: 0.018, capR: 0.03,
      borderHome: 0.06, borderSite: 0.045, borderFood: 5, borderTax: 0.3, // bordering them: +5 Food an hour, -30% of your tax
      trades: [ // they crave Metal and Energy, and sell Food cheaply; amounts move with standing (+-50% at +-100)
        { id: 'metal', give: { metal: 20 }, get: { food: 40 } },
        { id: 'energy', give: { energy: 20 }, get: { food: 30 } },
        { id: 'minerals', give: { food: 40 }, get: { minerals: 15 } },
      ],
      tradesPerHour: 4, tradeBelow: -40, tradeStanding: 3,
      gifts: [{ food: 20 }, { metal: 15 }], giftStanding: 6,
      tributeFirstMin: 15, tributeEveryMin: 30, tributeDueMin: 10, tributeRatio: 1.3, tributeBelow: 40,
      tributeBase: 15, tributeStep: 5, tributeMax: 60, tributePaid: 6, tributeRefused: 15,
      raidBelow: -25, grudgeMin: 60, raidWarnMin: 8, raidCooldownMin: 40, raidBase: 6, raidPerPower: 4, raidShare: 0.2, raidCap: 80,
      payoff: { food: 30, metal: 20 },
    },
  },
};

const RES = {
  food: { name: 'Food', icon: '🥕' },
  energy: { name: 'Energy', icon: '⚡' },
  metal: { name: 'Metal', icon: '🔩' },
  minerals: { name: 'Minerals', icon: '🪨' },
  crystal: { name: 'Crystal', icon: '💎', rare: true },
  titanium: { name: 'Titanium', icon: '🔷', rare: true },
  quantum: { name: 'Quantum Fragments', icon: '✨', rare: true },
  alientech: { name: 'Alien Tech', icon: '👾', rare: true },
  science: { name: 'Science', icon: '🧪' },
  money: { name: 'Money', icon: '🪙' },
};
const RES_KEYS = Object.keys(RES);

// Planet types. farm = crop yield multiplier; mine = per-resource mining multiplier;
// energy/science = generator/lab multipliers. Deposits: [resource, richness 1-3].
const PTYPES = {
  lush: { name: 'Lush', hab: 20, farm: 1.3, mine: {}, energy: 1, science: 1, deposits: [['metal', 1], ['minerals', 1]], extra: [['minerals', 1], ['crystal', 1]],
    desc: 'Green hills and gentle rain. The best place to farm.', bonus: '+30% crop yields', home: true, loot: { food: 140, minerals: 40 } },
  crystal: { name: 'Crystal', hab: 14, farm: 0.9, mine: { crystal: 1.5 }, energy: 1, science: 1.1, deposits: [['minerals', 2], ['crystal', 2]], extra: [['metal', 1], ['quantum', 1]],
    desc: 'Sparkly spires everywhere. Made for mining.', bonus: '+50% crystal mining, +10% science', home: true, loot: { crystal: 18, minerals: 60 } },
  ocean: { name: 'Ocean', hab: 18, farm: 1.1, mine: { minerals: 1.2 }, energy: 1, science: 1, deposits: [['minerals', 1], ['metal', 1]], extra: [['quantum', 1], ['crystal', 1]],
    desc: 'Waves, islands and bubbly sea life.', bonus: 'Grows Bubble Kelp, Water Purifiers count double', home: true, doubleHab: 'water', loot: { food: 100, minerals: 80 } },
  desert: { name: 'Desert', hab: 12, farm: 0.7, mine: { metal: 1.3, titanium: 1.3 }, energy: 1.3, science: 1, deposits: [['metal', 2], ['minerals', 2], ['titanium', 1]], extra: [['crystal', 1]],
    desc: 'Warm dunes full of minerals, with lots of sun.', bonus: '+30% metal & titanium, +30% energy', home: true, loot: { metal: 120, titanium: 6 } },
  frozen: { name: 'Frozen', hab: 8, farm: 0.6, mine: { quantum: 1.4 }, energy: 0.9, science: 1.3, deposits: [['minerals', 1], ['quantum', 1], ['crystal', 1]], extra: [['titanium', 1]],
    desc: 'Snowy, quiet and full of rare ice.', bonus: '+40% quantum mining, +30% science', loot: { quantum: 3, crystal: 8 } },
  volcanic: { name: 'Volcanic', hab: 5, farm: 0.7, mine: { titanium: 1.5, metal: 1.2 }, energy: 1.5, science: 1, deposits: [['metal', 2], ['titanium', 2]], extra: [['crystal', 1], ['minerals', 1]],
    desc: 'Bubbling lava and warm vents. Hard to live on, rich in minerals.', bonus: '+50% titanium, +50% energy', loot: { titanium: 12, metal: 80 } },
  mystery: { name: 'Mysterious', hab: 14, farm: 1, mine: { alientech: 1.3 }, energy: 1, science: 1.2, deposits: [['alientech', 1], ['minerals', 1]], extra: [['quantum', 1], ['crystal', 1], ['metal', 1]],
    desc: 'Nobody knows what’s going on here. Strange things turn up.', bonus: 'Curious finds when you collect, +20% science', loot: { alientech: 2, science: 30 } },
};

// What a mine needs before it can work each kind of deposit.
const MINE = {
  metal: { rate: 24, level: 1 }, minerals: { rate: 24, level: 1 },
  crystal: { rate: 5, level: 2 }, titanium: { rate: 5, level: 2 },
  quantum: { rate: 2, level: 3 }, alientech: { rate: 1, level: 4 },
};
const RICH = ['', 'Common', 'Rich', 'Rare'];

// Buildings. cost is level 1 (each level costs CFG.costGrowth more); mins is level-1 build time.
// power = power used per level, supply = power made, crew = colonists needed per level,
// hab = habitability points per level by factor. tier = habitability tier needed.
const BUILD = {
  dome: { name: 'Habitat Dome', icon: '🏠', cost: { food: 40, metal: 60 }, mins: 2, housing: 6, hab: { housing: 4 }, desc: 'Pressurised living quarters. Room for 6 more colonists per level.' },
  farm: { name: 'Farming Station', icon: '🌱', cost: { metal: 40, minerals: 20 }, mins: 2, plots: 2, power: 1, crew: 1, hab: { food: 4 }, desc: '2 crop plots per level, and better harvests as it grows.' },
  mine: { name: 'Mining Facility', icon: '⛏️', cost: { metal: 50, energy: 20 }, mins: 3, power: 2, crew: 2, hab: { infra: 1 }, desc: 'Digs up a deposit over time. Higher levels reach rarer deposits.' },
  solar: { name: 'Energy Generator', icon: '🔆', cost: { metal: 40, minerals: 30 }, mins: 2, supply: 1, crew: 1, desc: 'Powers your buildings and makes Energy.' },
  storage: { name: 'Resource Storage', icon: '📦', cost: { metal: 80, minerals: 40 }, mins: 3, hab: { infra: 3 }, desc: 'Holds more between visits, so less goes to waste.' },
  market: { name: 'Trade Market', icon: '🏪', cost: { metal: 90, minerals: 50, energy: 20 }, mins: 3, power: 1, crew: 2, money: 1, hab: { infra: 2 }, desc: 'Stalls and traders. Makes Money, more with a bigger population.' },
  spaceport: { name: 'Spaceport', icon: '🛰️', cost: { metal: 120, minerals: 80, energy: 40 }, mins: 4, power: 1, crew: 2, unique: true, hab: { tech: 2 }, desc: 'Builds and repairs ships. Each level adds 2 fleet slots and builds faster.' },
  oxygen: { name: 'Oxygen Garden', icon: '🫧', cost: { metal: 60, energy: 30 }, mins: 3, power: 1, crew: 1, hab: { env: 5 }, desc: 'Fresh air bubbles. Big boost to habitability.' },
  water: { name: 'Water Purifier', icon: '💧', cost: { metal: 50, minerals: 50 }, mins: 3, power: 1, crew: 1, hab: { env: 3, food: 2 }, desc: 'Clean water for people and plants.' },
  lab: { name: 'Research Lab', icon: '🧪', cost: { metal: 80, minerals: 40, energy: 40 }, mins: 4, power: 2, crew: 2, science: 10, hab: { tech: 4 }, tier: 1, desc: 'Makes Science for the research tree.' },
  turret: { name: 'Defense Turret', icon: '🎯', cost: { metal: 100, minerals: 60, energy: 30 }, mins: 4, power: 1, crew: 1, defense: 1, hab: { infra: 1 }, desc: 'Point-defence cannon. +15 colony defense per level. Raiders target colonies without them.' },
  park: { name: 'Recreation Park', icon: '🎡', cost: { food: 80, minerals: 60 }, mins: 4, crew: 1, hab: { infra: 4 }, tier: 1, desc: 'Keeps morale from cracking this far from home.' },
  climate: { name: 'Climate Stabilizer', icon: '🌡️', cost: { metal: 120, energy: 60, crystal: 15, money: 40 }, mins: 6, power: 2, crew: 1, hab: { env: 7 }, tier: 1, desc: 'Keeps the weather just right.' },
  shield: { name: 'Environment Shield', icon: '🛡️', cost: { metal: 150, crystal: 20, titanium: 15, money: 80 }, mins: 8, power: 3, crew: 1, guard: 1, hab: { env: 6, infra: 2 }, tier: 2, desc: 'A hardened dome over the whole colony. +20 colony defense per level.' },
  flowers: { name: 'Flower Garden', icon: '🌷', cost: { food: 30, minerals: 10 }, mins: 1, decor: true, hab: { infra: 1 }, desc: 'Pretty flowers. Decoration.' },
  fountain: { name: 'Bubble Fountain', icon: '⛲', cost: { minerals: 60, energy: 10 }, mins: 2, decor: true, hab: { infra: 2 }, tier: 1, desc: 'Bubbles forever. Decoration.' },
  statue: { name: 'Pet Statue', icon: '🗿', cost: { minerals: 120, crystal: 10 }, mins: 3, decor: true, hab: { infra: 3 }, tier: 2, desc: 'A shiny statue of your pet. Decoration.' },
  lanterns: { name: 'Star Lanterns', icon: '🏮', cost: { minerals: 80, energy: 40, quantum: 2 }, mins: 3, decor: true, hab: { infra: 3 }, tier: 3, desc: 'Glowing lanterns for a paradise colony.' },
  // trophies: earned by beating each alien faction once
  jellylamp: { name: 'Jelly Lamp', icon: '🪼', cost: { minerals: 40 }, mins: 1, decor: true, trophy: 'blob', hab: { infra: 4 }, desc: 'A gutted Gloom Swarm bioluminescent sac, still faintly glowing. Trophy.' },
  chime: { name: 'Reaver Blade Rack', icon: '🎐', cost: { minerals: 40 }, mins: 1, decor: true, trophy: 'gremlin', hab: { infra: 4 }, desc: 'Salvaged Rust Reaver blades, hung as a warning. Trophy.' },
  sporelamp: { name: 'Spore Lantern', icon: '🏵️', cost: { minerals: 40 }, mins: 1, decor: true, trophy: 'mushroom', hab: { infra: 4 }, desc: 'A burnt-out Blight spore pod, sealed in glass. Trophy.' },
  geode: { name: 'Singing Geode', icon: '🔮', cost: { minerals: 40 }, mins: 1, decor: true, trophy: 'crystal', hab: { infra: 4 }, desc: 'A Shard Hive core that still hums when raiders are near. Trophy.' },
  hulk: { name: 'Landing Hulk', icon: '🛸', cost: {}, mins: 0, housing: 4, flatSupply: 2, fixed: true, hidden: true, desc: 'The Legacy Ship, parked where it landed. Room for 4 and 2 power. Strip it for Metal once a real dome stands.' },
  robobuddy: { name: 'Null Legion Husk', icon: '🤖', cost: { minerals: 40 }, mins: 1, decor: true, trophy: 'robot', hab: { infra: 4 }, desc: 'A disabled Null Legion war frame, wired into your grid. Trophy.' },
};

// Crops. mins = grow time, yield = what one plot gives, seed = cost to plant,
// likes = planet types that give +50%, only = can only grow there, unlock = farm level / tier / tech.
const CROPS = {
  carrot: { name: 'Space Carrots', icon: '🥕', mins: 5, yield: { food: 24 }, seed: {}, likes: ['lush'], unlock: {} },
  moonberry: { name: 'Moonberries', icon: '🫐', mins: 15, yield: { food: 50, science: 5 }, seed: { food: 5 }, likes: ['frozen', 'mystery'], unlock: {} },
  kelp: { name: 'Bubble Kelp', icon: '🌿', mins: 45, yield: { food: 90, minerals: 20 }, seed: { food: 10 }, likes: [], only: ['ocean'], unlock: {} },
  starfruit: { name: 'Starfruit', icon: '⭐', mins: 30, yield: { food: 80, energy: 15 }, seed: { food: 10 }, likes: ['desert', 'volcanic'], unlock: { farm: 2 } },
  corn: { name: 'Galaxy Corn', icon: '🌽', mins: 60, yield: { food: 170 }, seed: { food: 20 }, likes: ['lush', 'ocean'], unlock: { farm: 2 } },
  wheat: { name: 'Cosmic Wheat', icon: '🌾', mins: 120, yield: { food: 300, minerals: 10 }, seed: { food: 30 }, likes: ['lush', 'desert'], unlock: { farm: 3 } },
  crystalflower: { name: 'Crystal Flowers', icon: '🌸', mins: 180, yield: { food: 60, crystal: 14 }, seed: { food: 30, minerals: 20 }, likes: ['crystal'], unlock: { farm: 3 } },
  mushroom: { name: 'Glow Mushrooms', icon: '🍄', mins: 240, yield: { food: 120, quantum: 4, energy: 20 }, seed: { food: 40, energy: 20 }, likes: ['mystery', 'frozen', 'volcanic'], unlock: { farm: 4, tier: 1 } },
  melon: { name: 'Nebula Melons', icon: '🍈', mins: 300, yield: { food: 420, science: 25, alientech: 1 }, seed: { food: 60, energy: 40 }, likes: ['mystery'], unlock: { tech: 'alienbotany' } },
};

// Farm upgrades for a colony (one-time purchases).
const FARM_UP = {
  tools: { name: 'Better Tools', icon: '🧤', cost: { metal: 120, minerals: 60 }, need: {}, yield: 0.2, desc: '+20% harvests.' },
  sprinklers: { name: 'Sprinklers', icon: '💦', cost: { metal: 150, energy: 60 }, need: { farm: 2 }, grow: 0.2, desc: 'Crops grow 20% faster.' },
  replant: { name: 'Auto-Replanter', icon: '🔁', cost: { metal: 200, energy: 100, crystal: 5 }, need: { farm: 3 }, desc: 'Harvested plots plant the same seed again by themselves.' },
  greenhouse: { name: 'Greenhouse Glass', icon: '🪟', cost: { metal: 250, energy: 80, crystal: 20 }, need: { farm: 3, tier: 2 }, yield: 0.35, desc: '+35% harvests.' },
};

const THEMES = { day: { name: 'Sunny Day', tier: 0 }, sunset: { name: 'Sunset', tier: 1 }, aurora: { name: 'Aurora', tier: 2 }, starry: { name: 'Starry Night', tier: 3 },
  candy: { name: 'Cotton Candy', tier: 0, shop: 'sky:candy' }, sakura: { name: 'Petal Breeze', tier: 0, shop: 'sky:sakura' }, galaxy: { name: 'Galaxy', tier: 0, shop: 'sky:galaxy' } };

// ---------- research ----------
const BRANCHES = {
  explore: { name: 'Exploration', icon: '🔭' }, agri: { name: 'Agriculture', icon: '🌱' }, mining: { name: 'Mining', icon: '⛏️' },
  eng: { name: 'Engineering', icon: '🔧' }, ships: { name: 'Spacecraft', icon: '🚀' }, defense: { name: 'Defense', icon: '🛡️' },
};
const TIER_COST = [null,
  { cost: { science: 30 }, mins: 5 },
  { cost: { science: 90, metal: 100 }, mins: 15 },
  { cost: { science: 200, metal: 200, crystal: 10 }, mins: 40 },
  { cost: { science: 400, crystal: 30, titanium: 10 }, mins: 90 },
  { cost: { science: 700, titanium: 30, quantum: 5 }, mins: 180 },
];
// eff keys: see mods() for what each does.
const TECH = {
  scanners: { b: 'explore', t: 1, name: 'Improved Scanners', icon: '📡', req: [], eff: { exploreLoot: 0.25 }, desc: 'Explorers bring back 25% more.' },
  thrusters: { b: 'explore', t: 2, name: 'Ion Thrusters', icon: '💨', req: ['scanners'], eff: { exploreSpeed: 0.3 }, desc: 'Exploration trips are 30% faster.' },
  discovery: { b: 'explore', t: 3, name: 'Discovery Matrix', icon: '🔮', req: ['thrusters'], eff: { exploreRare: 0.3 }, desc: 'Better chance of rare finds when exploring.' },
  deepspace: { b: 'explore', t: 4, name: 'Deep-Space Charts', icon: '🗺️', req: ['discovery', 'engines'], eff: { deepSpace: 1, colonies: 1 }, desc: 'Explore anywhere in the galaxy, and own 1 more colony.' },
  detect: { b: 'explore', t: 5, name: 'Rare Planet Detection', icon: '🛰️', req: ['deepspace'], eff: { detect: 1 }, desc: 'See every unexplored planet’s type on the Star Map.' },
  soil: { b: 'agri', t: 1, name: 'Fertile Soil', icon: '🪱', req: [], eff: { cropYield: 0.15 }, desc: '+15% crop yields.' },
  irrigation: { b: 'agri', t: 2, name: 'Automated Irrigation', icon: '💧', req: ['soil'], eff: { cropTime: -0.15 }, desc: 'Crops grow 15% faster.' },
  hydro: { b: 'agri', t: 3, name: 'Hydroponics', icon: '🫙', req: ['irrigation'], eff: { plotsPerFarm: 1 }, desc: '+1 crop plot per Farming Station level.' },
  genetic: { b: 'agri', t: 4, name: 'Genetic Seeds', icon: '🧬', req: ['hydro'], eff: { cropYield: 0.25 }, desc: '+25% crop yields.' },
  alienbotany: { b: 'agri', t: 5, name: 'Alien Botany', icon: '🌺', req: ['genetic', 'discovery'], eff: {}, desc: 'Grow Nebula Melons, which give Science and Alien Tech.' },
  drills: { b: 'mining', t: 1, name: 'Better Drills', icon: '🔩', req: [], eff: { mineRate: 0.2 }, desc: '+20% mining.' },
  deepcore: { b: 'mining', t: 2, name: 'Deep-Core Mining', icon: '🕳️', req: ['drills'], eff: { mineReq: -1 }, desc: 'Rare deposits need a mine one level lower.' },
  sensors: { b: 'mining', t: 3, name: 'Rare Mineral Sensors', icon: '💎', req: ['deepcore'], eff: { rareRate: 0.3 }, desc: '+30% Crystal, Titanium, Quantum and Alien Tech mining.' },
  automine: { b: 'mining', t: 4, name: 'Automated Mining', icon: '🤖', req: ['sensors', 'construction'], eff: { autoMine: 1 }, desc: 'Mines run themselves and need no colonists.' },
  excavators: { b: 'mining', t: 5, name: 'Quantum Excavators', icon: '✨', req: ['automine'], eff: { mineRate: 0.3 }, desc: '+30% mining.' },
  solar: { b: 'eng', t: 1, name: 'Solar Efficiency', icon: '🔆', req: [], eff: { power: 0.3 }, desc: 'Generators make 30% more power and Energy.' },
  silos: { b: 'eng', t: 2, name: 'Bigger Silos', icon: '📦', req: ['solar'], eff: { storage: 0.5 }, desc: 'Colonies hold 50% more before you collect.' },
  construction: { b: 'eng', t: 3, name: 'Advanced Construction', icon: '🏗️', req: ['silos'], eff: { buildTime: -0.25 }, desc: 'Buildings go up 25% faster.' },
  drones: { b: 'eng', t: 4, name: 'Builder Drones', icon: '🚁', req: ['construction'], eff: { builders: 1 }, desc: 'Build two things at once in every colony.' },
  terraform: { b: 'eng', t: 5, name: 'Terraforming', icon: '🌍', req: ['drones', 'hydro'], eff: { hab: 8, colonies: 1 }, desc: '+8 habitability on every colony, and own 1 more colony.' },
  engines: { b: 'ships', t: 1, name: 'Hyper Engines', icon: '🚀', req: [], eff: { shipSpeed: 0.2 }, desc: 'Ships fly 20% faster. Unlocks the Cargo Ship.' },
  deflectors: { b: 'ships', t: 2, name: 'Deflector Shields', icon: '🔵', req: ['engines'], eff: { shd: 0.25 }, desc: '+25% ship shields. Unlocks the Mining Vessel.' },
  blasters: { b: 'ships', t: 3, name: 'Pulse Cannons', icon: '💥', req: ['deflectors', 'radar'], eff: { atk: 0.25 }, desc: '+25% ship attack. Unlocks the Interceptor.' },
  cargobays: { b: 'ships', t: 4, name: 'Roomy Cargo Bays', icon: '🧺', req: ['blasters'], eff: { cargo: 0.5, shipBuild: -0.3 }, desc: '+50% cargo, and ships build 30% faster.' },
  cruiser: { b: 'ships', t: 5, name: 'Star Cruiser Plans', icon: '🌟', req: ['cargobays', 'drones'], eff: {}, desc: 'Unlocks the mighty Star Cruiser.' },
  radar: { b: 'defense', t: 1, name: 'Alien Radar', icon: '📻', req: [], eff: { warn: 0.5 }, desc: 'Invasion warnings come 50% sooner, so friends have more time to help.' },
  planetshield: { b: 'defense', t: 2, name: 'Planetary Shields', icon: '🔰', req: ['radar', 'solar'], eff: { planetDef: 25 }, desc: '+25 defense on every colony.' },
  autoturret: { b: 'defense', t: 3, name: 'Auto-Turrets', icon: '🎯', req: ['planetshield'], eff: { turret: 0.5 }, desc: 'Defense Turrets are 50% stronger.' },
  fortify: { b: 'defense', t: 4, name: 'Fortified Domes', icon: '🏰', req: ['autoturret'], eff: { fortify: 1 }, desc: 'If raiders break through, every loss is halved.' },
  beacon: { b: 'defense', t: 5, name: 'Deterrence Grid', icon: '📶', req: ['fortify'], eff: { invFreq: -0.3, alienAtk: 0.15 }, desc: 'Raids are 30% rarer, and ships fight 15% better against aliens.' },
};

// ---------- ships ----------
const SHIPS = {
  explorer: { name: 'Explorer', icon: '🔭', role: 'Discovers new planets.', atk: 2, def: 3, spd: 8, shd: 4, cargo: 20, cost: { metal: 80, energy: 40 }, mins: 4, explore: true },
  defender: { name: 'Defender', icon: '🛡️', role: 'Guards a colony from raiders. Send it to help friends too. Can be destroyed in battle.', atk: 8, def: 10, spd: 4, shd: 12, cargo: 0, cost: { metal: 140, minerals: 60, energy: 40 }, mins: 6, combat: true },
  colony: { name: 'Colony Pod', icon: '🏳️', role: 'Founds a new colony on an explored planet. Used up when it lands.', atk: 0, def: 4, spd: 3, shd: 4, cargo: 0, cost: { food: 250, metal: 250, minerals: 100, energy: 120, money: 60 }, mins: 15, tech: 'scanners', colonize: true },
  cargo: { name: 'Cargo Ship', icon: '📦', role: 'Docked at a colony, adds 250 storage there.', atk: 1, def: 5, spd: 5, shd: 6, cargo: 250, cost: { metal: 120, energy: 30 }, mins: 5, tech: 'engines' },
  miner: { name: 'Mining Vessel', icon: '⛏️', role: 'Docked at a colony, adds 25% mining there.', atk: 2, def: 6, spd: 4, shd: 8, cargo: 60, cost: { metal: 160, crystal: 10, energy: 60 }, mins: 8, tech: 'deflectors' },
  interceptor: { name: 'Interceptor', icon: '⚡', role: 'Raider hunter: 1.5× power in battles.', atk: 16, def: 6, spd: 9, shd: 10, cargo: 0, cost: { metal: 180, titanium: 10, energy: 80 }, mins: 10, tech: 'blasters', combat: true, alien: 1.5 },
  tourist: { name: 'Tourist Liner', icon: '🛳️', role: 'Takes up to 6 colonists on holiday to a friend’s colony. You earn fares, your friend earns what they spend.', atk: 0, def: 4, spd: 6, shd: 6, cargo: 0, cost: { metal: 150, energy: 60, money: 40 }, mins: 6, tour: true },
  cruiser: { name: 'Star Cruiser', icon: '🌟', role: 'Fights, explores and hauls.', atk: 24, def: 22, spd: 6, shd: 30, cargo: 150, cost: { metal: 400, crystal: 30, titanium: 40, quantum: 5 }, mins: 25, tech: 'cruiser', combat: true, explore: true },
};
const PAINTS = { aqua: '#4fc3f7', mint: '#5fe0a8', pink: '#ff8fc8', sunny: '#ffd34d', lilac: '#b39bff', coral: '#ff8a65', snow: '#eef6ff', rainbow: '#ff7eb6', gold: '#ffc83d', galaxy: '#6a4cff' };

// ---------- aliens ----------
const FACTIONS = {
  blob: { name: 'Gloom Swarm', icon: '🟢', desc: 'A ravenous bio-swarm. Strips food stores and anyone caught outside.', base: 25, likes: ['lush', 'ocean'], steals: ['food'], reward: { food: 150, science: 20 }, minDev: 0 },
  gremlin: { name: 'Rust Reavers', icon: '👾', desc: 'Scavenger raiders who cut colonies apart for metal and power cells.', base: 35, likes: ['desert', 'volcanic'], steals: ['metal', 'energy', 'money'], reward: { metal: 150, energy: 80 }, minDev: 0 },
  mushroom: { name: 'Blight Spores', icon: '🍄', desc: 'A fungal tide that rots crops and chokes habitats from the inside.', base: 45, likes: ['lush', 'mystery', 'ocean'], steals: ['food', 'minerals'], reward: { food: 120, minerals: 120, quantum: 2 }, minDev: 12 },
  crystal: { name: 'Shard Hive', icon: '💎', desc: 'Crystalline drones that shatter buildings to reach the gems inside.', base: 60, likes: ['crystal', 'frozen'], steals: ['crystal', 'minerals'], reward: { crystal: 30, minerals: 150 }, minDev: 18 },
  robot: { name: 'Null Legion', icon: '🤖', desc: 'An old machine army. Methodical, armoured, and it leaves nothing standing.', base: 85, likes: [], steals: ['metal', 'titanium', 'energy'], reward: { titanium: 25, alientech: 3, metal: 200 }, minDev: 28 },
};

// ===================== state =====================
let DATA_DIR = __dirname;
let world = null;           // { v, seed, systems, planets: {id: planet}, players: {key: player}, invasions: [], nextId }
let notify = () => {};      // (key, event, data) -> sends to that player if online
let broadcast = (text, who) => addNews(who ? `${who}: ${text}` : text); // (text, who) -> a line in the Galaxy News room (and the Hub's news); who = the player it's about, or none for galaxy-wide news
let award = () => {};       // (key, bubbles) -> adds Bubbles to that member
let spend = () => false;    // (key, bubbles) -> takes Bubbles; returns what's left, or false if they don't have enough
let saveTimer = null;
let rand = Math.random;     // swapped in tests
const now = () => Date.now();
const H = 3600000;

// ---------- helpers ----------
function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const round = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const scaleCost = (cost, level, g = CFG.costGrowth) => Object.fromEntries(Object.entries(cost).map(([k, v]) => [k, Math.round(v * g ** (level - 1))]));
function canPay(res, cost) { return Object.entries(cost).every(([k, v]) => (res[k] || 0) >= v); }
function pay(res, cost) { for (const [k, v] of Object.entries(cost)) res[k] = round((res[k] || 0) - v, 3); }
function gain(res, amt) { for (const [k, v] of Object.entries(amt)) res[k] = round((res[k] || 0) + v, 3); }
const scaleAmt = (amt, f) => Object.fromEntries(Object.entries(amt).map(([k, v]) => [k, Math.max(1, Math.round(v * f))]));
function shortBy(res, cost) {
  return Object.entries(cost).filter(([k, v]) => (res[k] || 0) < v).map(([k, v]) => `${Math.ceil(v - (res[k] || 0))} ${RES[k].name}`).join(', ');
}
const amtText = amt => Object.entries(amt).filter(([, v]) => v > 0).map(([k, v]) => `${RES[k].icon} ${Math.round(v)} ${RES[k].name}`).join(', ');
const err = (error, code = 400) => ({ code, error });
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const get = (o, k) => (has(o, String(k)) ? o[String(k)] : undefined);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pickW = items => { const tot = items.reduce((a, [, w]) => a + w, 0); let r = rand() * tot; for (const [v, w] of items) { if ((r -= w) <= 0) return v; } return items[items.length - 1][0]; };

// ---------- world generation ----------
// Names for NEW worlds (2026-12-14 hand-made pass). The live world keeps its names unless tools/rename-systems.js is run.
const SYS_NAMES = ['Cirrus Reach', 'Clearwater', 'Meadow Cluster', 'Coral Shoals', 'Aqua Drift', 'Highland Halo', 'Glacier Run', 'Bluewater', 'Dewfall', 'Evergreen Arc', 'Sunrise Belt', 'Harbor Lights'];
const SYL_A = ['Zi', 'Mo', 'Lu', 'Pi', 'Ko', 'Bu', 'Fi', 'Nu', 'Ta', 'Wo', 'Qu', 'Ri', 'Sa', 'Yo', 'Ve', 'Gli', 'Plu', 'Zu'];
const SYL_B = ['bo', 'ra', 'li', 'mi', 'zo', 'na', 'pa', 'ku', 'ri', 'lo', 'bi', 'zz', 'mo', 'te'];
const SYL_C = ['', '', '', ' Prime', ' II', ' Minor', 'ia', 'on', 'ix', ' Major', 'a', 'us'];
const STAR_COLORS = ['gold', 'blue', 'pink', 'mint'];

function makeName(r) {
  const p = a => a[Math.floor(r() * a.length)];
  return p(SYL_A) + p(SYL_B) + (r() < 0.4 ? p(SYL_B) : '') + p(SYL_C);
}
function makeDeposits(type, r) {
  const t = PTYPES[type];
  const deps = t.deposits.map(([res, rich]) => ({ res, rich: clamp(rich + (r() < 0.3 ? 1 : 0), 1, 3) }));
  for (const [res, rich] of t.extra) if (r() < 0.45 && !deps.some(d => d.res === res)) deps.push({ res, rich });
  return deps.slice(0, 4);
}
function newPlanet(r, { type, sys, slot, home = false, name, gal }) {
  const s = gal ? world.galaxies[gal].systems[sys] : world.systems[sys];
  const ang = slot * (Math.PI * 2 / (CFG.planetsPerSystem + CFG.homesPerSystem)) + r() * 0.4;
  const d = 58 + (slot % 3) * 22 + r() * 8;
  const id = gal ? 'g' + gal + 'p' + (world.galaxies[gal].nextId++) : 'p' + (world.nextId++); // the new galaxy counts its own ids, so the old sequence never moves
  world.planets[id] = {
    id, name: name || makeName(r), type, sys, slot,
    x: Math.round(s.x + Math.cos(ang) * d), y: Math.round(s.y + Math.sin(ang) * d * 0.8),
    size: round(0.8 + r() * 0.45, 2), hue: Math.round((r() - 0.5) * 40), ring: r() < 0.25, moon: r() < 0.3,
    deposits: makeDeposits(type, r), habBase: clamp(PTYPES[type].hab + Math.round((r() - 0.5) * 6), 2, 40),
    home, explored: home, discoveredBy: null, colony: null,
  };
  if (gal) world.planets[id].gal = gal;
  return world.planets[id];
}
function generateWorld() {
  const seed = Math.floor(Math.random() * 2 ** 31);
  const r = rng(seed);
  world = { v: 2, seed, systems: [], planets: {}, players: {}, invasions: [], nextId: 1 };
  const cols = 3;
  const names = [...SYS_NAMES].sort(() => r() - 0.5);
  for (let i = 0; i < CFG.systems; i++) {
    const cx = i % cols, cy = Math.floor(i / cols);
    world.systems.push({
      id: i, name: names[i % names.length],
      x: Math.round(200 + cx * 400 + (r() - 0.5) * 120), y: Math.round(170 + cy * 330 + (r() - 0.5) * 90),
      star: STAR_COLORS[Math.floor(r() * STAR_COLORS.length)],
    });
  }
  const types = Object.keys(PTYPES);
  for (let i = 0; i < CFG.systems; i++) {
    for (let k = 0; k < CFG.planetsPerSystem; k++) {
      const pool = i !== 4 ? types : ['lush', 'ocean', 'crystal', 'desert', 'mystery']; // the middle leans gentle
      newPlanet(r, { type: pool[Math.floor(r() * pool.length)], sys: i, slot: k });
    }
  }
}

// ---------- persistence ----------
function load() {
  try { world = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'world.json'), 'utf8')); } catch { world = null; }
  if (!world || !world.planets) { generateWorld(); save(); }
  if (!world.invasions) world.invasions = [];
  if (!world.trades) world.trades = [];
  if (!world.contracts) world.contracts = [];
  if (!world.news) world.news = [];
  if (world.event && world.event.status === 'on' && !EVENTS[world.event.kind]) world.event = null;
  world.v = 2;
  const hw = process.env.AEROCHAT_HARROW_AT; // the Legacy Journey: when the Harrow comes (ISO time, or +<n>m from now)
  if (hw) { const m = /^\+(\d+)m$/.exec(hw), at = m ? now() + Number(m[1]) * 60000 : Date.parse(hw); if (at) world.harrow = { at }; }
}
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => flush(), 1000); }
function flush(sync) {
  if (!world) return;
  clearTimeout(saveTimer);
  const f = path.join(DATA_DIR, 'world.json'), data = JSON.stringify(world);
  if (sync) { fs.writeFileSync(f + '.tmp', data); fs.renameSync(f + '.tmp', f); }
  else fs.writeFile(f + '.tmp', data, e => { if (!e) fs.rename(f + '.tmp', f, () => {}); });
}

// ---------- players ----------
// ---------- presidents (stage B) ----------
// part counts must match public/pres.js PARTS
const PRES_PARTS = { skin: 6, hair: 6, hairC: 10, suit: 8, suitC: 10, hat: 8, acc: 6 };
const presPrice = (part, v) => ((CFG.presPrices[part] || [])[v]) || 0;
function defaultPres(name) {
  let h = 2166136261;
  for (const ch of String(name || '').toLowerCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const pick = n => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return h % n; };
  return { skin: pick(6), hair: pick(5), hairC: pick(10), suit: 0, suitC: pick(10), hat: 0, acc: 0, owned: [] };
}
// the president with only the parts the player may wear (anything unknown or not owned falls back)
function presOf(p) {
  if (!p) return null;
  const out = {};
  for (const [k, n] of Object.entries(PRES_PARTS)) { const v = p.pres && p.pres[k]; out[k] = Number.isInteger(v) && v >= 0 && v < n ? v : 0; }
  return out;
}

function player(key, name) {
  let p = world.players[key];
  if (!p) p = world.players[key] = { name, res: Object.fromEntries(RES_KEYS.map(k => [k, CFG.startRes[k] || 0])), home: null, colonies: [], log: [], made: now() };
  if (name) p.name = name;
  // fields added after the first version: filled in for older saves
  p.tech = p.tech || []; p.research = p.research || null; p.ships = p.ships || []; p.yard = p.yard || null;
  p.nextShip = p.nextShip || 0; p.reports = p.reports || []; p.trophies = p.trophies || {};
  p.cosmetics = p.cosmetics || []; p.quests = p.quests || []; p.cheered = p.cheered || {}; p.daily = p.daily || null; p.tut = p.tut || []; st(p);
  if (p.res.money == null) p.res.money = CFG.startRes.money;
  if (!p.pres) p.pres = defaultPres(p.name || key);
  if (!Array.isArray(p.pres.owned)) p.pres.owned = [];
  return p;
}
function logTo(key, icon, text, alert = false) {
  const p = world.players[key];
  if (!p) return;
  const entry = { ts: now(), icon, text, alert };
  p.log.unshift(entry);
  p.log.length = Math.min(p.log.length, CFG.logMax);
  notify(key, 'civ', { kind: 'log', entry });
}
// What a player's research adds up to.
function mods(p) {
  const m = {};
  for (const id of (p && p.tech) || []) for (const [k, v] of Object.entries((TECH[id] || {}).eff || {})) m[k] = (m[k] || 0) + v;
  const ev = activeEvent();
  if (ev && EVENTS[ev.kind].eff) for (const [k, v] of Object.entries(EVENTS[ev.kind].eff)) m[k] = (m[k] || 0) + v;
  return m;
}
const modsOf = key => mods(world.players[key]);
const maxColonies = p => (legOf(p).gen ? CFG.legacy.colonies : CFG.baseColonies) + (mods(p).colonies || 0);
function fleetCap(p) {
  let lv = 0;
  for (const id of p.colonies) { const c = world.planets[id] && world.planets[id].colony; if (c) for (const b of c.buildings) if (b.kind === 'spaceport') lv += b.level; }
  return CFG.fleetBase + CFG.fleetPerSpaceport * lv;
}
const spaceportLevel = planet => Math.max(0, ...planet.colony.buildings.filter(b => b.kind === 'spaceport').map(b => b.level));

// ---------- colony math ----------
const levelOf = b => b.level; // working level (an upgrade in progress keeps the old level working)
function tierFor(hab) { let t = 0; CFG.tiers.forEach((x, i) => { if (hab >= x.min) t = i; }); return t; }
const maxFarm = col => Math.max(0, ...col.buildings.filter(b => b.kind === 'farm').map(levelOf));
const mineLevel = (res, m) => Math.max(1, MINE[res].level + (m.mineReq || 0));
const buildMs = (kind, level, m = {}) => Math.round(BUILD[kind].mins * 60000 * CFG.timeGrowth ** (level - 1) * (1 + (m.buildTime || 0)) / CFG.speed);
const builders = m => CFG.builders + (m.builders || 0);
const rushCost = (b, t = now()) => Math.max(CFG.rushMin, Math.ceil((b.done - t) / 60000 * CFG.speed * CFG.rushPerMin));
// owner's ships sitting at this planet (not flying, not broken)
function dockedAt(planet) {
  const p = planet.colony && world.players[planet.colony.owner];
  return p ? p.ships.filter(s => s.at === planet.id && !s.mission && s.hp > 0) : [];
}

// Everything derived from a colony's buildings right now: power, crew, habitability, rates.
function derive(planet) {
  const col = planet.colony, T = PTYPES[planet.type], m = modsOf(col.owner);
  const docked = dockedAt(planet);
  const cargoN = Math.min(3, docked.filter(s => s.cls === 'cargo').length), minerN = Math.min(2, docked.filter(s => s.cls === 'miner').length);
  let supply = 0, demand = 0, crew = 0, housing = col.legacy ? 0 : CFG.basePop, plots = 0, storage = 0, turrets = 0, guards = 0;
  const hab = { housing: 0, food: 0, energy: 0, env: 0, tech: 0, infra: 0 };
  for (const b of col.buildings) {
    const L = levelOf(b), d = BUILD[b.kind];
    if (!L) continue;
    supply += (d.supply || 0) * CFG.powerPerGenerator * L * T.energy * (1 + (m.power || 0));
    if (d.flatSupply) supply += d.flatSupply * L;
    demand += (d.power || 0) * L;
    crew += (b.kind === 'mine' && m.autoMine ? 0 : (d.crew || 0)) * L;
    housing += (d.housing || 0) * L;
    plots += (d.plots ? d.plots + (m.plotsPerFarm || 0) : 0) * L;
    if (b.kind === 'storage') storage += L;
    if (d.defense) turrets += L;
    if (d.guard) guards += L;
    for (const [k, v] of Object.entries(d.hab || {})) hab[k] += v * L * (T.doubleHab === b.kind ? 2 : 1);
  }
  hab.env += m.hab || 0;
  const powerEff = demand ? Math.min(1, supply / demand) : 1;
  hab.energy = demand === 0 && supply === 0 ? 0 : powerEff >= 1 ? 6 + Math.min(4, (supply - demand) / 3) : -Math.round((1 - powerEff) * 20);
  const pop = col.pop;
  const crewEff = crew ? Math.min(1, pop / crew) : 1;
  if (pop >= housing - 0.01 && housing > CFG.basePop) hab.housing -= 2; // a bit crowded
  for (const k of Object.keys(hab)) hab[k] = Math.round(Math.min(CFG.habCaps[k] + (k === 'env' ? m.hab || 0 : 0), hab[k]));
  const habTotal = clamp(planet.habBase + Object.values(hab).reduce((a, b) => a + b, 0), 0, 100);
  const tier = tierFor(habTotal);
  const bonus = 1 + CFG.tiers[tier].bonus;
  const eff = powerEff * crewEff * bonus;
  const mineEff = powerEff * (m.autoMine ? 1 : crewEff) * bonus * (1 + (m.mineRate || 0)) * (1 + 0.25 * minerN);
  const rates = {}; // per hour
  for (const b of col.buildings) {
    const L = levelOf(b), d = BUILD[b.kind];
    if (!L) continue;
    if (b.kind === 'mine' && b.dep != null) {
      const dep = planet.deposits[b.dep];
      if (dep && L >= mineLevel(dep.res, m)) rates[dep.res] = (rates[dep.res] || 0) + MINE[dep.res].rate * dep.rich * L * mineEff * (T.mine[dep.res] || 1) * (RES[dep.res].rare ? 1 + (m.rareRate || 0) : 1);
    }
    if (d.supply) rates.energy = (rates.energy || 0) + CFG.energyPerGenerator * L * T.energy * crewEff * bonus * (1 + (m.power || 0));
    if (d.science) rates.science = (rates.science || 0) + d.science * L * eff * T.science;
    if (d.money) rates.money = (rates.money || 0) + CFG.marketPerLevel * L * eff * (1 + 0.05 * pop);
  }
  if (pop > 0) rates.money = (rates.money || 0) + pop * CFG.taxPerColonist * bonus; // colonist taxes
  const own = col.legacy && world.players[col.owner], trb = own && own.world && own.world.tribe;
  if (trb && trb.border && own.home === planet.id) { // the Inherited World: next to the tribe's land
    rates.food = (rates.food || 0) + CFG.world.tribe.borderFood;
    if (rates.money) rates.money *= 1 - CFG.world.tribe.borderTax;
  }
  for (const k of Object.keys(rates)) rates[k] = round(rates[k], 2);
  const cap = Math.round((CFG.bufferBase + storage * CFG.bufferPerStorage) * (1 + (m.storage || 0))) + 250 * cargoN;
  const caps = Object.fromEntries(RES_KEYS.map(k => [k, RES[k].rare ? Math.max(20, Math.round(cap * CFG.rareBufferFactor)) : cap]));
  const defense = Math.round(CFG.baseColonyDefense + turrets * CFG.turretDefense * (1 + (m.turret || 0)) + guards * CFG.shieldDefense + (m.planetDef || 0));
  return {
    supply: round(supply, 1), demand, powerEff: round(powerEff, 3), crew, crewEff: round(crewEff, 3), housing, plots, hab, habTotal, tier, rates, caps,
    slots: CFG.tiers[tier].slots, slotsUsed: col.buildings.length, farmLevel: maxFarm(col), defense, builders: builders(m), cargoN, minerN,
  };
}

// Advance a colony from col.t to t, splitting the time at each construction finish.
function settle(planet, t = now()) {
  const col = planet.colony;
  if (!col) return;
  for (let guard = 0; guard < 200 && col.t < t; guard++) {
    const next = col.buildings.filter(b => b.done && b.done > col.t && b.done <= t).sort((a, b) => a.done - b.done)[0];
    const end = next ? next.done : t;
    advance(planet, end - col.t);
    col.t = end;
    if (next) finish(planet, next);
  }
  for (const b of col.buildings) if (b.done && b.done <= col.t) finish(planet, b);
  col.t = Math.max(col.t, t);
}
function advance(planet, ms) {
  if (ms <= 0) return;
  const col = planet.colony, hrs = ms / H * CFG.speed;
  const d = derive(planet);
  const t0 = col.t, t1 = col.t + ms;
  const cons = (world.contracts || []).filter(c => c.status === 'active' && c.seller === col.owner && c.taxFrom < t1 && c.end > t0);
  for (const [k, v] of Object.entries(d.rates)) {
    let made = v * hrs;
    for (const c of cons) if (c.res === k && made > 0) { // the buyer's share of what was made inside the contract's paying window
      const frac = (Math.min(t1, c.end) - Math.max(t0, c.taxFrom)) / ms;
      const take = v * hrs * frac * c.share / 100;
      if (take <= 0) continue;
      made -= take; c.got = round((c.got || 0) + take, 3);
      const buyer = world.players[c.buyer];
      if (buyer) buyer.res[k] = round((buyer.res[k] || 0) + take, 3);
    }
    col.buf[k] = round(Math.min(d.caps[k], (col.buf[k] || 0) + made), 3);
  }
  const grow = CFG.popGrowthPerHour * Math.max(0.2, d.habTotal / 50) * hrs;
  col.pop = round(Math.min(d.housing, col.pop + grow), 3);
}
function finish(planet, b) {
  b.level++;
  b.done = null;
  const col = planet.colony, d = BUILD[b.kind];
  if (b.kind === 'farm') syncPlots(planet);
  if (b.kind === 'mine' && b.dep == null) b.dep = bestDeposit(planet, b);
  logTo(col.owner, d.icon, `${d.name} ${b.level > 1 ? `reached level ${b.level}` : 'finished'} on ${planet.name}.`);
}
function syncPlots(planet) {
  const col = planet.colony, m = modsOf(col.owner);
  const want = col.buildings.filter(b => b.kind === 'farm').reduce((a, b) => a + (BUILD.farm.plots + (m.plotsPerFarm || 0)) * levelOf(b), 0);
  while (col.plots.length < want) col.plots.push({ crop: null, planted: 0, ready: 0 });
  if (col.plots.length > want) col.plots.length = want;
}
function bestDeposit(planet, b) {
  const m = modsOf(planet.colony.owner);
  let best = null, score = -1;
  planet.deposits.forEach((d, i) => { if (levelOf(b) >= mineLevel(d.res, m)) { const s = MINE[d.res].rate * d.rich; if (s > score) { score = s; best = i; } } });
  return best;
}
function cropYield(planet, crop) {
  const c = CROPS[crop], T = PTYPES[planet.type], col = planet.colony, d = derive(planet), m = modsOf(col.owner);
  let mult = T.farm * (c.likes.includes(planet.type) ? 1.5 : 1) * (1 + CFG.tiers[d.tier].bonus) * (1 + 0.1 * (d.farmLevel - 1)) * (1 + (m.cropYield || 0));
  for (const [k, u] of Object.entries(FARM_UP)) if (col.farmUp.includes(k) && u.yield) mult *= 1 + u.yield;
  return Object.fromEntries(Object.entries(c.yield).map(([k, v]) => [k, Math.max(RES[k].rare ? 1 : 0, Math.round(v * mult))]));
}
function growMs(planet, crop) {
  let f = 1 + (modsOf(planet.colony.owner).cropTime || 0);
  for (const [k, u] of Object.entries(FARM_UP)) if (planet.colony.farmUp.includes(k) && u.grow) f *= 1 - u.grow;
  return Math.round(CROPS[crop].mins * 60000 * f / CFG.speed);
}
function cropLocked(planet, crop) {
  const c = CROPS[crop], col = planet.colony;
  if (c.only && !c.only.includes(planet.type)) return `Only grows on ${c.only.map(t => PTYPES[t].name).join(' or ')} planets.`;
  if (c.unlock.tech && !world.players[col.owner].tech.includes(c.unlock.tech)) return `Needs the ${TECH[c.unlock.tech].name} research.`;
  if (c.unlock.farm && maxFarm(col) < c.unlock.farm) return `Needs a level ${c.unlock.farm} Farming Station.`;
  if (c.unlock.tier && derive(planet).tier < c.unlock.tier) return `Needs a ${CFG.tiers[c.unlock.tier].name} colony.`;
  return null;
}
function newColony(planet, key, name, buildingKinds, pop) {
  const t0 = now();
  let n = 0;
  planet.colony = {
    owner: key, ownerName: name, founded: t0, t: t0, pop, nextB: 0, theme: 'day',
    buildings: buildingKinds.map(kind => ({ id: 'b' + (++n), kind, level: 1, done: null, started: t0, dep: null })),
    plots: [], buf: {}, farmUp: [],
  };
  planet.colony.nextB = n;
  syncPlots(planet);
  for (const b of planet.colony.buildings) if (b.kind === 'mine') b.dep = bestDeposit(planet, b);
}

// ---------- ships ----------
function shipStats(s, m) {
  const c = SHIPS[s.cls], lv = 1 + 0.15 * (s.lvl - 1);
  const st = {
    atk: round(c.atk * lv * (1 + (m.atk || 0)), 1), def: round(c.def * lv, 1), spd: round(c.spd * lv * (1 + (m.shipSpeed || 0)), 1),
    shd: round(c.shd * lv * (1 + (m.shd || 0)), 1), cargo: Math.round(c.cargo * lv * (1 + (m.cargo || 0))),
  };
  st.maxHp = Math.round(st.def * 10 + st.shd * 4);
  st.power = round((st.atk + st.def * 0.5 + st.shd * 0.5) * (c.alien || 1) * (1 + (m.alienAtk || 0)), 1);
  return st;
}
const travelMs = (d, spd) => Math.round((CFG.travelBaseMin + d / (Math.max(1, spd) * CFG.travelUnit)) * 60000 / CFG.speed);
function shipPos(s) {
  const at = world.planets[s.at];
  const ms = s.mission, t = now();
  if (!ms) return at ? { x: at.x, y: at.y } : null;
  const a = world.planets[ms.from] || at, b = world.planets[ms.to];
  if (!a || !b) return null;
  const lerp = (p, q, f) => ({ x: Math.round(p.x + (q.x - p.x) * f), y: Math.round(p.y + (q.y - p.y) * f) });
  if (t < ms.arrive) return lerp(a, b, clamp((t - ms.depart) / (ms.arrive - ms.depart), 0, 1));
  if (ms.back && t < ms.back) return lerp(b, a, clamp((t - ms.leave) / (ms.back - ms.leave), 0, 1));
  return { x: b.x, y: b.y };
}
function shipView(s, m) {
  const st = shipStats(s, m);
  return { id: s.id, cls: s.cls, name: s.name, lvl: s.lvl, hp: Math.floor(s.hp), paint: s.paint, at: s.at, mission: s.mission, stats: st, pos: shipPos(s) };
}
// passive repair while docked
function healShip(s, p, t) {
  if (!s.hpT) s.hpT = t;
  const st = shipStats(s, mods(p));
  if (!s.mission && s.hp < st.maxHp) {
    const at = world.planets[s.at];
    const rate = at && at.colony && at.colony.owner === s.owner && spaceportLevel(at) > 0 ? CFG.repairDockedPerHour : CFG.repairDockedPerHour / 10;
    s.hp = Math.min(st.maxHp, s.hp + st.maxHp * rate * (t - s.hpT) / H * CFG.speed);
  }
  s.hpT = t;
}

// Finish research, the shipyard and missions that came due for one player.
function settlePlayer(key, t = now()) {
  const p = world.players[key];
  if (!p) return;
  if (p.world && worldSettle(key, p, t)) save();
  if (p.research && p.research.done <= t) {
    const id = p.research.id;
    p.research = null;
    if (!p.tech.includes(id)) p.tech.push(id);
    logTo(key, TECH[id].icon, `Research finished: ${TECH[id].name}! ${TECH[id].desc}`);
    if (TECH[id].eff.plotsPerFarm) for (const cid of p.colonies) if (world.planets[cid] && world.planets[cid].colony) syncPlots(world.planets[cid]);
  }
  if (p.yard && p.yard.done <= t) {
    const y = p.yard;
    p.yard = null;
    const n = ++p.nextShip;
    const s = { id: 's' + n, cls: y.cls, name: `${SHIPS[y.cls].name} ${n}`, lvl: 1, hp: 1, hpT: t, at: y.at, owner: key, mission: null, paint: 'aqua' };
    s.hp = shipStats(s, mods(p)).maxHp;
    p.ships.push(s);
    st(p).shipsBuilt++;
    logTo(key, SHIPS[y.cls].icon, `Your new ${SHIPS[y.cls].name} is ready at ${world.planets[y.at] ? world.planets[y.at].name : 'the spaceport'}!`);
  }
  for (const s of [...p.ships]) {
    s.owner = key;
    healShip(s, p, t);
    const ms = s.mission;
    if (!ms) continue;
    if (!ms.arrived && ms.arrive <= t) { ms.arrived = true; arrive(p, key, s, ms); }
    if (s.mission && s.mission.back && s.mission.back <= t) { if (s.mission.type === 'tour') tourReturn(p, key, s, s.mission, t); s.mission = null; s.hpT = t; }
  }
}
function arrive(p, key, s, ms) {
  const target = world.planets[ms.to];
  if (ms.type === 'station') { s.at = ms.to; s.mission = null; logTo(key, SHIPS[s.cls].icon, `${s.name} arrived at ${target.name}.`); return; }
  if (ms.type === 'explore') {
    const m = mods(p), T = PTYPES[target.type];
    let loot = scaleAmt(T.loot, (0.7 + rand() * 0.6) * (1 + (m.exploreLoot || 0)));
    loot.science = (loot.science || 0) + Math.round(10 + rand() * 15);
    loot.money = Math.round(15 * (1 + (m.exploreLoot || 0)));
    let rare = '';
    if (rand() < 0.15 + (m.exploreRare || 0)) { const r = rand() < 0.5 ? 'alientech' : 'quantum'; loot[r] = (loot[r] || 0) + 1 + Math.floor(rand() * 2); rare = ' A rare find!'; }
    if (target.explored) {
      loot = scaleAmt(loot, 0.5);
      logTo(key, '🔭', `${s.name} reached ${target.name}, but ${target.discoveredBy || 'someone'} explored it first. Still found ${amtText(loot)}.`);
    } else {
      target.explored = true; target.discoveredBy = p.name; target.discoveredAt = now();
      st(p).discoveries++;
      logTo(key, '🔭', `${s.name} discovered ${target.name}, a ${T.name} planet! Found ${amtText(loot)}.${rare}`);
      broadcast(`🔭 discovered ${target.name}, a ${T.name} planet.`, p.name);
    }
    gain(p.res, loot);
    ms.loot = loot;
    return;
  }
  if (ms.type === 'colonize') {
    if (!target.colony && target.explored && !target.glass && p.colonies.length < maxColonies(p)) {
      newColony(target, key, p.name, ['dome'], 3);
      p.colonies.push(target.id);
      p.ships.splice(p.ships.indexOf(s), 1);
      logTo(key, '🏳️', `Your Colony Pod landed! ${target.name} is now your colony.`);
      broadcast(`🏳️ founded a new colony on ${target.name}.`, p.name);
    } else {
      logTo(key, '🏳️', `${s.name} couldn’t land on ${target.name} (${target.colony ? 'someone lives there now' : target.glass ? 'the Harrow glassed it' : 'you have too many colonies'}). It’s flying home.`);
    }
    return;
  }
  if (ms.type === 'tour') { tourArrive(p, key, s, ms, target); return; }
  // defend: nothing happens until the battle
}
// ---------- tourism (stage D) ----------
function tourPay(n, hostTier) {
  const T = CFG.tour;
  return { fare: n * T.farePer, spend: Math.round(n * T.spendPer * (1 + T.tierBonus * (hostTier || 0))) };
}
function tourArrive(p, key, s, ms, target) {
  const col = target && target.colony, T = CFG.tour, today = dayKey();
  if (!col || col.owner === key) { ms.leave = now(); logTo(key, '🛳️', `${s.name} found nobody to visit at ${target ? target.name : 'that planet'} and is flying the tourists home.`); return; }
  settle(target);
  const host = world.players[col.owner], d = derive(target), pay = tourPay(ms.tourists, d.tier);
  if (!p.tourPay || p.tourPay.day !== today) p.tourPay = { day: today, trips: 0 };
  const paid = p.tourPay.trips < T.paidTrips;
  if (paid) p.tourPay.trips++;
  const fare = paid ? { money: pay.fare } : {};
  gain(p.res, fare);
  let spend = {};
  if (host) {
    if (!host.tourHost || host.tourHost.day !== today) host.tourHost = { day: today, got: 0 };
    const m = Math.max(0, Math.min(pay.spend, T.hostDailyCap - host.tourHost.got));
    host.tourHost.got += m;
    if (m) spend = { money: m };
    gain(host.res, spend);
    st(host).tourists = (st(host).tourists || 0) + ms.tourists;
  }
  st(p).tours = (st(p).tours || 0) + 1;
  ms.fare = fare.money || 0; ms.spend = spend.money || 0; ms.hostName = col.ownerName;
  logTo(key, '🛳️', `${s.name} landed on ${target.name} with ${ms.tourists} of your colonists on holiday. ${paid ? 'Fares: ' + amtText(fare) + '.' : 'No fares today (you already ran ' + T.paidTrips + ' paid tours).'} They fly home in ${T.stayMin} minutes.`);
  logTo(col.owner, '🛳️', `${ms.tourists} tourists from ${p.name}’s colony arrived on ${target.name}! ${spend.money ? 'They spent ' + amtText(spend) + '.' : 'They loved it, but your tourist takings are maxed for today.'}`);
  notify(col.owner, 'civ', { kind: 'tourists', planet: target.id });
  broadcast(`🛳️ ${ms.tourists} tourists landed on ${col.ownerName}’s colony ${target.name}.`, p.name);
}
// tourists going home (or lost, if their colony is gone)
function tourReturn(p, key, s, ms, t) {
  if (ms.returned) return; ms.returned = true;
  const home = world.planets[ms.home];
  if (home && home.colony && home.colony.owner === key) {
    settle(home, t);
    const room = Math.max(0, derive(home).housing - home.colony.pop), back = Math.min(ms.tourists, room);
    home.colony.pop = round(home.colony.pop + back, 3);
    logTo(key, '🛳️', `${s.name} brought ${back} happy tourists home to ${home.name}.${back < ms.tourists ? ' ' + (ms.tourists - back) + ' found no room and moved away.' : ''}`);
  } else logTo(key, '🛳️', `${s.name} came back, but its tourists’ home colony is gone. They settled somewhere else.`);
}
function toursAt(planetId) {
  const out = [], t = now();
  for (const p of Object.values(world.players)) for (const s of p.ships) {
    const ms = s.mission;
    if (ms && ms.type === 'tour' && ms.to === planetId && ms.arrived && t < ms.leave) out.push({ owner: p.name, n: ms.tourists, leave: ms.leave });
  }
  return out;
}

// ---------- aliens ----------
function devOf(col) { return col.buildings.reduce((a, b) => a + b.level, 0); }
function activeInvasion(planetId) { return world.invasions.find(i => i.planet === planetId && i.status === 'coming'); }
function spawnInvasion(planet, factionKey) {
  const col = planet.colony, dev = devOf(col), m = modsOf(col.owner);
  const fk = factionKey || pickW(Object.entries(FACTIONS).filter(([, f]) => dev >= f.minDev).map(([k, f]) => [k, f.likes.includes(planet.type) ? 3 : 1]));
  const f = FACTIONS[fk];
  const t = now();
  const inv = {
    id: 'i' + (world.nextId++), planet: planet.id, faction: fk, owner: col.owner,
    strength: Math.round(f.base * (1 + 0.05 * dev) * (0.85 + rand() * 0.3)),
    spawn: t, hitAt: t + Math.round(CFG.invasionWarnMin * 60000 * (1 + (m.warn || 0)) / CFG.speed), status: 'coming',
  };
  world.invasions.push(inv);
  col.lastInv = t;
  const mins = Math.round((inv.hitAt - t) / 60000);
  logTo(col.owner, f.icon, `${f.name} inbound to ${planet.name}! Contact in ${mins} minutes. Strength about ${inv.strength}; your defense is ${defensePower(inv).total}. If they break through they will take supplies, kill colonists and wreck buildings. Station ships or call for help.`, true);
  notify(col.owner, 'civ', { kind: 'invasion', inv: invasionView(inv) });
  broadcast(`🚨 ${f.icon} ${f.name} inbound to ${planet.name}. Contact in ${mins} min; send ships from the Star Map to help.`, col.ownerName);
  save();
  return inv;
}
// Ships that will fight: the owner's docked combat ships plus ships sent to defend in time.
function defenders(inv) {
  const list = [];
  for (const [key, p] of Object.entries(world.players)) {
    for (const s of p.ships) {
      if (!SHIPS[s.cls].combat || s.hp <= 0) continue;
      const home = s.at === inv.planet && !s.mission; // the owner's ships, and fighting ships friends parked there
      const sent = s.mission && s.mission.type === 'defend' && s.mission.inv === inv.id && s.mission.arrive <= inv.hitAt;
      if (home || sent) list.push({ key, p, s });
    }
  }
  return list;
}
function defensePower(inv) {
  const planet = world.planets[inv.planet];
  const base = planet && planet.colony ? derive(planet).defense : 0;
  let ships = 0;
  for (const { p, s } of defenders(inv)) { const st = shipStats(s, mods(p)); ships += st.power * (0.5 + 0.5 * s.hp / st.maxHp); }
  return { base, ships: Math.round(ships), total: Math.round(base + ships) };
}
function invasionView(inv) {
  const pl = world.planets[inv.planet], f = FACTIONS[inv.faction];
  return { id: inv.id, planet: inv.planet, planetName: pl ? pl.name : '?', owner: pl && pl.colony ? pl.colony.ownerName : '?', ownerKey: inv.owner, faction: inv.faction, name: f.name, icon: f.icon, strength: inv.strength, hitAt: inv.hitAt, spawn: inv.spawn, status: inv.status, wipeRisk: !!(pl && world.players[inv.owner] && world.players[inv.owner].home !== inv.planet), defense: defensePower(inv), helpers: [...new Set(defenders(inv).filter(d => d.key !== inv.owner).map(d => d.p.name))] };
}
function resolveInvasion(inv) {
  const planet = world.planets[inv.planet];
  inv.status = 'done';
  if (!planet || !planet.colony) return;
  settle(planet, inv.hitAt);
  const f = FACTIONS[inv.faction], owner = world.players[inv.owner], m = mods(owner);
  const ds = defenders(inv), dp = defensePower(inv);
  const defRoll = Math.round(dp.total * (0.85 + rand() * 0.3)), alienRoll = Math.round(inv.strength * (0.85 + rand() * 0.3));
  const won = defRoll >= alienRoll;
  inv.won = won;
  // Survival rules: ships take real damage and a ship at 0 health after a lost battle is destroyed.
  const severity = won ? 0 : clamp((alienRoll - defRoll) / Math.max(1, alienRoll), 0.05, 1);
  const mercy = t => t - (owner.seen || 0) >= CFG.mercyHours * H; // owner away: softer raid, no wipe-out
  const away = mercy(inv.hitAt);
  const shipsOut = [], destroyed = [];
  for (const { key, p, s } of ds) {
    const sst = shipStats(s, mods(p));
    const dmg = Math.round(sst.maxHp * clamp(inv.strength / Math.max(1, dp.total), 0.15, 1.6) * (won ? 0.3 : 0.7) * (0.6 + rand() * 0.6));
    s.hp = Math.max(0, s.hp - dmg);
    if (won && s.hp < 1) s.hp = 1; // a won battle never costs a ship
    const lostShip = !won && s.hp <= 0;
    shipsOut.push({ owner: p.name, name: s.name, cls: s.cls, dmg, hp: Math.floor(s.hp), maxHp: sst.maxHp, destroyed: lostShip });
    if (lostShip) { p.ships.splice(p.ships.indexOf(s), 1); destroyed.push({ key, s }); continue; }
    if (s.mission && s.mission.type === 'defend') { // fly home
      const from = world.planets[s.mission.from];
      s.mission.leave = inv.hitAt;
      s.mission.back = inv.hitAt + (from ? travelMs(dist(from, planet), sst.spd) : 0);
    }
  }
  const helpers = [...new Set(ds.filter(d => d.key !== inv.owner).map(d => d.key))];
  const report = { id: inv.id, ts: inv.hitAt, planet: planet.name, planetId: planet.id, owner: planet.colony.ownerName, faction: inv.faction, strength: inv.strength, base: dp.base, shipPower: dp.ships, defRoll, alienRoll, won, ships: shipsOut, helpers: helpers.map(k => world.players[k].name) };
  if (won) {
    const scale = inv.strength / f.base;
    const loot = scaleAmt(f.reward, scale);
    loot.money = Math.round(25 * scale);
    gain(owner.res, loot);
    st(owner).wins++;
    const bub = Math.min(40, 10 + Math.round(inv.strength / 5));
    award(inv.owner, bub);
    report.loot = loot; report.bubbles = bub;
    let trophy = !owner.trophies[inv.faction] || rand() < 0.35;
    if (trophy) owner.trophies[inv.faction] = (owner.trophies[inv.faction] || 0) + 1;
    report.trophy = trophy;
    for (const k of helpers) {
      const hp = world.players[k], hl = scaleAmt(f.reward, scale * 0.5);
      gain(hp.res, hl); award(k, 10); st(hp).helped++;
      const ht = rand() < 0.25 || !hp.trophies[inv.faction];
      if (ht) hp.trophies[inv.faction] = (hp.trophies[inv.faction] || 0) + 1;
      addReport(k, { ...report, loot: hl, bubbles: 10, trophy: ht, helped: true });
      logTo(k, '🛡️', `You helped ${planet.colony.ownerName} hold ${planet.name} against the ${f.name}. Got ${amtText(hl)} and 🫧 10 Bubbles${ht ? ', and a trophy' : ''}.`, true);
    }
    addReport(inv.owner, report);
    logTo(inv.owner, '🛡️', `${planet.name} held against the ${f.name}. (${defRoll} vs ${alienRoll}) Salvage: ${amtText(loot)} and 🫧 ${bub} Bubbles${trophy ? ', plus a trophy' : ''}. Repair your ships before the next wave.`, true);
    broadcast(`🛡️ ${planet.name} held against the ${f.name}.${helpers.length ? ` ${helpers.map(k => world.players[k].name).join(', ')} fought alongside.` : ''}`, planet.colony.ownerName);
  } else {
    const col = planet.colony, lost = {}, isHome = owner.home === planet.id;
    const soft = (m.fortify ? 0.5 : 1) * (away ? 0.5 : 1), sev = severity * (away ? 0.5 : 1);
    report.severity = Math.round(severity * 100); report.mercy = away;
    // 1) supplies stolen
    const capAmt = CFG.raidStealCap[0] + inv.strength * CFG.raidStealCap[1];
    for (const r of f.steals) {
      let want = Math.min(capAmt, (col.buf[r] || 0) + (owner.res[r] || 0) * CFG.raidWalletShare) * (0.5 + 0.5 * severity) * soft;
      const fromBuf = Math.min(col.buf[r] || 0, want); col.buf[r] = round((col.buf[r] || 0) - fromBuf, 3); want -= fromBuf;
      const fromWallet = Math.min(owner.res[r] || 0, want); owner.res[r] = round((owner.res[r] || 0) - fromWallet, 3);
      if (fromBuf + fromWallet >= 1) lost[r] = Math.round(fromBuf + fromWallet);
    }
    report.lost = lost;
    // 2) would they wipe the colony out? only undefended, one-sided raids on an outpost whose owner was around recently
    const wipe = !isHome && !ds.length && !away && severity >= CFG.wipeSeverity;
    if (wipe) {
      report.wiped = true; report.killed = Math.round(col.pop);
      for (const s of [...owner.ships]) {
        if (s.at !== planet.id) continue;
        if (!s.mission) { owner.ships.splice(owner.ships.indexOf(s), 1); destroyed.push({ key: inv.owner, s }); continue; }
        s.at = owner.home; if (s.mission.from === planet.id) s.mission.from = owner.home;
      }
      if (owner.yard && owner.yard.at === planet.id) { gain(owner.res, scaleAmt(SHIPS[owner.yard.cls].cost, 0.5)); owner.yard = null; }
      planet.colony = null;
      owner.colonies = owner.colonies.filter(id => id !== planet.id);
    } else {
      // 3) colonists killed
      const killed = Math.min(Math.max(0, col.pop - 1), Math.floor(col.pop * (CFG.raidPopLoss[0] + CFG.raidPopLoss[1] * sev) * (m.fortify ? 0.5 : 1)));
      col.pop = round(col.pop - killed, 3);
      report.killed = killed;
      // 4) buildings knocked down a level (outposts can lose them entirely; the home always keeps level 1)
      const hits = Math.max(1, Math.round(CFG.raidBuildingHits * sev * (m.fortify ? 0.5 : 1)));
      const damaged = [];
      for (let i = 0; i < hits; i++) {
        const pool = col.buildings.filter(b => !b.done && b.level >= (isHome ? 2 : 1));
        if (!pool.length) break;
        // defenses get hit first
        const d = pool.filter(b => BUILD[b.kind].defense || BUILD[b.kind].guard);
        const from = d.length && rand() < 0.5 ? d : pool;
        const b = from[Math.floor(rand() * from.length)] || pool[0];
        b.level -= 1;
        damaged.push({ name: BUILD[b.kind].name, icon: BUILD[b.kind].icon, level: b.level });
        if (b.level <= 0) col.buildings.splice(col.buildings.indexOf(b), 1);
      }
      report.damaged = damaged;
      syncPlots(planet);
      // 5) unarmed ships docked here can be caught on the pad
      for (const s of [...owner.ships]) {
        if (s.at !== planet.id || s.mission || SHIPS[s.cls].combat) continue;
        if (rand() < 0.5 * sev) { owner.ships.splice(owner.ships.indexOf(s), 1); destroyed.push({ key: inv.owner, s }); }
      }
    }
    report.shipsLost = destroyed.map(d => ({ owner: world.players[d.key].name, name: d.s.name, cls: d.s.cls }));
    addReport(inv.owner, report);
    for (const k of helpers) {
      const mine = destroyed.filter(d => d.key === k).map(d => d.s.name);
      addReport(k, { ...report, helped: true });
      logTo(k, '💥', `The ${f.name} broke through at ${planet.name}.${mine.length ? ` Lost: ${mine.join(', ')}.` : ' Your surviving ships are limping home.'}`, true);
    }
    const parts = [];
    if (Object.keys(lost).length) parts.push(`took ${amtText(lost)}`);
    if (report.killed) parts.push(`killed ${report.killed} colonist${report.killed === 1 ? '' : 's'}`);
    if (report.damaged && report.damaged.length) parts.push(`wrecked ${report.damaged.length} building level${report.damaged.length === 1 ? '' : 's'}`);
    const ownLost = destroyed.filter(d => d.key === inv.owner);
    if (ownLost.length) parts.push(`destroyed ${ownLost.length} ship${ownLost.length === 1 ? '' : 's'}`);
    if (wipe) {
      logTo(inv.owner, '☠️', `${planet.name} has fallen. The ${f.name} overran the undefended colony (${defRoll} vs ${alienRoll}). Nothing is left but the planet; you can settle it again with a Colony Pod.`, true);
      broadcast(`☠️ ${planet.name} was wiped out by the ${f.name}.`, col.ownerName);
    } else {
      logTo(inv.owner, f.icon, `The ${f.name} broke through at ${planet.name} (${defRoll} vs ${alienRoll}) and ${parts.join(', ') || 'found little to take'}.${away ? ' You were away, so the damage was limited.' : ''} Rebuild and harden your defenses: turrets, shields, Defenders.`, true);
      broadcast(`${f.icon} The ${f.name} raided ${planet.name}. They will be back.`, col.ownerName);
    }
  }
  notify(inv.owner, 'civ', { kind: 'battle', report });
  for (const k of helpers) notify(k, 'civ', { kind: 'battle', report });
}
function addReport(key, r) {
  const p = world.players[key];
  p.reports.unshift(r);
  p.reports.length = Math.min(p.reports.length, CFG.reportsMax);
}
function resolveDue(t = now()) {
  let changed = false;
  for (const inv of world.invasions) if (inv.status === 'coming' && inv.hitAt <= t) { resolveInvasion(inv); changed = true; }
  const before = world.invasions.length;
  world.invasions = world.invasions.filter(i => i.status === 'coming' || t - i.hitAt < 24 * H);
  return changed || before !== world.invasions.length;
}

// ---------- social: shop cosmetics, quests, daily crates, trading, cheers, galaxy events ----------
// Cosmetics never change how the game plays. Bubbles only buy looks.
const COSMETICS = {
  'sky:candy': { kind: 'sky', name: 'Cotton Candy Sky', icon: '🍭', price: 120, desc: 'Pink and blue swirls over your colony.' },
  'sky:sakura': { kind: 'sky', name: 'Petal Breeze Sky', icon: '🌸', price: 150, desc: 'A soft spring sky with drifting petals.' },
  'sky:galaxy': { kind: 'sky', name: 'Galaxy Sky', icon: '🌌', price: 200, desc: 'Swirling purple nebulas, day and night.' },
  'paint:rainbow': { kind: 'paint', name: 'Rainbow Paint', icon: '🌈', price: 150, desc: 'Every color at once, for any ship.' },
  'paint:gold': { kind: 'paint', name: 'Gold Paint', icon: '🥇', price: 200, desc: 'Shiny! For ships that mean business.' },
  'paint:galaxy': { kind: 'paint', name: 'Galaxy Paint', icon: '🌌', price: 180, desc: 'Deep purple with a starry shine.' },
  'hat:party': { kind: 'hat', name: 'Party Hats', icon: '🥳', price: 80, desc: 'Every colonist gets a party hat.' },
  'hat:flower': { kind: 'hat', name: 'Flower Crowns', icon: '🌼', price: 80, desc: 'Daisy crowns for the whole colony.' },
  'hat:cowboy': { kind: 'hat', name: 'Space Cowboy Hats', icon: '🤠', price: 120, desc: 'Yee-haw, in zero gravity.' },
  'hat:crown': { kind: 'hat', name: 'Tiny Crowns', icon: '👑', price: 160, desc: 'Royalty, every last one of them.' },
  'flag:heart': { kind: 'flag', name: 'Heart Flag', icon: '💖', price: 60, desc: 'A flag for your colony and your map tag.' },
  'flag:star': { kind: 'flag', name: 'Star Flag', icon: '⭐', price: 60, desc: 'A flag for your colony and your map tag.' },
  'flag:moon': { kind: 'flag', name: 'Moon Flag', icon: '🌙', price: 60, desc: 'A flag for your colony and your map tag.' },
  'flag:paw': { kind: 'flag', name: 'Paw Flag', icon: '🐾', price: 60, desc: 'A flag for your colony and your map tag.' },
  // earned in co-op events, not sold
  'flag:lantern': { kind: 'flag', name: 'Star Lantern Flag', icon: '🏮', desc: 'Earned by helping light the Great Star Lantern.' },
  'hat:helmet': { kind: 'hat', name: 'Mothership Buster Helmets', icon: '⛑️', desc: 'Earned by helping bring down the Harrower Mothership.' },
};
const EVENTS = {
  festival: { name: 'Harvest Festival', icon: '🌾', desc: 'Crops come out 30% bigger everywhere!', hours: 4, eff: { cropYield: 0.3 } },
  meteor: { name: 'Meteor Shower', icon: '☄️', desc: 'Explorers bring back 60% more, and rare finds are likelier.', hours: 4, eff: { exploreLoot: 0.6, exploreRare: 0.15 } },
  orerush: { name: 'Comet Ore Rush', icon: '🌠', desc: 'Mines dig 30% faster everywhere.', hours: 4, eff: { mineRate: 0.3 } },
  drive: { name: 'Star Lantern Drive', icon: '🏮', desc: 'Everyone chips in resources to light the Great Star Lantern. Reach the goal together and every helper gets Bubbles, a reward crate and the Lantern flag.', hours: 8, coop: true },
  mothership: { name: 'Harrower Mothership', icon: '🛸', desc: 'A Harrower mothership has entered the galaxy and is stripping it bare. Send fighting ships to strike it together. Bring it down in time and every pilot gets Bubbles, salvage and Buster helmets.', hours: 6, coop: true },
};
// small thank-yous for finishing a tutorial chapter (once each)
const TUTORIAL = { basics: { food: 40, metal: 40 }, build: { metal: 60, minerals: 40 }, farm: { food: 60 }, collect: { energy: 40, metal: 40 }, hab: { minerals: 60 }, research: { science: 30 }, ships: { metal: 80, energy: 40 }, hub: { food: 50, metal: 50 } };
const EV_POINTS = { food: 1, energy: 1, metal: 1, minerals: 1, science: 2, crystal: 6, titanium: 6, quantum: 25, alientech: 40 };
const QUESTS = [
  { id: 'found', icon: '🚀', name: 'Land your first colony', reward: { metal: 60, food: 60 }, test: p => !!p.home },
  { id: 'harvest', icon: '🌾', name: 'Harvest a crop', reward: { food: 80, energy: 40 }, test: p => st(p).harvests >= 1 },
  { id: 'research', icon: '🧪', name: 'Finish your first research', reward: { science: 40 }, test: p => p.tech.length >= 1 },
  { id: 'cozy', icon: '🏘️', name: 'Make a colony Settled (habitability 40)', reward: { metal: 150, minerals: 100 }, bubbles: 10, test: p => bestTier(p) >= 1 },
  { id: 'spaceport', icon: '🛰️', name: 'Build a Spaceport', reward: { metal: 120, energy: 60 }, test: p => fleetCap(p) > CFG.fleetBase },
  { id: 'ship', icon: '🚀', name: 'Build your first ship', reward: { metal: 80, energy: 60 }, test: p => st(p).shipsBuilt >= 1 || p.ships.length >= 1 },
  { id: 'explore', icon: '🔭', name: 'Discover a planet', reward: { science: 40, crystal: 10 }, bubbles: 10, test: p => st(p).discoveries >= 1 },
  { id: 'cheer', icon: '💖', name: 'Cheer for a friend’s colony', reward: { food: 60, science: 10 }, test: p => st(p).cheers >= 1 },
  { id: 'trade', icon: '🤝', name: 'Trade with someone or send a gift', reward: { metal: 80, minerals: 80 }, test: p => st(p).trades >= 1 },
  { id: 'colony2', icon: '🏳️', name: 'Settle a second colony', reward: { food: 200, metal: 200 }, bubbles: 20, test: p => p.colonies.length >= 2 },
  { id: 'defend', icon: '🛡️', name: 'Repel an alien raid', reward: { metal: 150, energy: 100 }, bubbles: 10, test: p => st(p).wins >= 1 },
  { id: 'helper', icon: '🤗', name: 'Help defend a friend’s colony', reward: { titanium: 10, science: 40 }, bubbles: 10, test: p => st(p).helped >= 1 },
  { id: 'event', icon: '🌟', name: 'Help in a co-op galaxy event', reward: { science: 60 }, bubbles: 10, test: p => st(p).events >= 1 },
  { id: 'thriving', icon: '🌈', name: 'Make a colony Thriving (habitability 65)', reward: { crystal: 25, titanium: 20 }, bubbles: 20, test: p => bestTier(p) >= 2 },
  { id: 'tech10', icon: '🎓', name: 'Finish 10 researches', reward: { quantum: 3, science: 100 }, bubbles: 20, test: p => p.tech.length >= 10 },
];
function st(p) { return (p.stats = p.stats || { harvests: 0, shipsBuilt: 0, discoveries: 0, wins: 0, helped: 0, trades: 0, cheers: 0, events: 0 }); }
function bestTier(p) {
  let t = 0;
  for (const id of p.colonies) { const pl = world.planets[id]; if (pl && pl.colony) { settle(pl); t = Math.max(t, derive(pl).tier); } }
  return t;
}
function dayKey(t = now()) { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function dailyReward(streak) {
  const s = clamp(streak, 1, 7);
  const r = { food: 80 + 20 * s, metal: 80 + 20 * s, energy: 50 + 10 * s, minerals: 50 + 10 * s, science: 10 * s, money: 15 + 5 * s };
  if (s >= 4) r.crystal = 5 * (s - 3);
  if (streak % 7 === 0) r.quantum = 1;
  return r;
}
function nextStreak(p, t = now()) {
  const y = dayKey(t - 24 * H);
  return p.daily && p.daily.day === y ? p.daily.streak + 1 : 1;
}
function cleanAmt(o) {
  if (!o || typeof o !== 'object') return {};
  const out = {};
  for (const [k, v] of Object.entries(o)) {
    if (!has(RES, k)) return null;
    const n = Math.floor(Number(v));
    if (!Number.isFinite(n) || n < 0 || n > 100000) return null;
    if (n > 0) out[k] = n;
  }
  return out;
}
function activePlayers(t = now()) { return Object.entries(world.players).filter(([, p]) => p.home && t - (p.seen || 0) < CFG.invasionActiveDays * 24 * H).map(([k]) => k); }
function activeEvent(t = now()) { const e = world && world.event; return e && e.status === 'on' && e.end > t ? e : null; }
function settleAll(t = now()) { for (const p of Object.values(world.planets)) if (p.colony) settle(p, t); }
function addNews(text) {
  if (!world) return;
  world.news = world.news || [];
  world.news.unshift({ ts: now(), text });
  world.news.length = Math.min(world.news.length, 25);
}
function startEvent(kind) {
  const t = now(), E = EVENTS[kind], n = Math.max(1, activePlayers(t).length);
  settleAll(t); // bonuses only count from now on
  world.nextEv = (world.nextEv || 0) + 1;
  world.event = { id: 'e' + world.nextEv, kind, start: t, end: t + Math.round(E.hours * H / CFG.speed), status: 'on', goal: kind === 'drive' ? 2000 + 1500 * n : kind === 'mothership' ? 250 + 300 * n : 0, progress: 0, contrib: {}, attacked: [] };
  broadcast(`${E.icon} Galaxy event: ${E.name}! ${E.desc} Open the 🌟 Hub in Star Colonies.`);
  for (const k of Object.keys(world.players)) notify(k, 'civ', { kind: 'event', event: eventView(k) });
  save();
  return world.event;
}
function finishEvent(success) {
  const ev = world.event, E = EVENTS[ev.kind], t = now();
  if (!ev || ev.status !== 'on') return;
  settleAll(Math.min(t, ev.end));
  ev.status = 'done'; ev.success = !!success; ev.ended = Math.min(t, ev.end);
  const helpers = Object.keys(ev.contrib);
  if (E.coop) {
    for (const k of helpers) {
      const p = world.players[k];
      if (!p) continue;
      const c = ev.contrib[k];
      if (success) {
        st(p).events++;
        let loot, bub;
        if (ev.kind === 'drive') { loot = { science: 40 + Math.round(c / 20), crystal: 10, quantum: 1, money: 40 }; bub = 10 + Math.min(20, Math.round(c / 100)); }
        else { loot = { metal: 150, crystal: 15, alientech: 1 + (c >= 100 ? 1 : 0), money: 60 }; bub = 10 + Math.min(25, Math.round(c / 15)); }
        gain(p.res, loot); award(k, bub);
        const cos = ev.kind === 'drive' ? 'flag:lantern' : 'hat:helmet';
        const newCos = !p.cosmetics.includes(cos);
        if (newCos) p.cosmetics.push(cos);
        logTo(k, E.icon, `${E.name} complete! Thanks for helping. You got ${amtText(loot)}, 🫧 ${bub} Bubbles${newCos ? ` and the ${COSMETICS[cos].name}` : ''}.`, true);
      } else {
        const loot = { science: 15 };
        gain(p.res, loot);
        logTo(k, E.icon, `${E.name} ended before the goal (${Math.floor(ev.progress)}/${ev.goal}). Thanks for trying! Here’s ${amtText(loot)}.`);
      }
    }
    broadcast(success ? `${E.icon} The galaxy did it! ${ev.kind === 'drive' ? 'The Great Star Lantern is shining' : 'The Harrower Mothership is wreckage'}, thanks to ${helpers.map(k => world.players[k].name).join(', ')}.`
      : `${E.icon} ${E.name} is over. The galaxy got ${Math.round(ev.progress / ev.goal * 100)}% of the way there.`);
  } else broadcast(`${E.icon} The ${E.name} is over. Thanks for playing!`);
  world.lastEvent = { kind: ev.kind, success: ev.success, ended: ev.ended, helpers: helpers.map(k => world.players[k] && world.players[k].name).filter(Boolean) };
  world.nextEventAt = t + Math.round((CFG.eventGapHours[0] + rand() * (CFG.eventGapHours[1] - CFG.eventGapHours[0])) * H / CFG.speed);
  for (const k of Object.keys(world.players)) notify(k, 'civ', { kind: 'event', event: null });
}
function eventView(key) {
  const ev = activeEvent();
  if (!ev) return null;
  const E = EVENTS[ev.kind];
  return { id: ev.id, kind: ev.kind, name: E.name, icon: E.icon, desc: E.desc, coop: !!E.coop, start: ev.start, end: ev.end, goal: ev.goal, progress: Math.floor(ev.progress), mine: Math.floor(ev.contrib[key] || 0), helpers: Object.keys(ev.contrib).length, attacked: ev.attacked };
}
function tradeView(tr, key) { return { id: tr.id, fromName: tr.fromName, toName: tr.toName || null, give: tr.give, want: tr.want, note: tr.note, made: tr.made, expires: tr.expires, mine: tr.from === key, forMe: tr.to === key }; }
function contractView(c, key) { return { id: c.id, buyerName: c.buyerName, sellerName: c.sellerName || null, toName: c.toName || null, pay: c.pay, res: c.res, share: c.share, hours: c.hours, status: c.status, made: c.made, expires: c.expires, start: c.start || null, taxFrom: c.taxFrom || null, end: c.end || null, got: Math.floor(c.got || 0), cancelReq: !!c.cancelReq, cancelled: !!c.cancelled, mine: c.buyer === key, selling: c.seller === key, forMe: c.status === 'open' && c.to === key }; }
function contractsFor(key) { return world.contracts.filter(c => c.buyer === key || c.seller === key || (c.status === 'open' && (!c.to || c.to === key))).map(c => contractView(c, key)); }
const soldShare = (key, res) => world.contracts.filter(c => c.status === 'active' && c.seller === key && c.res === res).reduce((a, c) => a + c.share, 0);
function tradesFor(key) { return world.trades.filter(tr => !tr.to || tr.to === key || tr.from === key).map(tr => tradeView(tr, key)); }
function leaders() {
  return Object.values(world.players).filter(p => p.home).map(p => {
    let dev = 0, cheers = 0;
    for (const id of p.colonies) { const pl = world.planets[id]; if (pl && pl.colony) { dev += devOf(pl.colony); cheers += pl.colony.cheers || 0; } }
    return { name: p.name, dev, colonies: p.colonies.length, tech: p.tech.length, trophies: Object.values(p.trophies).reduce((a, b) => a + b, 0), discoveries: st(p).discoveries, cheers };
  }).sort((a, b) => b.dev - a.dev || b.tech - a.tech).slice(0, 20);
}
function hubView(key) {
  const p = world.players[key], today = dayKey();
  const opened = !!p.daily && p.daily.day === today;
  return {
    daily: { opened, streak: opened ? p.daily.streak : nextStreak(p), reward: dailyReward(opened ? p.daily.streak + 1 : nextStreak(p)) },
    quests: QUESTS.map(q => ({ id: q.id, icon: q.icon, name: q.name, reward: q.reward, bubbles: q.bubbles || 0, done: !!q.test(p), claimed: p.quests.includes(q.id) })),
    trades: tradesFor(key), contracts: contractsFor(key), event: eventView(key), lastEvent: world.lastEvent || null, nextEventAt: world.nextEventAt || null,
    leaders: leaders(), news: world.news || [], cosmetics: p.cosmetics,
    players: Object.entries(world.players).filter(([k, x]) => k !== key && x.home).map(([, x]) => x.name).sort(),
  };
}

// ---------- views ----------
function colonyView(planet, viewerKey) {
  settle(planet);
  const col = planet.colony, own = col.owner === viewerKey;
  const d = derive(planet);
  const inv = activeInvasion(planet.id);
  const v = {
    planet: planetView(planet, viewerKey), own, owner: col.ownerName, ownerKey: col.owner, founded: col.founded, theme: col.theme || 'day',
    pop: round(col.pop, 2), buildings: col.buildings.map(b => ({ id: b.id, kind: b.kind, level: b.level, done: b.done, started: b.started, dep: b.dep ?? null })),
    plots: col.plots.map(p => ({ crop: p.crop, planted: p.planted, ready: p.ready })), farmUp: col.farmUp, derived: d, t: col.t,
    docked: dockedAt(planet).map(s => ({ id: s.id, cls: s.cls, name: s.name, paint: s.paint })),
    invasion: inv ? invasionView(inv) : null,
    trophies: (world.players[col.owner] || {}).trophies || {},
    cheers: col.cheers || 0, hat: col.hat || null, flag: col.flag || null, ownerPres: presLoc(col.owner) === planet.id && !(walkers[planet.id] || {})[col.owner] ? presOf(world.players[col.owner]) : null, ownerHere: presLoc(col.owner) === planet.id, walkers: walkersAt(planet.id, viewerKey), tourists: toursAt(planet.id),
    cheered: !!viewerKey && !!world.players[viewerKey] && (world.players[viewerKey].cheered || {})[planet.id] === dayKey(),
  };
  if (col.crew) v.crew = col.crew.map(c => ({ name: c.name, trait: c.known ? c.trait : null, traitName: c.known ? (TRAITS[c.trait] || {}).name : null }));
  if (own) {
    v.buf = col.buf;
    v.yields = Object.fromEntries(Object.keys(CROPS).map(k => [k, { yield: cropYield(planet, k), ms: growMs(planet, k), locked: cropLocked(planet, k) }]));
    v.buildMs = Object.fromEntries(Object.keys(BUILD).filter(k => !BUILD[k].hidden).map(k => [k, [1, 2, 3, 4, 5].map(L => buildMs(k, L, modsOf(viewerKey)))]));
  }
  return v;
}
// who is walking around which colony right now (memory only, not saved): planetId -> { key: { name, pres, f, d, t } }
const walkers = {};
const emoteAt = {}; // key -> last emote time (memory)
const WALK_TTL = 30000; // a visitor who stops pinging for this long has left
function walkersAt(pid, except) {
  const m = walkers[pid]; if (!m) return [];
  const t = now();
  for (const [k, w] of Object.entries(m)) if (t - w.t > WALK_TTL) delete m[k];
  if (!Object.keys(m).length) { delete walkers[pid]; return []; }
  return Object.entries(m).filter(([k]) => k !== except).map(([k, w]) => ({ id: k, name: w.name, pres: w.pres, f: w.f, d: w.d, wave: w.wave || 0 }));
}
function pushWalkers(pid, skip) { // the owner and every visitor there sees everyone else
  const pl = world.planets[pid], to = new Set([pl && pl.colony && pl.colony.owner, ...Object.keys(walkers[pid] || {})]);
  const ownerHere = !!(pl && pl.colony && presLoc(pl.colony.owner) === pid);
  for (const k of to) if (k && k !== skip) notify(k, 'civ', { kind: 'walkers', planet: pid, list: walkersAt(pid, k), ownerHere });
}
const lastAt = {}; // key -> own colony the president last walked (memory)
// where a president is right now: the colony they are walking, else the own colony they last walked, else their home
function presLoc(k) {
  const t = now();
  for (const [id, m] of Object.entries(walkers)) if (m[k] && t - m[k].t <= WALK_TTL) return id;
  const p = world.players[k], la = lastAt[k], pl = la && world.planets[la];
  if (pl && pl.colony && pl.colony.owner === k) return la;
  return p ? p.home : null;
}
function visitView(p, planetId) {
  const v = (p.visits || {})[planetId], pay = p.visitPay && p.visitPay.day === dayKey() ? p.visitPay.got : 0;
  return { greeted: !!(v && v.greeted), paidToday: pay, share: CFG.visit.greetShare };
}
// a player's Money per hour right now: colony taxes + markets, plus Money contracts coming in, minus the ones going out
function moneyPerHour(k) {
  const rateOf = k2 => { let m = 0; for (const id of (world.players[k2] || {}).colonies || []) { const pl = world.planets[id]; if (pl && pl.colony) m += derive(pl).rates.money || 0; } return m; };
  const t = now(); let m = rateOf(k);
  for (const c of world.contracts || []) if (c.res === 'money' && c.status === 'active' && c.end > t && t >= (c.taxFrom || 0)) {
    const flow = rateOf(c.seller) * c.share / 100;
    if (c.buyer === k) m += flow; if (c.seller === k) m -= flow;
  }
  return Math.max(0, m);
}
function planetView(p, viewerKey) {
  const known = p.explored || (p.colony && p.colony.owner === viewerKey);
  const v = { id: p.id, sys: p.sys, x: p.x, y: p.y, size: p.size, hue: p.hue, ring: p.ring, moon: p.moon, explored: !!known, home: p.home };
  if (!known) { if (viewerKey && modsOf(viewerKey).detect) v.type = p.type; return v; }
  Object.assign(v, { name: p.name, type: p.type, deposits: p.deposits, habBase: p.habBase, discoveredBy: p.discoveredBy });
  if (p.colony) {
    settle(p);
    const d = derive(p);
    Object.assign(v, { owner: p.colony.ownerName, ownerKey: p.colony.owner, mine: p.colony.owner === viewerKey, flag: p.colony.flag || null, hab: d.habTotal, tier: d.tier, pop: Math.floor(p.colony.pop), dev: devOf(p.colony) });
  }
  const inv = activeInvasion(p.id);
  if (inv) v.invasion = { id: inv.id, faction: inv.faction, hitAt: inv.hitAt };
  if (p.glass) v.glass = { by: p.glass.by, colony: p.glass.colony, at: p.glass.at };
  return v;
}
function playerView(key) {
  const p = world.players[key], m = mods(p);
  return {
    res: p.res, home: p.home, colonies: p.colonies, log: p.log, tech: p.tech, research: p.research, yard: p.yard,
    ships: p.ships.map(s => shipView(s, m)), reports: p.reports, trophies: p.trophies, mods: m,
    maxColonies: maxColonies(p), fleetCap: fleetCap(p), seen: p.seen, protectedUntil: (p.made || 0) + Math.round(CFG.newPlayerShieldHours * H / CFG.speed),
    cosmetics: p.cosmetics, tut: p.tut, pres: { ...presOf(p), owned: p.pres.owned }, event: eventView(key), dailyReady: !!p.home && !(p.daily && p.daily.day === dayKey()),
    questsReady: QUESTS.filter(q => !p.quests.includes(q.id) && q.test(p)).length,
    invasions: world.invasions.filter(i => i.status === 'coming').map(invasionView),
    legacy: legacyView(p),
  };
}
const STATIC = {
  CFG: { tiers: CFG.tiers, maxLevel: CFG.maxLevel, costGrowth: CFG.costGrowth, timeGrowth: CFG.timeGrowth, builders: CFG.builders, speed: CFG.speed, tour: CFG.tour, demolishRefund: CFG.demolishRefund, exploreRange: CFG.exploreRange, travelBaseMin: CFG.travelBaseMin, travelUnit: CFG.travelUnit, repairCostPerHp: CFG.repairCostPerHp, repairMoneyPerHp: CFG.repairMoneyPerHp, rushPerMin: CFG.rushPerMin, rushMin: CFG.rushMin, shipUpgradeGrowth: CFG.shipUpgradeGrowth, turretDefense: CFG.turretDefense },
  RES, PTYPES, MINE, RICH, BUILD, CROPS, FARM_UP, THEMES, BRANCHES, TIER_COST, TECH, SHIPS, PAINTS, FACTIONS,
  COSMETICS, EVENTS, EV_POINTS, TUTORIAL, PRES: { parts: PRES_PARTS, prices: CFG.presPrices }, giftsPerDay: CFG.giftsPerDay, maxTrades: CFG.maxTrades, tradeHours: CFG.tradeHours,
  contract: { graceMin: CFG.contractGraceMin, minShare: CFG.contractMinShare, maxShare: CFG.contractMaxShare, maxTotal: CFG.contractMaxTotal, minHours: CFG.contractMinHours, maxHours: CFG.contractMaxHours },
};


// ===================== the Legacy Journey (stage 1: the rules) =====================
// A player who never accepts the offer is never written to: legOf() reads defaults without saving them,
// so an old save stays byte-for-byte the same (tests/civ-legacy-migrate-test.js).
const LEG0 = Object.freeze({ gen: 0, stage: null });
const legOf = p => (p && p.legacy) || LEG0;
// when the Harrow comes for this player: everyone with a home before world.harrow.at gets it then; later players the day after their first
function harrowDue(p) {
  const h = world.harrow && world.harrow.at;
  if (!h || !p.home || legOf(p).gen) return null;
  if ((p.made || 0) < h) return h;
  const d = new Date(p.made);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
}
const legacyDue = p => { const d = harrowDue(p); return d != null && now() >= d; };
function legacyView(p) {
  const L = legOf(p), v = { gen: L.gen, stage: L.stage, due: legacyDue(p), at: harrowDue(p) };
  if (!L.gen) return v;
  v.crew = (L.crew || []).map(c => c.name);
  if (p.world) v.tier = CFG.world.tiers[p.world.tier];
  if (L.memorial) v.memorial = { at: L.memorial.at, colonies: L.memorial.colonies.map(c => c.name), lost: L.memorial.lostCount };
  if (L.stage === 'cryo') v.survey = (L.survey || []).map(id => world.planets[id]).filter(Boolean).map(pl => ({ ...planetView(pl, null), system: world.galaxies[pl.gal].systems[pl.sys].name, band: world.galaxies[pl.gal].systems[pl.sys].band }));
  return v;
}
// Citizens. The live game only counts colonists, so a colony's people are named from its planet id when they are needed.
// Nothing about them is saved until some of them board.
const FIRST = ['Ada', 'Bram', 'Cleo', 'Dov', 'Esme', 'Finn', 'Greta', 'Hal', 'Iris', 'Jory', 'Kit', 'Lena', 'Milo', 'Nell', 'Oren', 'Pia', 'Quill', 'Rosa', 'Sol', 'Tova', 'Ugo', 'Vera', 'Wren', 'Xan', 'Yara', 'Zed', 'Ansel', 'Bea', 'Cass', 'Dara', 'Eli', 'Fern', 'Gus', 'Hana', 'Ivo', 'June'];
const LAST = ['Abara', 'Brightwater', 'Castell', 'Dunmore', 'Ekwe', 'Farrow', 'Gale', 'Holm', 'Ishida', 'Juno', 'Kestrel', 'Lark', 'Moreau', 'Nakai', 'Okafor', 'Pell', 'Quint', 'Rook', 'Sato', 'Teague', 'Underhill', 'Vance', 'Wilde', 'Yoon'];
const TRAITS = {
  green: { name: 'Green Thumb', desc: 'Grew up on a farm deck.' }, spark: { name: 'Sparky', desc: 'Can fix any generator.' },
  digger: { name: 'Digger', desc: 'Happiest underground.' }, cheer: { name: 'Cheerful', desc: 'Keeps everyone going.' },
  brave: { name: 'Steady Nerves', desc: 'Was there for the raids.' }, quiet: { name: 'Quiet', desc: 'Says little, sees a lot.' },
  sharp: { name: 'Sharp Eyes', desc: 'Spots things others miss.' }, builder: { name: 'Builder', desc: 'Raised half the old domes.' },
};
function hashStr(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
function citizensOf(pl, all = false) {
  const col = pl.colony, n = Math.max(1, Math.floor(col.pop)), r = rng(hashStr(pl.id + ':' + col.founded)), keys = Object.keys(TRAITS);
  const out = [];
  for (let i = 0; i < (all ? n : Math.min(n, CFG.legacy.candidates)); i++) out.push({ id: pl.id + '-' + i, name: FIRST[Math.floor(r() * FIRST.length)] + ' ' + LAST[Math.floor(r() * LAST.length)], trait: keys[Math.floor(r() * keys.length)], colony: pl.name });
  return out;
}
const ownColonies = p => p.colonies.map(id => world.planets[id]).filter(pl => pl && pl.colony && pl.colony.owner === Object.keys(world.players).find(k => world.players[k] === p));
function legacyOffer(key, p) {
  const cols = ownColonies(p);
  for (const pl of cols) settle(pl);
  return {
    crew: CFG.legacy.crew, crate: CFG.legacy.startRes,
    colonies: cols.map(pl => ({ id: pl.id, name: pl.name, pop: Math.floor(pl.colony.pop) })),
    citizens: cols.flatMap(pl => citizensOf(pl)).map(c => ({ id: c.id, name: c.name, colony: c.colony })), // traits stay unknown for now
  };
}
// The new galaxy: 24 systems in three bands round a centre, generated once for everyone who makes the crossing.
const NEW_SYS = ['Lantern', 'Sable Gate', 'Brightwell', 'Morrow', 'Kestrel Deep', 'Halcyon', 'Tidewater', 'Farlight', 'Quietus', 'Emberline', 'Selene Fold', 'Wayfarer', 'Thistle', 'Ossory', 'Larkspur', 'Hollow Bell', 'Saltmarsh', 'Vesper', 'Cinder Reach', 'Amberlee', 'Northlight', 'Glasswing', 'Driftwood', 'Last Harbour'];
function genGalaxy(gen) {
  world.galaxies = world.galaxies || {};
  if (world.galaxies[gen]) return world.galaxies[gen];
  const seed = (world.seed ^ Math.imul(gen, 0x9e3779b1)) >>> 0, r = rng(seed), G = { gen, seed, made: now(), systems: [], nextId: 1 };
  world.galaxies[gen] = G;
  const names = [...NEW_SYS].sort(() => r() - 0.5), cx = 1500, cy = 1350;
  for (const band of CFG.legacy.bands) {
    const off = r() * Math.PI * 2;
    for (let i = 0; i < band.n; i++) {
      const a = off + i * Math.PI * 2 / band.n + (r() - 0.5) * 0.35, rr = band.r + (r() - 0.5) * 140;
      G.systems.push({ id: G.systems.length, name: names[G.systems.length % names.length], band: band.id, x: Math.round(cx + Math.cos(a) * rr), y: Math.round(cy + Math.sin(a) * rr * 0.82), star: STAR_COLORS[Math.floor(r() * STAR_COLORS.length)] });
    }
  }
  const types = Object.keys(PTYPES), gentle = types.filter(t => PTYPES[t].home);
  for (const s of G.systems) {
    const n = CFG.legacy.bodies[0] + Math.floor(r() * (CFG.legacy.bodies[1] - CFG.legacy.bodies[0] + 1));
    for (let k = 0; k < n; k++) { const pool = s.band === 'home' ? gentle : types; newPlanet(r, { type: pool[Math.floor(r() * pool.length)], sys: s.id, slot: k, gal: gen }); }
  }
  return G;
}
// three unclaimed worlds in the Home Cluster, varied types where possible; more are surveyed if the cluster fills up
function surveyFor(key, gen) {
  const G = genGalaxy(gen), taken = new Set();
  for (const p of Object.values(world.players)) if (p.legacy && p.legacy.stage === 'cryo') for (const id of p.legacy.survey || []) taken.add(id);
  const homeSys = G.systems.filter(s => s.band === 'home').map(s => s.id);
  const free = Object.values(world.planets).filter(pl => pl.gal === gen && homeSys.includes(pl.sys) && !pl.colony && !taken.has(pl.id) && PTYPES[pl.type].home);
  const r = rng(hashStr(key + ':' + now())), pick = [], seen = new Set();
  free.sort(() => r() - 0.5);
  for (const pl of free) if (pick.length < CFG.legacy.survey && !seen.has(pl.type)) { pick.push(pl); seen.add(pl.type); }
  for (const pl of free) if (pick.length < CFG.legacy.survey && !pick.includes(pl)) pick.push(pl);
  const gentle = Object.keys(PTYPES).filter(t => PTYPES[t].home);
  while (pick.length < CFG.legacy.survey) {
    const sys = homeSys[Math.floor(r() * homeSys.length)], slot = Object.values(world.planets).filter(pl => pl.gal === gen && pl.sys === sys).length;
    pick.push(newPlanet(r, { type: gentle[Math.floor(r() * gentle.length)], sys, slot, gal: gen }));
  }
  for (const pl of pick) {
    pl.explored = true; pl.discoveredBy = pl.discoveredBy || 'Legacy Ship survey';
    for (const res of ['metal', 'minerals']) if (!pl.deposits.some(d => d.res === res)) pl.deposits.unshift({ res, rich: 1 }); // like the old home worlds
    pl.deposits = pl.deposits.slice(0, 4);
  }
  return pick.map(pl => pl.id);
}
// The Harrow takes everything the player built. Other players' things are put right: their offers to this player come back,
// contracts end the way an agreed cancel ends them, ships flying to defend a glassed colony turn round.
function glassWorlds(key, p, t) {
  const mem = { at: t, gen: legOf(p).gen, colonies: [], lost: [], lostCount: 0, trophies: p.trophies, stats: { ...st(p) }, tech: p.tech.length, ships: p.ships.length, cosmetics: p.cosmetics };
  for (const pl of ownColonies(p)) {
    settle(pl, t);
    const pop = Math.floor(pl.colony.pop), dev = devOf(pl.colony);
    mem.colonies.push({ id: pl.id, name: pl.name, type: pl.type, pop, dev });
    for (const c of citizensOf(pl, true)) { if (p.legacy.crew.some(x => x.id === c.id)) continue; mem.lostCount++; if (mem.lost.length < CFG.legacy.memorialNames) mem.lost.push(c.name); }
    pl.glass = { at: t, by: p.name, owner: key, colony: pl.name, pop, dev };
    pl.colony = null;
    delete walkers[pl.id];
    for (const inv of world.invasions) if (inv.planet === pl.id && inv.status === 'coming') {
      inv.status = 'done'; inv.glassed = true;
      for (const [k2, p2] of Object.entries(world.players)) for (const s of p2.ships) if (s.mission && s.mission.type === 'defend' && s.mission.inv === inv.id && !s.mission.back) {
        s.mission.leave = Math.max(t, s.mission.arrive); s.mission.back = s.mission.leave + (s.mission.arrive - s.mission.depart);
        if (k2 !== key) logTo(k2, '🛡️', `${s.name} turned back: there is nothing left to defend at ${pl.name}.`);
      }
    }
  }
  for (const tr of [...world.trades]) {
    if (tr.from === key) world.trades.splice(world.trades.indexOf(tr), 1);
    else if (tr.to === key) { world.trades.splice(world.trades.indexOf(tr), 1); const q = world.players[tr.from]; if (q) { gain(q.res, tr.give); logTo(tr.from, '🤝', `${p.name} is gone, so your offer to them came back: ${amtText(tr.give)}.`); } }
  }
  for (const c of [...world.contracts]) {
    if (c.status === 'open' && c.buyer === key) world.contracts.splice(world.contracts.indexOf(c), 1);
    else if (c.status === 'open' && c.to === key) { world.contracts.splice(world.contracts.indexOf(c), 1); const q = world.players[c.buyer]; if (q) { gain(q.res, c.pay); logTo(c.buyer, '📜', `${p.name} is gone, so your contract offer came back: ${amtText(c.pay)}.`); } }
    else if (c.status === 'active' && (c.buyer === key || c.seller === key)) {
      const sp = world.players[c.seller];
      if (sp && c.taxFrom <= t) for (const id of sp.colonies) if (world.planets[id] && world.planets[id].colony) settle(world.planets[id], Math.min(t, c.end));
      c.end = t; c.status = 'done'; c.cancelled = true;
      const other = c.buyer === key ? c.seller : c.buyer;
      logTo(other, '📜', `Your contract with ${p.name} has ended: their worlds are gone.`, true);
    }
  }
  delete lastAt[key];
  p.colonies = []; p.home = null; p.ships = []; p.yard = null; p.research = null; p.tech = []; p.trophies = {}; p.reports = []; p.cosmetics = []; p.stats = null; st(p);
  p.res = Object.fromEntries(RES_KEYS.map(k => [k, 0]));
  return mem;
}
function legacyBoard(key, p, body) {
  if (!legacyDue(p)) return err('The Legacy Ship isn’t here for you.');
  const pool = ownColonies(p).flatMap(pl => (settle(pl), citizensOf(pl)));
  const want = Math.min(CFG.legacy.crew, pool.length);
  const ids = Array.isArray(body.citizens) ? [...new Set(body.citizens.map(String))] : [];
  if (ids.length !== want) return err(`Choose ${want} citizens to come with you.`);
  const crew = ids.map(id => pool.find(c => c.id === id));
  if (crew.some(c => !c)) return err('One of those citizens isn’t yours to choose.');
  const t = now(), gen = legOf(p).gen + 1;
  p.legacy = { ...legOf(p), crew: crew.map(c => ({ id: c.id, name: c.name, trait: c.trait, from: c.colony })) };
  const oldNames = ownColonies(p).map(pl => pl.name);
  const mem = glassWorlds(key, p, t);
  genGalaxy(gen);
  Object.assign(p.legacy, { gen, stage: 'cryo', from: gen - 1, boarded: t, memorial: mem, survey: surveyFor(key, gen) });
  logTo(key, '🚀', `The Legacy Ship cleared the system with ${crew.map(c => c.name).join(', ')} in cryo. Behind it, the Harrow glassed ${oldNames.join(', ')}.`, true);
  broadcast(`left the galaxy on the Legacy Ship. The Harrow glassed ${oldNames.join(', ')}.`, p.name);
  save();
  return { me: playerView(key), glassing: { colonies: oldNames, lost: mem.lostCount, crew: crew.map(c => c.name) } };
}
function legacyLand(key, p, body) {
  const L = legOf(p);
  if (L.stage !== 'cryo') return err('You aren’t aboard the Legacy Ship.');
  const pl = (L.survey || []).includes(String(body.planet || '')) ? world.planets[String(body.planet)] : null;
  if (!pl) return err('Choose one of the surveyed worlds.');
  if (pl.colony) return err('Someone landed there first. Choose another world.');
  const nm = clean(body.name, 20);
  if (nm) pl.name = nm;
  newColony(pl, key, p.name, ['hulk'], L.crew.length);
  pl.colony.legacy = L.gen;
  pl.colony.crew = L.crew.map(c => ({ name: c.name, trait: c.trait, from: c.from, known: false }));
  pl.discoveredBy = p.name;
  p.home = pl.id; p.colonies = [pl.id];
  p.res = Object.fromEntries(RES_KEYS.map(k => [k, CFG.legacy.startRes[k] || 0]));
  Object.assign(p.legacy, { stage: 'landed', landed: now(), survey: null });
  logTo(key, '🌱', `Landfall on ${pl.name}. ${L.crew.length} colonists, one crate of supplies, and the hulk of the ship that brought you.`);
  broadcast(`🌱 the Legacy Ship came down on ${pl.name}, in a new galaxy.`, p.name);
  save();
  return ok(key, pl);
}

// ===================== the Inherited World, demo part A =====================
// The planet a Legacy player landed on: generated from a seed by public/worldgen.js (the same code paints it on the page).
// Saved per player in p.world: the seed, the landing spot, the scored settlement sites, which ones you explored or hold,
// explorers on the way, and your settlement tier. Players who never landed never get one.
const AeroWorld = require('./public/worldgen.js');
const wrapDu = (a, b) => { const d = Math.abs(a - b) % 1; return d > 0.5 ? 1 - d : d; };
const wdist = (a, b) => Math.hypot(wrapDu(a.u, b.u), (a.v - b.v) * 0.5); // v spans half as far as u on a 2:1 map
function makeWorld(p) {
  const seed = (hashStr(p.home + ':' + (p.legacy && p.legacy.landed)) % 900000) + 1000;
  const g = AeroWorld.generate(seed, CFG.world.genWidth);
  const caps = g.caps;
  // land well inland (the page paints at a finer size, so a coastal pixel here can be sea there), and away from the tribes
  const inland = s => { const x = Math.round(s.u * g.W), y = Math.round(s.v * g.H); for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy; if (yy < 0 || yy >= g.H || !g.isLand[yy * g.W + ((x + dx + g.W) % g.W)]) return false; } return true; };
  const good = new Set(['strand', 'scrub', 'steppe', 'rust', 'deepw', 'bone']); // warm, mid-latitude ground: never the caps
  let best = null, bs = -1;
  g.sites.forEach((s, i) => {
    if (!good.has(s.biome) || s.v < 0.28 || s.v > 0.72 || !inland(s)) return;
    const near = Math.min(...caps.map(c => wdist(s, c)));
    const sc = Math.min(near, 0.12) + s.q * 0.08;
    if (sc > bs) { bs = sc; best = i; }
  });
  if (best == null) best = 0; // never seen on real seeds (150+ candidates each), but never crash on one
  const sites = g.sites.map(s => ({ u: round(s.u, 4), v: round(s.v, 4), q: s.q, b: s.biome }));
  const home = sites[best];
  sites.splice(best, 1);
  let tcap = caps[0], td = 9;
  for (const c of caps) { const d = wdist(c, home); if (d < td) { td = d; tcap = c; } }
  return { seed, landing: { u: home.u, v: home.v, b: home.b }, sites, explored: [], claimed: [], explorers: [], tier: 0, townAt: null, nextE: 0, tcap: tcap ? { u: round(tcap.u, 4), v: round(tcap.v, 4) } : null };
}
const isLanded = p => legOf(p).stage === 'landed' && p.home && world.planets[p.home] && world.planets[p.home].colony;
function worldOf(p) {
  if (!isLanded(p)) return null;
  if (!p.world) p.world = makeWorld(p);
  return p.world;
}
const finished = b => b.kind !== 'hulk' && (!b.done || b.done <= now());
function worldPower(p) {
  const C = CFG.world, w = p.world, col = world.planets[p.home].colony;
  const levels = col.buildings.filter(finished).reduce((a, b) => a + b.level, 0);
  const pw = C.power0 + C.powerPerPop * col.pop + C.powerPerLevel * levels + C.powerPerClaim * w.claimed.length;
  return round(pw * (w.tier >= 1 ? C.townPower : 1), 3);
}
const worldReach = p => AeroWorld.reach(worldPower(p));
function townChecks(p) {
  const T = CFG.world.town, w = p.world, col = world.planets[p.home].colony, done = col.buildings.filter(finished);
  return [
    { id: 'pop', text: `${T.pop} colonists`, have: Math.floor(col.pop), need: T.pop, ok: col.pop >= T.pop - 0.001 },
    ...T.needs.map(k => ({ id: k, text: `${/^[AEIOU]/.test(BUILD[k].name) ? 'an' : 'a'} ${BUILD[k].name}`, have: done.some(b => b.kind === k) ? 1 : 0, need: 1, ok: done.some(b => b.kind === k) })),
    { id: 'buildings', text: `${T.buildings} finished buildings`, have: done.length, need: T.buildings, ok: done.length >= T.buildings },
    { id: 'claims', text: `${T.claims} explored site held`, have: w.claimed.length, need: T.claims, ok: w.claimed.length >= T.claims },
  ];
}
function siteFind(w, i) { // what an explorer brings back from a site: the same every time for the same world
  const r = mulberry(w.seed * 31 + i), [lo, hi] = CFG.world.finds;
  const k = ['food', 'metal', 'minerals'][Math.floor(r() * 3)];
  return { [k]: lo + Math.floor(r() * (hi - lo + 1)) };
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seeCircles(p) {
  const C = CFG.world, w = p.world;
  return [{ u: w.landing.u, v: w.landing.v, r: round(C.seeHome + 2.5 * worldReach(p), 4) }, ...w.explored.map(i => ({ u: w.sites[i].u, v: w.sites[i].v, r: C.seeSite }))];
}
const seen = (p, s) => seeCircles(p).some(c => wdist(s, c) <= c.r);
function worldSettle(key, p, t = now()) {
  const w = p.world;
  if (!w || !isLanded(p)) return false;
  let changed = false;
  for (const e of w.explorers.filter(x => x.at <= t)) {
    w.explorers = w.explorers.filter(x => x !== e);
    const s = w.sites[e.site];
    if (!w.explored.includes(e.site)) w.explored.push(e.site);
    const find = siteFind(w, e.site);
    gain(p.res, find);
    let held = false;
    if (!w.claimed.includes(e.site) && wdist(s, w.landing) <= CFG.world.claimReach * worldReach(p)) { w.claimed.push(e.site); held = true; }
    logTo(key, '🧭', `Your explorer reached a ${BIOME_NAME[s.b] || s.b} site and found ${amtText(find)}.${held ? ' It is close enough to hold: your claim grows.' : ' It is too far from home to hold, but you can see more of the land now.'}`, true);
    changed = true;
  }
  if (w.tier === 0 && townChecks(p).every(c => c.ok)) {
    w.tier = 1; w.townAt = t;
    const nm = world.planets[p.home].name;
    logTo(key, '🏘️', `${nm} is a ${CFG.world.tiers[1]} now. Your claim reaches further, and you can send a second explorer.`, true);
    broadcast(`🏘️ ${nm} grew from bare bones into a ${CFG.world.tiers[1]}.`, p.name);
    changed = true;
  }
  if (tribeSettle(key, p, t)) changed = true;
  return changed;
}
const BIOME_NAME = { strand: 'shoreline', salt: 'salt flat', bone: 'bone desert', scrub: 'scrubland', steppe: 'steppe', rust: 'rust forest', deepw: 'deepwood', taiga: 'dark forest', tundra: 'tundra', rock: 'highland', glass: 'glassland', shoal: 'lakeside' };
const explorerMs = d => Math.round((CFG.world.explorerBaseMin + CFG.world.explorerMinPerTenth * d * 10) * 60000 / CFG.speed);
function worldView(key, p) {
  const C = CFG.world, w = p.world, pw = worldPower(p), reach = AeroWorld.reach(pw), t = now();
  const sites = [];
  w.sites.forEach((s, i) => {
    if (!seen(p, s)) return;
    const d = wdist(s, w.landing);
    sites.push({ i, u: s.u, v: s.v, q: s.q, b: s.b, name: BIOME_NAME[s.b] || s.b, explored: w.explored.includes(i), held: w.claimed.includes(i), out: w.explorers.some(e => e.site === i), tribe: !!(w.tribe && w.tribe.towns.includes(i)), dist: round(d, 4), mins: Math.round(explorerMs(d) / 60000 * 10) / 10, holdable: d <= C.claimReach * reach });
  });
  return {
    seed: w.seed, landing: w.landing, name: world.planets[p.home].name, tier: w.tier, tierName: C.tiers[w.tier], nextTier: C.tiers[w.tier + 1] || null, tiers: C.tiers,
    townAt: w.townAt, power: pw, reach: round(reach, 4), claimReach: round(C.claimReach * reach, 4), see: seeCircles(p),
    claims: w.claimed.map(i => ({ u: w.sites[i].u, v: w.sites[i].v, r: round(reach * 0.55, 4) })),
    sites, explorers: w.explorers.map(e => ({ id: e.id, site: e.site, sent: e.sent, at: e.at, u: w.sites[e.site].u, v: w.sites[e.site].v })),
    slots: C.explorers[Math.min(w.tier, C.explorers.length - 1)], cost: C.explorerCost,
    checks: w.tier === 0 ? townChecks(p) : null, now: t, tribe: tribeView(key, p),
  };
}
function worldExplore(key, p, body) {
  const w = worldOf(p);
  if (!w) return err('Your people have not landed on a world yet.');
  const i = Number(body.site);
  if (!Number.isInteger(i) || i < 0 || i >= w.sites.length) return err('Pick a site on the map.');
  const s = w.sites[i];
  if (w.tribe && w.tribe.towns.includes(i)) return err(`The ${CFG.world.tribe.name} live there.`);
  if (!seen(p, s)) return err('You can’t see that far yet. Explore closer sites first.');
  if (w.explored.includes(i)) return err('Your people have already been there.');
  if (w.explorers.some(e => e.site === i)) return err('An explorer is already on the way there.');
  if (w.explorers.length >= CFG.world.explorers[Math.min(w.tier, CFG.world.explorers.length - 1)]) return err(w.tier ? 'All your explorers are out.' : 'Your one explorer is out. A Small Town can send two.');
  if (!canPay(p.res, CFG.world.explorerCost)) return err(`An explorer needs ${amtText(CFG.world.explorerCost)}.`);
  pay(p.res, CFG.world.explorerCost);
  const t = now();
  w.explorers.push({ id: 'e' + (++w.nextE), site: i, sent: t, at: t + explorerMs(wdist(s, w.landing)) });
  save();
  return { me: playerView(key), world: worldView(key, p) };
}

// ===================== the Inherited World, demo part B: one tribe =====================
// The Hesh Collective (WORLD-PLAN §6): a river-delta republic, reed and silt, no chiefs; starts at Age 2 and climbs briskly.
// Saved in p.world.tribe. They live at the nearest capital on the planet and grow on their own (power compounds, and they found
// towns at the scored sites, spreading toward the best land near you). A scout watches early; otherwise they ignore you until
// you are a Small Town or hold a site (§12.4). Then a delegation comes: a gift, a demand and a threat, and your answers set the
// opening standing (§10). After that: trade, gifts, tribute demands, and border raids when standing is low.
// Bordering them (§6): +Food from the delta, and some of your colonists pay their dues to the commune instead of your tax.
const TRIBE_CONTACT = [
  { kind: 'gift', text: 'Three of them come down the ridge path. There is no chief among them, they say: the commune speaks through three mouths. The first sets down reed baskets of smoked delta fish.',
    picks: [
      { text: 'Accept with thanks', get: { food: 30 }, mod: ['c-gift', 'Accepted their gift', 8] },
      { text: 'Accept, and give Metal back', pay: { metal: 20 }, get: { food: 30 }, mod: ['c-gift', 'Exchanged gifts at first meeting', 14] },
      { text: 'Refuse it', mod: ['c-gift', 'Refused their gift', -6] },
    ] },
  { kind: 'demand', text: 'The second speaks for the reed beds west of your landing, which feed the commune. They ask you to leave them uncut, and for 25 Metal as a sign that you mean it.',
    picks: [
      { text: 'Give the Metal and promise', pay: { metal: 25 }, mod: ['c-demand', 'Met their first demand', 10] },
      { text: 'Promise, but keep the Metal', mod: ['c-demand', 'Promised, paid nothing', 2] },
      { text: 'Refuse', mod: ['c-demand', 'Refused their first demand', -12] },
    ] },
  { kind: 'threat', text: 'The third says it plainly: if your machines foul the river, the Collective will come and take them apart.',
    picks: [
      { text: 'We will respect the river', mod: ['c-threat', 'Promised to respect the river', 5] },
      { text: 'Say nothing', mod: null },
      { text: 'Answer with a threat of your own', mod: ['c-threat', 'Threatened them back', -15] },
    ] },
];
const TRIBE_TIERS = [1.2, 4, 14, 48]; // power -> the owner's settlement ladder (same cut points as the concept map)
const TRIBE_AGES = ['Stone', 'Settlement', 'Forge', 'Engine', 'Grid', 'Atomic', 'Orbital'];
const tribeAge = pw => clamp(Math.round(Math.log(Math.max(pw, 0.08)) / Math.log(1.9)), 0, 6);
const tribeTier = pw => TRIBE_TIERS.filter(x => pw >= x).length;
const wMs = min => Math.round(min * 60000 / CFG.speed);
function tribeOf(p, t = now()) {
  const w = p.world;
  if (!w) return null;
  if (w.tribe) return w.tribe;
  const T = CFG.world.tribe;
  let cap = w.tcap, best = 9;
  if (!cap) { // worlds saved before part B: find the nearest capital once
    const g = AeroWorld.generate(w.seed, CFG.world.genWidth);
    for (const c of g.caps) { const d = wdist(c, w.landing); if (d < best) { best = d; cap = c; } }
  }
  w.tribe = {
    cap: { u: round(cap.u, 4), v: round(cap.v, 4) }, born: t, towns: [], nextTown: t + wMs(T.townMin),
    scoutAt: t + wMs(T.scoutMin), scouted: false, noticedAt: null, contact: null, mods: [],
    border: false, bordered: false, tribute: null, nTribute: 0, nextTribute: null, grudgeAt: null, raid: null, nextRaid: 0, trades: [],
  };
  return w.tribe;
}
function tribePower(tr, t = now()) {
  const T = CFG.world.tribe;
  return round(Math.min(T.powerMax, T.power0 * Math.exp(T.growPerHour * Math.max(0, t - tr.born) / H * CFG.speed)), 3);
}
const modVal = (m, t) => m.h ? m.val * Math.max(0, 1 - (t - m.at) / (m.h * H / CFG.speed)) : m.val;
function tribeReasons(tr, t = now()) {
  const T = CFG.world.tribe, out = [];
  const alien = T.alien * Math.max(0, 1 - (t - tr.born) / (T.alienHours * H / CFG.speed));
  if (Math.round(alien)) out.push({ id: 'alien', text: 'You are alien to them', val: Math.round(alien) });
  for (const m of tr.mods) { const v = Math.round(modVal(m, t)); if (v) out.push({ id: m.id, text: m.text, val: v }); }
  return out;
}
const tribeStanding = (tr, t = now()) => clamp(tribeReasons(tr, t).reduce((a, r) => a + r.val, 0), -100, 100);
function tribeMod(tr, id, text, val, h = 24, cap = 40) { // one line per reason: a repeat adds to it (up to the cap) and restarts its fade
  const t = now(), m = tr.mods.find(x => x.id === id);
  if (m) { m.val = clamp(Math.round(modVal(m, t)) + val, -cap, cap); m.text = text; m.at = t; m.h = h; }
  else tr.mods.push({ id, text, val, at: t, h });
  tr.mods = tr.mods.filter(x => !x.h || modVal(x, t) !== 0);
}
const tribeSpots = (w, tr) => [{ ...tr.cap, cap: true }, ...tr.towns.map(i => ({ u: w.sites[i].u, v: w.sites[i].v }))];
function tribeBorder(p) {
  const T = CFG.world.tribe, w = p.world, tr = w.tribe;
  return tribeSpots(w, tr).some(s => wdist(s, w.landing) <= T.borderHome || w.claimed.some(i => wdist(s, w.sites[i]) <= T.borderSite));
}
function tribeExpand(p, tr, t) { // found one town at the best free site within a hop of their land, leaning toward good land near you
  const T = CFG.world.tribe, w = p.world, spots = tribeSpots(w, tr), D = wdist(tr.cap, w.landing) || 0.1;
  let best = -1, bs = -9;
  w.sites.forEach((s, i) => {
    if (tr.towns.includes(i) || w.claimed.includes(i) || w.explorers.some(e => e.site === i)) return;
    if (wdist(s, w.landing) < T.gapHome || w.claimed.some(j => wdist(s, w.sites[j]) < T.gapSite)) return;
    if (!spots.some(x => wdist(s, x) <= T.hop) || spots.some(x => wdist(s, x) < T.townGap)) return;
    const sc = s.q + T.pull * (1 - wdist(s, w.landing) / D);
    if (sc > bs) { bs = sc; best = i; }
  });
  if (best < 0) return false;
  tr.towns.push(best);
  return true;
}
function tribeSettle(key, p, t = now()) {
  const T = CFG.world.tribe, w = p.world, tr = tribeOf(p, t), N = T.name;
  let changed = false;
  if (!tr.scouted && t >= tr.scoutAt) {
    tr.scouted = true; changed = true;
    logTo(key, '👁️', 'Someone watched your landing from the ridge for a while, then left. You are not alone on this world.', true);
  }
  for (let g = 0; g < 12 && tr.towns.length < T.maxTowns && t >= tr.nextTown; g++) {
    const pw = tribePower(tr, tr.nextTown), grew = tribeExpand(p, tr, tr.nextTown);
    tr.nextTown += wMs(T.townMin * T.power0 / pw);
    if (grew) { changed = true; if (tr.contact && tr.contact.stage === 'done') logTo(key, '🏘️', `The ${N} founded a new town. Their land keeps growing.`); }
  }
  if (tr.towns.length >= T.maxTowns || tr.nextTown < t) tr.nextTown = Math.max(tr.nextTown, t + 1);
  const border = tribeBorder(p);
  if (border !== tr.border) {
    tr.border = border; changed = true;
    if (border && !tr.bordered) { tr.bordered = true; tribeMod(tr, 'border', 'Your borders touched', -5, 12); }
    logTo(key, '🌾', border ? `Your claim now touches ${N} land. Delta trade brings you ${T.borderFood} Food an hour, but some of your colonists pay their dues to the commune instead of your tax (−${Math.round(T.borderTax * 100)}%).`
      : `Your claim no longer touches ${N} land.`, border);
  }
  if (!tr.noticedAt && (w.tier >= 1 || w.claimed.length)) {
    tr.noticedAt = t; tr.contact = { stage: 'due', at: t + wMs(T.contactMin), step: 0, picks: [] }; changed = true;
    logTo(key, '🌾', `You are big enough to notice now. Riders have been seen on the ridge path: the ${N} are coming to see who you are.`, true);
  }
  const C = tr.contact;
  if (C && C.stage === 'due' && t >= C.at) { C.stage = 'open'; changed = true; logTo(key, '🌾', `A delegation of three from the ${N} is at your gate. Open the World map to meet them.`, true); }
  if (!C || C.stage !== 'done') return changed;
  // tribute: they ask when they are stronger than you and not yet friends
  if (tr.tribute && t >= tr.tribute.due) {
    tr.tribute = null; tr.grudgeAt = t; changed = true;
    tribeMod(tr, 'tribute', 'Ignored a tribute demand', -T.tributeRefused, 24, 60);
    logTo(key, '🌾', `You let the ${N}’s tribute demand run out. They will remember it.`, true);
  }
  if (!tr.tribute && t >= (tr.nextTribute || 0)) {
    tr.nextTribute = t + wMs(T.tributeEveryMin);
    if (tribePower(tr, t) > worldPower(p) * T.tributeRatio && tribeStanding(tr, t) < T.tributeBelow) {
      const n = tr.nTribute++, res = n % 2 ? 'food' : 'metal';
      tr.tribute = { amt: { [res]: Math.min(T.tributeMax, T.tributeBase + T.tributeStep * n) }, due: t + wMs(T.tributeDueMin) };
      changed = true;
      logTo(key, '🌾', `The ${N} ask for tribute: ${amtText(tr.tribute.amt)}, within ${Math.round(T.tributeDueMin / CFG.speed)} minutes.`, true);
    }
  }
  // border raids: only when standing is low and there is a reason (shared border, or a fresh grudge)
  if (tr.raid && t >= tr.raid.at) { tribeRaid(key, p, tr, t); changed = true; }
  if (!tr.raid && t >= tr.nextRaid) {
    tr.nextRaid = t + wMs(5);
    const grudge = tr.grudgeAt && t - tr.grudgeAt < wMs(T.grudgeMin);
    if (tribeStanding(tr, t) <= T.raidBelow && (tr.border || grudge)) {
      tr.raid = { at: t + wMs(T.raidWarnMin), str: Math.round(T.raidBase + T.raidPerPower * tribePower(tr, t)) };
      changed = true;
      logTo(key, '⚠️', `A ${N} raiding party is gathering at the border. It will reach ${world.planets[p.home].name} in ${Math.round(T.raidWarnMin / CFG.speed)} minutes. Pay them off, or make sure your defense holds.`, true);
    }
  }
  return changed;
}
function tribeRaid(key, p, tr, t) {
  const T = CFG.world.tribe, pl = world.planets[p.home], N = T.name;
  settle(pl, t);
  const def = derive(pl).defense, str = tr.raid.str;
  tr.raid = null; tr.nextRaid = t + wMs(T.raidCooldownMin);
  if (def >= str) {
    tribeMod(tr, 'raid', 'Their raid broke on your defenses', 4, 12);
    logTo(key, '🛡️', `The ${N} raid reached ${pl.name} and turned back: your defense (${def}) held against ${str}.`, true);
    return;
  }
  const took = {};
  for (const k of ['food', 'metal', 'minerals']) { const n = Math.min(T.raidCap, Math.floor((p.res[k] || 0) * T.raidShare)); if (n > 0) took[k] = n; }
  pay(p.res, took);
  tr.grudgeAt = null;
  tribeMod(tr, 'raid', 'Took what they felt they were owed', 10, 12);
  logTo(key, '🔥', `The ${N} raided ${pl.name}. Your defense (${def}) could not hold against ${str}. They took ${amtText(took) || 'nothing worth carrying'}.`, true);
}
function tribeOffers(tr, t) {
  const s = tribeStanding(tr, t), f = 1 + s / 200;
  return CFG.world.tribe.trades.map(o => ({ id: o.id, give: o.give, get: Object.fromEntries(Object.entries(o.get).map(([k, v]) => [k, Math.max(1, Math.round(v * f))])) }));
}
function tribeView(key, p) {
  const T = CFG.world.tribe, w = p.world, tr = tribeOf(p), t = now(), pw = tribePower(tr, t);
  const C = tr.contact, met = !!(C && C.stage === 'done');
  const state = met ? 'met' : C && C.stage === 'open' ? 'contact' : tr.noticedAt ? 'coming' : tr.scouted ? 'scouted' : 'unknown';
  const v = {
    name: T.name, col: T.col, state, met, cap: tr.cap, towns: tr.towns.map(i => ({ i, u: w.sites[i].u, v: w.sites[i].v })),
    r: T.townR, capR: T.capR, power: pw, yourPower: worldPower(p), tier: CFG.world.tiers[tribeTier(pw)], age: tribeAge(pw), ageName: TRIBE_AGES[tribeAge(pw)],
    border: tr.border, borderFood: T.borderFood, borderTax: T.borderTax,
  };
  if (tr.scouted && t < tr.scoutAt + wMs(T.scoutStayMin)) { // the scout on the ridge: a little way from home, toward their land
    const du = ((tr.cap.u - w.landing.u + 1.5) % 1) - 0.5, dv = tr.cap.v - w.landing.v, d = Math.hypot(du, dv) || 1;
    v.scout = { u: (w.landing.u + du / d * 0.045 + 1) % 1, v: w.landing.v + dv / d * 0.045, until: tr.scoutAt + wMs(T.scoutStayMin) };
  }
  if (C && C.stage === 'due') v.contactAt = C.at;
  if (state === 'contact') { const s = TRIBE_CONTACT[C.step]; v.contact = { step: C.step, steps: TRIBE_CONTACT.length, kind: s.kind, text: s.text, picks: s.picks.map(x => ({ text: x.text, pay: x.pay || null, get: x.get || null })) }; }
  if (met) {
    v.standing = tribeStanding(tr, t); v.reasons = tribeReasons(tr, t);
    v.offers = tribeOffers(tr, t); v.tradesLeft = Math.max(0, T.tradesPerHour - tr.trades.filter(x => t - x < wMs(60)).length);
    v.gifts = T.gifts; v.tribute = tr.tribute; v.payoff = T.payoff;
    if (tr.raid) v.raid = { at: tr.raid.at, str: tr.raid.str, defense: derive(world.planets[p.home]).defense };
  }
  return v;
}
function tribeAct(key, p, body) {
  const T = CFG.world.tribe, w = worldOf(p);
  if (!w) return err('Your people have not landed on a world yet.');
  worldSettle(key, p);
  const tr = tribeOf(p), C = tr.contact, t = now(), N = T.name;
  const done = () => { save(); return { me: playerView(key), world: worldView(key, p) }; };
  if (body.act === 'contact') {
    if (!C || C.stage !== 'open') return err('There is no delegation at your gate.');
    const s = TRIBE_CONTACT[C.step], pick = s.picks[Number(body.pick)];
    if (!pick) return err('Choose an answer.');
    if (pick.pay && !canPay(p.res, pick.pay)) return err(`You don’t have ${amtText(pick.pay)} to give.`);
    if (pick.pay) pay(p.res, pick.pay);
    if (pick.get) gain(p.res, pick.get);
    if (pick.mod) tribeMod(tr, pick.mod[0], pick.mod[1], pick.mod[2], T.contactHours, 40);
    C.picks.push(Number(body.pick)); C.step++;
    if (C.step >= TRIBE_CONTACT.length) {
      C.stage = 'done'; C.doneAt = t; tr.nextTribute = t + wMs(T.tributeFirstMin);
      const st = tribeStanding(tr, t);
      logTo(key, '🌾', `The ${N} delegation left. Their opening standing with you: ${st > 0 ? '+' : ''}${st} (${st >= 10 ? 'warm' : st > -15 ? 'wary' : 'cold'}).`, true);
      broadcast(`🌾 ${world.planets[p.home].name} met the ${N}.`, p.name);
    }
    return done();
  }
  if (!C || C.stage !== 'done') return err(`You have not met the ${N} yet.`);
  if (body.act === 'trade') {
    const o = tribeOffers(tr, t).find(x => x.id === body.offer);
    if (!o) return err('Pick a trade.');
    if (tribeStanding(tr, t) < T.tradeBelow) return err(`The ${N} won’t trade with you right now.`);
    tr.trades = tr.trades.filter(x => t - x < wMs(60));
    if (tr.trades.length >= T.tradesPerHour) return err('Their traders have gone home for now. Try again within the hour.');
    if (!canPay(p.res, o.give)) return err(`You need ${amtText(o.give)}.`);
    pay(p.res, o.give); gain(p.res, o.get); tr.trades.push(t);
    tribeMod(tr, 'trade', 'Trades fairly with them', T.tradeStanding, 24, 15);
    logTo(key, '🌾', `Traded ${amtText(o.give)} to the ${N} for ${amtText(o.get)}.`);
    return done();
  }
  if (body.act === 'gift') {
    const g = T.gifts.find(x => Object.keys(x)[0] === body.res);
    if (!g) return err('Pick a gift.');
    if (!canPay(p.res, g)) return err(`You need ${amtText(g)}.`);
    pay(p.res, g);
    tribeMod(tr, 'gift', 'Sent them gifts', T.giftStanding, 24, 30);
    logTo(key, '🌾', `Sent the ${N} a gift of ${amtText(g)}.`);
    return done();
  }
  if (body.act === 'tribute') {
    if (!tr.tribute) return err('They are not asking for anything right now.');
    if (body.pay) {
      if (!canPay(p.res, tr.tribute.amt)) return err(`You need ${amtText(tr.tribute.amt)}.`);
      pay(p.res, tr.tribute.amt);
      tribeMod(tr, 'tribute', 'Paid tribute', T.tributePaid, 24, 30);
      logTo(key, '🌾', `Paid the ${N} their tribute: ${amtText(tr.tribute.amt)}.`);
    } else {
      tribeMod(tr, 'tribute', 'Refused a tribute demand', -T.tributeRefused, 24, 60);
      tr.grudgeAt = t;
      logTo(key, '🌾', `Refused the ${N}’s tribute demand.`);
    }
    tr.tribute = null;
    return done();
  }
  if (body.act === 'payoff') {
    if (!tr.raid) return err('Nobody is coming.');
    if (!canPay(p.res, T.payoff)) return err(`Paying them off takes ${amtText(T.payoff)}.`);
    pay(p.res, T.payoff);
    tr.raid = null; tr.nextRaid = t + wMs(T.raidCooldownMin); tr.grudgeAt = null;
    tribeMod(tr, 'payoff', 'Paid them to turn a raid back', 6, 12);
    logTo(key, '🌾', `Paid the ${N} raiders ${amtText(T.payoff)} to turn back.`);
    return done();
  }
  return err('Unknown action.');
}

// ---------- the API ----------
function ownColony(key, id) {
  const p = get(world.planets, id);
  if (!p || !p.colony) return [null, err('That colony doesn’t exist.', 404)];
  if (p.colony.owner !== key) return [null, err('That isn’t your colony.', 403)];
  settle(p);
  return [p, null];
}
function ownShip(me, id) {
  const s = me.ships.find(x => x.id === String(id || ''));
  if (!s) return [null, err('That ship isn’t in your fleet.', 404)];
  return [s, null];
}
const ok = (key, planet, extra = {}) => ({ me: playerView(key), colony: planet ? colonyView(planet, key) : undefined, ...extra });
const techCost = id => TIER_COST[TECH[id].t].cost;
const techMs = id => Math.round(TIER_COST[TECH[id].t].mins * 60000 / CFG.speed);
function shipBuildMs(cls, planet, m) { return Math.round(SHIPS[cls].mins * 60000 * (1 - 0.08 * (spaceportLevel(planet) - 1)) * (1 + (m.shipBuild || 0)) / CFG.speed); }
const shipUpgradeCost = s => scaleAmt(SHIPS[s.cls].cost, 0.6 * CFG.shipUpgradeGrowth ** (s.lvl - 1));

function api(key, name, body) {
  if (!world) return err('The galaxy is still loading.', 503);
  const t = String(body.type).slice(4);
  const me = player(key, name);
  me.seen = now();
  if (resolveDue()) save();
  settlePlayer(key);
  if (world.harrow && legacyDue(me) && !CFG.legacy.allowedWhileDue.includes(t)) return err('The Harrow is here. Board the Legacy Ship.', 409);
  let planet, e, ship;
  switch (t) {
    case 'state':
      return { me: playerView(key), static: body.static ? STATIC : undefined, now: now() };
    case 'map': {
      return {
        systems: legOf(me).gen ? world.galaxies[legOf(me).gen].systems : world.systems, planets: Object.values(world.planets).filter(p => (p.gal || 0) === legOf(me).gen).map(p => planetView(p, key)), me: playerView(key),
        traffic: Object.entries(world.players).flatMap(([k, p]) => p.ships.filter(s => s.mission && s.mission.type !== 'event' && world.planets[s.mission.from] && world.planets[s.mission.to]).map(s => { const ms = s.mission, f = world.planets[ms.from], to = world.planets[ms.to]; return { id: s.id, cls: s.cls, name: s.name, owner: p.name, mine: k === key, paint: s.paint, type: ms.type, pos: shipPos(s), from: { x: f.x, y: f.y }, to: { x: to.x, y: to.y }, depart: ms.depart, arrive: ms.arrive, leave: ms.leave, back: ms.back }; })),
      };
    }
    case 'found': {
      if (me.home) return err('You already have a home colony.');
      if (legOf(me).gen) return err('Your Legacy Ship is waiting in orbit: choose where to land.');
      const type = String(body.ptype || '');
      if (!get(PTYPES, type) || !PTYPES[type].home) return err('Pick one of the home world types.');
      const nm = clean(body.name, 20) || makeName(Math.random);
      const counts = world.systems.map(s => Object.values(world.planets).filter(p => p.sys === s.id && p.home).length);
      let sys = counts.indexOf(Math.min(...counts));
      if (counts[sys] >= CFG.homesPerSystem) { // the galaxy is full of homes: open a new system
        const r = rng(world.seed + world.systems.length);
        const i = world.systems.length, cols = 3;
        world.systems.push({ id: i, name: SYS_NAMES[i % SYS_NAMES.length] + ' ' + (Math.floor(i / SYS_NAMES.length) + 2), x: Math.round(200 + (i % cols) * 400 + (r() - 0.5) * 120), y: Math.round(170 + Math.floor(i / cols) * 330), star: STAR_COLORS[i % 4] });
        sys = i; counts[sys] = 0;
      }
      const r = rng(world.seed ^ (world.nextId * 7919));
      const p = newPlanet(r, { type, sys, slot: CFG.planetsPerSystem + counts[sys], home: true, name: nm });
      for (const res of ['metal', 'minerals']) if (!p.deposits.some(d => d.res === res)) p.deposits.unshift({ res, rich: 1 });
      p.deposits = p.deposits.slice(0, 4);
      p.discoveredBy = name;
      newColony(p, key, name, ['dome', 'farm', 'solar', 'mine'], CFG.startPop);
      me.home = p.id;
      me.colonies.push(p.id);
      logTo(key, '🚀', `You landed on ${p.name} and founded your first colony!`);
      save();
      return ok(key, p);
    }
    case 'colony': {
      const p = get(world.planets, body.planet);
      if (!p || !p.colony) return err('No colony there.', 404);
      return { me: playerView(key), colony: colonyView(p, key) };
    }
    case 'collect': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, got = {};
      for (const [k, v] of Object.entries(col.buf)) { const n = Math.floor(v); if (n > 0) { got[k] = n; col.buf[k] = round(v - n, 3); } }
      let find = null;
      if (planet.type === 'mystery' && now() - (col.lastFind || 0) > H / CFG.speed && rand() < 0.5) {
        const pool = [['alientech', 2], ['quantum', 3], ['crystal', 6], ['science', 15]];
        const [res, amt] = pool[Math.floor(rand() * pool.length)];
        got[res] = (got[res] || 0) + amt; col.lastFind = now();
        find = `${RES[res].icon} ${amt} ${RES[res].name}`;
      }
      gain(me.res, got);
      if (find) logTo(key, '🔮', `A curious find on ${planet.name}: ${find}!`);
      save();
      return ok(key, planet, { got, find });
    }
    case 'build': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const kind = String(body.kind || ''), d = get(BUILD, kind), col = planet.colony, m = mods(me);
      if (!d || d.hidden) return err('Unknown building.');
      const dv = derive(planet);
      if ((d.tier || 0) > dv.tier) return err(`Needs a ${CFG.tiers[d.tier].name} colony (habitability ${CFG.tiers[d.tier].min}+).`);
      if (d.trophy && !me.trophies[d.trophy]) return err(`Win a battle against the ${FACTIONS[d.trophy].name} to earn this trophy.`);
      if (dv.slotsUsed >= dv.slots) return err('No room left. Raise habitability to unlock more building spots.');
      if ((d.decor || d.unique) && col.buildings.some(b => b.kind === kind)) return err('You already have one of those here.');
      if (col.buildings.filter(b => b.done).length >= builders(m)) return err('Your builders are busy. Wait for the current construction to finish.');
      const cost = scaleCost(d.cost, 1);
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      const t0 = now();
      col.buildings.push({ id: 'b' + (++col.nextB), kind, level: 0, started: t0, done: t0 + buildMs(kind, 1, m), dep: null });
      save();
      return ok(key, planet);
    }
    case 'upgrade': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, b = col.buildings.find(x => x.id === body.building), m = mods(me);
      if (!b) return err('That building isn’t there.', 404);
      const d = BUILD[b.kind];
      if (d.decor) return err('Decorations don’t have levels.');
      if (d.fixed) return err('The Landing Hulk can’t be upgraded. Build a dome, then strip it.');
      if (b.done) return err('It’s already being built.');
      if (b.level >= CFG.maxLevel) return err('Already at the top level!');
      if (col.buildings.filter(x => x.done).length >= builders(m)) return err('Your builders are busy. Wait for the current construction to finish.');
      const cost = scaleCost(d.cost, b.level + 1);
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      b.started = now(); b.done = b.started + buildMs(b.kind, b.level + 1, m);
      save();
      return ok(key, planet);
    }
    case 'cancel': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, i = col.buildings.findIndex(x => x.id === body.building), b = col.buildings[i];
      if (!b || !b.done) return err('Nothing is being built there.');
      gain(me.res, scaleCost(BUILD[b.kind].cost, b.level + 1));
      if (b.level === 0) col.buildings.splice(i, 1); else b.done = null;
      save();
      return ok(key, planet);
    }
    case 'pres': { // dress your president: colours and hair are free, styles must be owned
      const set = body.set && typeof body.set === 'object' ? body.set : {};
      const next = { ...presOf(me) };
      for (const [k, n] of Object.entries(PRES_PARTS)) {
        if (set[k] === undefined) continue;
        const v = set[k];
        if (!Number.isInteger(v) || v < 0 || v >= n) return err('That outfit part doesn’t exist.');
        if (presPrice(k, v) && !me.pres.owned.includes(k + ':' + v)) return err('Buy that first.');
        next[k] = v;
      }
      Object.assign(me.pres, next);
      save();
      return { me: playerView(key) };
    }
    case 'presbuy': { // buy an outfit piece with Money, and put it on
      const [k, vs] = String(body.item || '').split(':'), v = Number(vs);
      if (!Object.hasOwn(CFG.presPrices, k) || !Number.isInteger(v) || v < 0 || v >= PRES_PARTS[k]) return err('That isn’t for sale.');
      const price = presPrice(k, v);
      if (!price) return err('That one is free: just put it on.');
      if (me.pres.owned.includes(k + ':' + v)) return err('You already own that.');
      const cost = { money: price };
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      me.pres.owned.push(k + ':' + v);
      me.pres[k] = v;
      save();
      return { me: playerView(key), cost };
    }
    case 'rush': { // finish a construction now, for Money
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const b = planet.colony.buildings.find(x => x.id === body.building);
      if (!b || !b.done) return err('Nothing is being built there.');
      const cost = { money: rushCost(b) };
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      finish(planet, b);
      save();
      return ok(key, planet, { cost });
    }
    case 'demolish': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, i = col.buildings.findIndex(x => x.id === body.building), b = col.buildings[i];
      if (!b) return err('That building isn’t there.', 404);
      if (b.done) return err('Cancel the construction first.');
      if (BUILD[b.kind].fixed) return err('Strip the Landing Hulk instead, once a dome stands.');
      if (b.kind === 'dome' && col.buildings.filter(x => x.kind === 'dome').length === 1) return err('Your colonists need at least one dome.');
      if (b.kind === 'spaceport' && me.yard && me.yard.at === planet.id) return err('A ship is being built here. Wait for it first.');
      const refund = {};
      for (let L = 1; L <= b.level; L++) for (const [k, v] of Object.entries(scaleCost(BUILD[b.kind].cost, L))) refund[k] = (refund[k] || 0) + Math.floor(v * CFG.demolishRefund);
      gain(me.res, refund);
      col.buildings.splice(i, 1);
      if (b.kind === 'farm') syncPlots(planet);
      col.pop = Math.min(col.pop, derive(planet).housing);
      save();
      return ok(key, planet, { refund });
    }
    case 'mine': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const b = planet.colony.buildings.find(x => x.id === body.building && x.kind === 'mine');
      if (!b || !b.level) return err('That mine isn’t ready.');
      const i = Number(body.deposit), dep = planet.deposits[i];
      if (!dep) return err('No such deposit.');
      const need = mineLevel(dep.res, mods(me));
      if (b.level < need) return err(`${RES[dep.res].name} needs a level ${need} mine.`);
      b.dep = i;
      save();
      return ok(key, planet);
    }
    case 'plant': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, crop = String(body.crop || '');
      if (!get(CROPS, crop)) return err('Unknown seed.');
      const locked = cropLocked(planet, crop);
      if (locked) return err(locked);
      const idx = body.plot === 'all' ? col.plots.map((p, i) => p.crop ? -1 : i).filter(i => i >= 0) : [Number(body.plot)];
      if (!idx.length) return err('All your plots are already planted.');
      let planted = 0;
      for (const i of idx) {
        const p = col.plots[i];
        if (!p) return err('No such plot.');
        if (p.crop) { if (body.plot === 'all') continue; return err('Something is already growing there.'); }
        if (!canPay(me.res, CROPS[crop].seed)) { if (planted) break; return err(`Seeds cost ${shortBy(me.res, CROPS[crop].seed)} more.`); }
        pay(me.res, CROPS[crop].seed);
        p.crop = crop; p.planted = now(); p.ready = p.planted + growMs(planet, crop);
        planted++;
      }
      save();
      return ok(key, planet, { planted });
    }
    case 'harvest': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, t0 = now();
      const idx = body.plot === 'all' ? col.plots.map((p, i) => i) : [Number(body.plot)];
      const got = {};
      let n = 0, replanted = 0;
      for (const i of idx) {
        const p = col.plots[i];
        if (!p || !p.crop || p.ready > t0) continue;
        const crop = p.crop;
        gain(got, cropYield(planet, crop));
        n++;
        p.crop = null; p.planted = 0; p.ready = 0;
        const combined = Object.fromEntries(RES_KEYS.map(k => [k, (me.res[k] || 0) + (got[k] || 0)]));
        if (col.farmUp.includes('replant') && !cropLocked(planet, crop) && canPay(combined, CROPS[crop].seed)) {
          pay(got, CROPS[crop].seed); // seeds come out of the harvest
          p.crop = crop; p.planted = t0; p.ready = t0 + growMs(planet, crop);
          replanted++;
        }
      }
      if (!n) return err(body.plot === 'all' ? 'Nothing is ready to harvest yet.' : 'That crop isn’t ready yet.');
      for (const k of Object.keys(got)) got[k] = Math.round(got[k]);
      gain(me.res, got);
      st(me).harvests += n;
      col.notifiedReady = 0;
      save();
      return ok(key, planet, { got, harvested: n, replanted });
    }
    case 'farmup': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, id = String(body.up || ''), u = get(FARM_UP, id);
      if (!u) return err('Unknown upgrade.');
      if (col.farmUp.includes(id)) return err('You already have that.');
      if (u.need.farm && maxFarm(col) < u.need.farm) return err(`Needs a level ${u.need.farm} Farming Station.`);
      if (u.need.tier && derive(planet).tier < u.need.tier) return err(`Needs a ${CFG.tiers[u.need.tier].name} colony.`);
      if (!canPay(me.res, u.cost)) return err(`You need ${shortBy(me.res, u.cost)} more.`);
      pay(me.res, u.cost);
      col.farmUp.push(id);
      if (u.grow) for (const p of col.plots) if (p.crop && p.ready > now()) p.ready = now() + Math.round((p.ready - now()) * (1 - u.grow));
      save();
      return ok(key, planet);
    }
    case 'rename': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const nm = clean(body.name, 20);
      if (nm.length < 2) return err('Planet names need 2–20 characters.');
      planet.name = nm;
      save();
      return ok(key, planet);
    }
    case 'theme': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const th = get(THEMES, body.theme);
      if (!th) return err('Unknown sky.');
      if (th.shop && !me.cosmetics.includes(th.shop)) return err('Get this sky in the 🌟 Hub shop.');
      if (derive(planet).tier < th.tier) return err(`Unlocks when the colony is ${CFG.tiers[th.tier].name}.`);
      planet.colony.theme = String(body.theme);
      save();
      return ok(key, planet);
    }

    // ----- research -----
    case 'research': {
      const id = String(body.tech || ''), tc = get(TECH, id);
      if (!tc) return err('Unknown research.');
      if (me.tech.includes(id)) return err('Already researched.');
      if (me.research) return err(`Your scientists are busy with ${TECH[me.research.id].name}.`);
      const missing = tc.req.filter(r => !me.tech.includes(r));
      if (missing.length) return err(`Research ${missing.map(r => TECH[r].name).join(' and ')} first.`);
      const cost = techCost(id);
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      const t0 = now();
      me.research = { id, started: t0, done: t0 + techMs(id) };
      save();
      return ok(key, null);
    }
    case 'cancelresearch': {
      if (!me.research) return err('Nothing is being researched.');
      gain(me.res, techCost(me.research.id));
      me.research = null;
      save();
      return ok(key, null);
    }

    // ----- ships -----
    case 'shipbuild': {
      const cls = String(body.cls || ''), c = get(SHIPS, cls), m = mods(me);
      if (!c) return err('Unknown ship.');
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      if (!spaceportLevel(planet)) return err('This colony needs a Spaceport to build ships.');
      if (c.tech && !me.tech.includes(c.tech)) return err(`Needs the ${TECH[c.tech].name} research.`);
      if (me.yard) return err('Your shipyard is already building something.');
      if (me.ships.length >= fleetCap(me)) return err(`Your fleet is full (${fleetCap(me)} ships). Upgrade a Spaceport for more room.`);
      if (!canPay(me.res, c.cost)) return err(`You need ${shortBy(me.res, c.cost)} more.`);
      pay(me.res, c.cost);
      const t0 = now();
      me.yard = { cls, at: planet.id, started: t0, done: t0 + shipBuildMs(cls, planet, m) };
      save();
      return ok(key, null);
    }
    case 'shipcancel': {
      if (!me.yard) return err('Nothing is being built.');
      gain(me.res, SHIPS[me.yard.cls].cost);
      me.yard = null;
      save();
      return ok(key, null);
    }
    case 'shipupgrade': {
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      if (ship.mission) return err('Wait until the ship is home.');
      if (ship.lvl >= CFG.maxLevel) return err('Already at the top level!');
      const cost = shipUpgradeCost(ship);
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      const before = shipStats(ship, mods(me)).maxHp;
      ship.lvl++;
      ship.hp += shipStats(ship, mods(me)).maxHp - before;
      save();
      return ok(key, null);
    }
    case 'shiprepair': {
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      if (ship.mission) return err('Wait until the ship is home.');
      const missing = Math.ceil(shipStats(ship, mods(me)).maxHp - ship.hp);
      if (missing <= 0) return err('It’s already in perfect shape.');
      const cost = body.pay === 'money' ? { money: Math.max(1, Math.ceil(missing * CFG.repairMoneyPerHp)) } : { metal: missing * CFG.repairCostPerHp };
      if (!canPay(me.res, cost)) return err(`You need ${shortBy(me.res, cost)} more.`);
      pay(me.res, cost);
      ship.hp = shipStats(ship, mods(me)).maxHp;
      save();
      return ok(key, null, { cost });
    }
    case 'shippaint': {
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      if (!get(PAINTS, body.paint)) return err('Unknown paint.');
      if (has(COSMETICS, 'paint:' + body.paint) && !me.cosmetics.includes('paint:' + body.paint)) return err('Get this paint in the 🌟 Hub shop.');
      ship.paint = String(body.paint);
      save();
      return ok(key, null);
    }
    case 'shiprename': {
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      const nm = clean(body.name, 20);
      if (nm.length < 2) return err('Ship names need 2–20 characters.');
      ship.name = nm;
      save();
      return ok(key, null);
    }
    case 'shipscrap': {
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      if (ship.mission) return err('Wait until the ship is home.');
      const refund = scaleAmt(SHIPS[ship.cls].cost, 0.25);
      gain(me.res, refund);
      me.ships.splice(me.ships.indexOf(ship), 1);
      save();
      return ok(key, null, { refund });
    }
    case 'send': { // explore | colonize | station | tour
      [ship, e] = ownShip(me, body.ship); if (e) return e;
      const kind = String(body.mission || ''), c = SHIPS[ship.cls], m = mods(me), st = shipStats(ship, m);
      const target = get(world.planets, body.planet), from = world.planets[ship.at];
      if (!target) return err('No such planet.', 404);
      if (ship.mission) return err(`${ship.name} is busy.`);
      if (ship.hp <= 0) return err(`${ship.name} needs repairs first.`);
      if (target.id === ship.at) return err('It’s already there.');
      if ((target.gal || 0) !== ((from && from.gal) || 0)) return err('That world is in another galaxy.');
      const d = dist(from, target);
      let spd = st.spd;
      if (kind === 'explore') {
        if (!c.explore) return err('Only Explorers and Star Cruisers can explore.');
        if (target.explored) return err('That planet has already been explored.');
        if (!m.deepSpace && d > CFG.exploreRange) return err('Too far for now. Research Deep-Space Charts, or explore from a closer colony.');
        if (Object.values(world.players).some(p => p.ships.some(s => s.mission && s.mission.type === 'explore' && s.mission.to === target.id && !s.mission.arrived) && p === me)) return err('One of your ships is already on its way there.');
        spd *= 1 + (m.exploreSpeed || 0);
      } else if (kind === 'colonize') {
        if (!c.colonize) return err('You need a Colony Pod to found a colony.');
        if (!target.explored) return err('Explore that planet first.');
        if (target.colony) return err('Someone already lives there.');
        if (target.glass) return err('Nothing can live there now. The Harrow glassed it.');
        if (me.colonies.length >= maxColonies(me)) return err(`You can run ${maxColonies(me)} colonies for now. Research Deep-Space Charts or Terraforming for more.`);
      } else if (kind === 'station') {
        if (!target.colony || target.colony.owner !== key) { // fighting ships fly anywhere you know about (and guard friends' colonies)
          if (!c.combat) return err('Only fighting ships can fly to other worlds. Other ships station at your own colonies.');
          if (!target.explored && !target.colony) return err('Discover that world first.');
        }
      } else if (kind === 'tour') {
        if (!c.tour) return err('Only a Tourist Liner can take tourists.');
        if (!target.colony || target.colony.owner === key) return err('Tourists visit a friend’s colony, not your own.');
        if (!from || !from.colony || from.colony.owner !== key) return err('Tourists board at one of your own colonies.');
        settle(from);
      } else return err('Unknown mission.');
      const go = travelMs(d, spd), t0 = now();
      if (kind === 'tour') {
        const n = Math.min(CFG.tour.seats, Math.floor(from.colony.pop - CFG.tour.keepHome));
        if (n < 1) return err(`${from.name} needs more than ${CFG.tour.keepHome} colonists before anyone can go on holiday.`);
        from.colony.pop = round(from.colony.pop - n, 3);
        const stay = Math.round(CFG.tour.stayMin * 60000 / CFG.speed);
        ship.mission = { type: 'tour', from: ship.at, to: target.id, home: ship.at, tourists: n, depart: t0, arrive: t0 + go, leave: t0 + go + stay, back: t0 + 2 * go + stay };
        logTo(key, '🛳️', `${ship.name} left ${from.name} with ${n} tourists for ${target.colony.ownerName}’s colony ${target.name}.`);
        save();
        return ok(key, null, { eta: go, tourists: n });
      }
      ship.mission = { type: kind, from: ship.at, to: target.id, depart: t0, arrive: t0 + go, leave: t0 + go, back: kind === 'station' ? null : (kind === 'colonize' ? t0 + 2 * go : t0 + 2 * go) };
      if (kind === 'colonize') ship.mission.back = t0 + 2 * go; // only used if it can't land
      save();
      return ok(key, null, { eta: go });
    }
    case 'defend': {
      const inv = world.invasions.find(i => i.id === String(body.invasion || '') && i.status === 'coming');
      if (!inv) return err('That invasion is already over.');
      const target = world.planets[inv.planet];
      if (target && (target.gal || 0) !== legOf(me).gen) return err('That colony is in another galaxy.');
      const ids = Array.isArray(body.ships) ? body.ships.map(String).slice(0, 20) : [];
      if (!ids.length) return err('Pick at least one ship.');
      const sent = [], t0 = now(), m = mods(me);
      for (const id of ids) {
        const s = me.ships.find(x => x.id === id);
        if (!s) return err('That ship isn’t in your fleet.');
        if (!SHIPS[s.cls].combat) return err(`${s.name} isn’t a fighting ship.`);
        if (s.mission) return err(`${s.name} is busy.`);
        if (s.hp <= 0) return err(`${s.name} needs repairs first.`);
        if (s.at === inv.planet) return err(`${s.name} is already there and will defend.`);
        const go = travelMs(dist(world.planets[s.at], target), shipStats(s, m).spd);
        if (t0 + go > inv.hitAt) return err(`${s.name} can’t get there in time (needs ${Math.ceil(go / 60000)} min).`);
        sent.push([s, go]);
      }
      for (const [s, go] of sent) s.mission = { type: 'defend', inv: inv.id, from: s.at, to: inv.planet, depart: t0, arrive: t0 + go, leave: inv.hitAt, back: inv.hitAt + go };
      if (inv.owner !== key) { logTo(inv.owner, '🤝', `${me.name} is sending ${sent.length} ship${sent.length > 1 ? 's' : ''} to help defend ${target.name}!`, true); }
      save();
      return ok(key, null, { sent: sent.length });
    }

    // ----- social -----
    case 'hub': return ok(key, null, { hub: hubView(key) });
    case 'tutorial': {
      const ch = String(body.chapter || ''), reward = get(TUTORIAL, ch);
      if (!reward) return err('Unknown tutorial chapter.');
      if (me.tut.includes(ch)) return ok(key, null, { got: null });
      me.tut.push(ch);
      gain(me.res, reward);
      save();
      return ok(key, null, { got: reward });
    }
    case 'daily': {
      if (!me.home) return err('Found your colony first.');
      const today = dayKey();
      if (me.daily && me.daily.day === today) return err('You already opened today’s crate. Come back tomorrow!');
      const streak = nextStreak(me), got = dailyReward(streak);
      me.daily = { day: today, streak };
      gain(me.res, got);
      save();
      return ok(key, null, { got, streak, hub: hubView(key) });
    }
    case 'quest': {
      const q = QUESTS.find(x => x.id === String(body.quest || ''));
      if (!q) return err('Unknown goal.');
      if (me.quests.includes(q.id)) return err('You already claimed that one.');
      if (!q.test(me)) return err('Not done yet!');
      me.quests.push(q.id);
      gain(me.res, q.reward);
      if (q.bubbles) award(key, q.bubbles);
      save();
      return ok(key, null, { got: q.reward, bubbles: q.bubbles || 0, hub: hubView(key) });
    }
    case 'cheer': {
      planet = get(world.planets, body.planet);
      if (!planet || !planet.colony) return err('That colony doesn’t exist.', 404);
      const col = planet.colony;
      if (col.owner === key) return err('You can’t cheer for your own colony (but it’s very nice).');
      const today = dayKey();
      for (const [k, d] of Object.entries(me.cheered)) if (d !== today) delete me.cheered[k];
      if (me.cheered[planet.id] === today) return err('You already cheered here today. Come back tomorrow!');
      me.cheered[planet.id] = today;
      settle(planet);
      const mine = { food: 15, science: 5 }, theirs = { food: 25, energy: 15 };
      gain(me.res, mine);
      const owner = world.players[col.owner];
      if (owner) gain(owner.res, theirs);
      col.cheers = (col.cheers || 0) + 1;
      st(me).cheers++;
      logTo(col.owner, '💖', `${me.name} visited ${planet.name} and cheered for your colonists! They left ${amtText(theirs)}.`);
      save();
      return ok(key, planet, { got: mine });
    }
    case 'visit': { // your president lands on a friend's colony: one encounter per colony per day
      planet = get(world.planets, body.planet);
      if (!planet || !planet.colony) return err('That colony doesn’t exist.', 404);
      const col = planet.colony;
      if (col.owner === key) return err('That’s your own colony: you live here!');
      const today = dayKey();
      me.visits = me.visits || {};
      for (const [k, v] of Object.entries(me.visits)) if (!v || v.day !== today) delete me.visits[k];
      let v = me.visits[planet.id];
      if (!v) {
        v = me.visits[planet.id] = { day: today, greeted: false };
        settle(planet);
        const owner = world.players[col.owner], tip = { money: CFG.visit.hostMoney };
        if (owner) gain(owner.res, tip);
        st(me).visits = (st(me).visits || 0) + 1;
        logTo(col.owner, '🎩', `President ${me.name} came for a walk around ${planet.name} and waved at your colonists. Tourists spend money: ${amtText(tip)}.`);
        save();
      }
      return { me: playerView(key), visit: visitView(me, planet.id) };
    }
    case 'walk': { // where your president is on a friend's colony, so the owner and other visitors see you walk
      planet = get(world.planets, body.planet);
      if (!planet || !planet.colony) return err('That colony doesn’t exist.', 404);
      const pid = planet.id;
      if (planet.colony.owner === key && !body.leave) lastAt[key] = pid; // presidents are in one place: where you last walked at home
      if (body.leave) { if (walkers[pid]) delete walkers[pid][key]; }
      else {
        const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
        for (const [id, m] of Object.entries(walkers)) if (id !== pid && m[key]) { delete m[key]; pushWalkers(id); } // you can only be in one place
        (walkers[pid] = walkers[pid] || {})[key] = { name: me.name, pres: presOf(me), f: round(num(body.f, 0, 1), 4), d: Math.round(num(body.d, 0, 200)), wave: body.wave ? 1 : 0, t: now() };
      }
      pushWalkers(pid, key);
      return { ok: true };
    }
    case 'emote': { // presidents on the same colony: say something, flirt, or a (harmless) slap. Shown live to everyone there.
      planet = get(world.planets, body.planet);
      if (!planet || !planet.colony) return err('That colony doesn’t exist.', 404);
      const pid = planet.id, owner = planet.colony.owner, here = k => k === owner || !!walkersAt(pid).find(w => w.id === k);
      if (!here(key)) return err('Walk around that colony first.');
      const kind = ['say', 'flirt', 'slap'].includes(body.kind) ? body.kind : null;
      if (!kind) return err('Say, flirt or slap?');
      const to = body.to ? String(body.to) : null;
      if (kind !== 'say' && (!to || to === key || !here(to))) return err('Walk up to another president first.');
      const text = kind === 'say' ? clean(body.text, 60) : '';
      if (kind === 'say' && !text) return err('Say something!');
      const t = now();
      if (t - (emoteAt[key] || 0) < 100) return { ok: true }; // only a flood guard: talk, flirt and slap as much as you like
      emoteAt[key] = t;
      const who = new Set([owner, ...walkersAt(pid).map(w => w.id)]);
      for (const k of who) notify(k, 'civ', { kind: 'pact', planet: pid, act: kind, from: k === key ? 'me' : key, fromName: me.name, to: to && (k === to ? 'me' : to), text });
      return { ok: true };
    }
    case 'greet': { // shake hands with a friend's president (walk up to them): a small Money tip, once per colony per day
      planet = get(world.planets, body.planet);
      const v = planet && (me.visits || {})[planet.id];
      if (!v || v.day !== dayKey()) return err('Start a visit first.');
      if (v.greeted) return err('You already said hello here today.');
      v.greeted = true;
      const today = dayKey();
      if (!me.visitPay || me.visitPay.day !== today) me.visitPay = { day: today, got: 0, from: [] };
      me.visitPay.from = me.visitPay.from || [];
      const host = planet.colony.owner, first = !me.visitPay.from.includes(host);
      const money = first ? Math.max(1, Math.round(moneyPerHour(host) * CFG.visit.greetShare)) : 0, got = money ? { money } : {};
      if (first) me.visitPay.from.push(host);
      me.visitPay.got += money;
      gain(me.res, got);
      save();
      return { me: playerView(key), visit: visitView(me, planet.id), got };
    }
    case 'tradeoffer': {
      if (!me.home) return err('Found your colony first.');
      const give = cleanAmt(body.give), want = cleanAmt(body.want);
      if (give === null || want === null) return err('Those amounts don’t look right.');
      if (!Object.keys(give).length) return err('Pick something to give.');
      const toKey = clean(body.to, 24).toLowerCase();
      let to = null;
      if (toKey) {
        to = get(world.players, toKey);
        if (!to || !to.home) return err('That player doesn’t have a colony yet.');
        if (toKey === key) return err('You can’t trade with yourself.');
      }
      if (!canPay(me.res, give)) return err(`You need ${shortBy(me.res, give)} more.`);
      const t0 = now();
      if (!Object.keys(want).length) { // a gift
        if (!to) return err('Ask for something in return, or pick a friend to gift it to.');
        const today = dayKey(t0);
        if (!me.gifts || me.gifts.day !== today) me.gifts = { day: today, n: 0 };
        if (me.gifts.n >= CFG.giftsPerDay) return err(`You can send ${CFG.giftsPerDay} gifts a day. Try again tomorrow!`);
        me.gifts.n++;
        pay(me.res, give); gain(to.res, give);
        st(me).trades++;
        logTo(toKey, '🎁', `${me.name} sent you a gift: ${amtText(give)}!`, true);
        logTo(key, '🎁', `You sent ${to.name} ${amtText(give)}.`);
        save();
        return ok(key, null, { gift: true });
      }
      if (world.trades.filter(tr => tr.from === key).length >= CFG.maxTrades) return err(`You can have ${CFG.maxTrades} open offers at a time.`);
      pay(me.res, give); // held until someone accepts or it's cancelled
      world.nextTrade = (world.nextTrade || 0) + 1;
      const tr = { id: 't' + world.nextTrade, from: key, fromName: me.name, to: toKey || null, toName: to ? to.name : null, give, want, note: clean(body.note, 60), made: t0, expires: t0 + CFG.tradeHours * H };
      world.trades.push(tr);
      if (to) logTo(toKey, '🤝', `${me.name} offered you a trade: ${amtText(give)} for ${amtText(want)}. Open the 🌟 Hub to answer.`, true);
      else for (const k of activePlayers()) if (k !== key) notify(k, 'civ', { kind: 'trades' });
      save();
      return ok(key, null, { trade: tradeView(tr, key) });
    }
    case 'tradeaccept': {
      const i = world.trades.findIndex(x => x.id === String(body.trade || ''));
      if (i < 0) return err('That offer is gone. Someone may have taken it already.', 404);
      const tr = world.trades[i];
      if (tr.from === key) return err('That’s your own offer.');
      if (tr.to && tr.to !== key) return err('That offer is for someone else.', 403);
      if (!canPay(me.res, tr.want)) return err(`You need ${shortBy(me.res, tr.want)} more.`);
      const seller = world.players[tr.from];
      world.trades.splice(i, 1);
      pay(me.res, tr.want); gain(me.res, tr.give);
      if (seller) { gain(seller.res, tr.want); st(seller).trades++; }
      st(me).trades++;
      logTo(tr.from, '🤝', `${me.name} took your trade! You got ${amtText(tr.want)}.`, true);
      logTo(key, '🤝', `Trade done with ${tr.fromName}: you got ${amtText(tr.give)}.`);
      save();
      return ok(key, null, { got: tr.give });
    }
    case 'logistics': { // every colony's output per hour, storage, and contract flows
      const rateOf = k2 => { const out = {}; for (const id of (world.players[k2] || {}).colonies || []) { const pl = world.planets[id]; if (pl && pl.colony) for (const [r, v] of Object.entries(derive(pl).rates)) out[r] = (out[r] || 0) + v; } return out; };
      const cols = me.colonies.map(id => world.planets[id]).filter(pl => pl && pl.colony).map(pl => {
        settle(pl); const d = derive(pl);
        return { id: pl.id, name: pl.name, type: pl.type, pop: Math.floor(pl.colony.pop), rates: d.rates, buf: pl.colony.buf, caps: d.caps };
      });
      const t = now(), run = c => c.status === 'active' && c.end > t;
      const flows = world.contracts.filter(c => run(c) && (c.buyer === key || c.seller === key)).map(c => {
        const theirs = rateOf(c.seller)[c.res] || 0;
        return { id: c.id, res: c.res, share: c.share, out: c.seller === key, other: c.seller === key ? c.buyerName : c.sellerName, perHour: round(theirs * c.share / 100, 2), started: t >= c.taxFrom, taxFrom: c.taxFrom, end: c.end };
      });
      return { me: playerView(key), logistics: { colonies: cols, flows } };
    }
    case 'contractoffer': { // "I pay this now for share% of your <res> production for N hours"
      if (!me.home) return err('Found your colony first.');
      const payAmt = cleanAmt(body.pay);
      if (!payAmt || !Object.keys(payAmt).length) return err('Pick what you pay upfront.');
      const res = String(body.res || ''), share = Math.floor(Number(body.share)), hours = Math.floor(Number(body.hours));
      if (!has(RES, res)) return err('Pick a resource.');
      if (!(share >= CFG.contractMinShare && share <= CFG.contractMaxShare)) return err(`The share must be ${CFG.contractMinShare}–${CFG.contractMaxShare}%.`);
      if (!(hours >= CFG.contractMinHours && hours <= CFG.contractMaxHours)) return err(`The contract must last ${CFG.contractMinHours}–${CFG.contractMaxHours} hours.`);
      const toKey = clean(body.to, 24).toLowerCase();
      let to = null;
      if (toKey) {
        to = get(world.players, toKey);
        if (!to || !to.home) return err('That player doesn’t have a colony yet.');
        if (toKey === key) return err('You can’t make a contract with yourself.');
      }
      if (world.contracts.filter(c => c.status === 'open' && c.buyer === key).length >= CFG.maxTrades) return err(`You can have ${CFG.maxTrades} open contract offers at a time.`);
      if (!canPay(me.res, payAmt)) return err(`You need ${shortBy(me.res, payAmt)} more.`);
      pay(me.res, payAmt); // held until accepted or cancelled
      const t0 = now();
      world.nextTrade = (world.nextTrade || 0) + 1;
      const c = { id: 'k' + world.nextTrade, buyer: key, buyerName: me.name, to: toKey || null, toName: to ? to.name : null, pay: payAmt, res, share, hours, status: 'open', made: t0, expires: t0 + CFG.tradeHours * H, got: 0 };
      world.contracts.push(c);
      if (to) logTo(toKey, '📜', `${me.name} offers ${amtText(payAmt)} now for ${share}% of your ${RES[res].name} for ${hours}h. Open the 🌟 Hub > Trade to answer.`, true);
      else for (const k of activePlayers()) if (k !== key) notify(k, 'civ', { kind: 'trades' });
      save();
      return ok(key, null, { contract: contractView(c, key) });
    }
    case 'contractaccept': {
      const c = world.contracts.find(x => x.id === String(body.contract || '') && x.status === 'open');
      if (!c) return err('That contract is gone. Someone may have taken it already.', 404);
      if (c.buyer === key) return err('That’s your own contract.');
      if (c.to && c.to !== key) return err('That contract is for someone else.', 403);
      if (!me.home) return err('Found your colony first.');
      if (soldShare(key, c.res) + c.share > CFG.contractMaxTotal) return err(`You can sell at most ${CFG.contractMaxTotal}% of your ${RES[c.res].name} at once (${soldShare(key, c.res)}% sold now).`);
      settlePlayer(key); // production before now stays all yours
      const t0 = now();
      Object.assign(c, { status: 'active', seller: key, sellerName: me.name, start: t0, taxFrom: t0 + Math.round(CFG.contractGraceMin * 60000 / CFG.speed), end: t0 + Math.round(CFG.contractGraceMin * 60000 / CFG.speed) + Math.round(c.hours * H / CFG.speed) });
      gain(me.res, c.pay);
      st(me).trades++; if (world.players[c.buyer]) st(world.players[c.buyer]).trades++;
      logTo(c.buyer, '📜', `${me.name} signed your contract: you get ${c.share}% of their ${RES[c.res].name} for ${c.hours}h, starting in ${CFG.contractGraceMin} minutes.`, true);
      logTo(key, '📜', `Contract signed with ${c.buyerName}: you got ${amtText(c.pay)}. In ${CFG.contractGraceMin} minutes ${c.share}% of your ${RES[c.res].name} goes to them for ${c.hours}h.`);
      save();
      return ok(key, null, { got: c.pay });
    }
    case 'contractcancelask': { // the signer asks the contract's creator to end it early
      const c = world.contracts.find(x => x.id === String(body.contract || '') && x.status === 'active');
      if (!c) return err('That contract isn’t running.', 404);
      if (c.seller !== key) return err('Only the player who signed it can ask to cancel.', 403);
      if (c.cancelReq) return err('You already asked. Waiting for ' + c.buyerName + '.');
      c.cancelReq = { at: now() };
      logTo(c.buyer, '📜', `${me.name} asks to cancel your contract (${c.share}% of their ${RES[c.res].name}). Agree or refuse in 🌟 Hub > Trade.`, true);
      save();
      return ok(key, null);
    }
    case 'contractcancelanswer': { // the creator agrees (contract ends now: no more payments, nothing refunded) or refuses
      const c = world.contracts.find(x => x.id === String(body.contract || '') && x.status === 'active');
      if (!c) return err('That contract isn’t running.', 404);
      if (c.buyer !== key) return err('Only the player who made the contract can answer.', 403);
      if (!c.cancelReq) return err('Nobody asked to cancel it.');
      c.cancelReq = null;
      if (!body.agree) {
        logTo(c.seller, '📜', `${me.name} refused to cancel the contract. It keeps running.`, true);
        save();
        return ok(key, null, { agreed: false });
      }
      const t = now(), sp = world.players[c.seller];
      if (sp && c.taxFrom <= t) for (const id of sp.colonies) if (world.planets[id] && world.planets[id].colony) settle(world.planets[id], Math.min(t, c.end)); // share owed up to now
      c.end = t; c.status = 'done'; c.cancelled = true;
      logTo(c.seller, '📜', `${me.name} agreed: the contract is cancelled. No more ${RES[c.res].name} goes to them; what was already paid stays paid.`, true);
      logTo(key, '📜', `Contract with ${c.sellerName} cancelled. You got ${Math.floor(c.got || 0)} ${RES[c.res].name} in total; no refunds.`);
      save();
      return ok(key, null, { agreed: true });
    }
    case 'contractcancel': {
      const c = world.contracts.find(x => x.id === String(body.contract || '') && x.status === 'open');
      if (!c) return err('That contract offer is gone.', 404);
      if (c.buyer !== key) return err('That isn’t your contract.', 403);
      world.contracts.splice(world.contracts.indexOf(c), 1);
      gain(me.res, c.pay);
      save();
      return ok(key, null, { refunded: c.pay });
    }
    case 'tradecancel': {
      const i = world.trades.findIndex(x => x.id === String(body.trade || ''));
      if (i < 0) return err('That offer is gone.', 404);
      const tr = world.trades[i];
      if (tr.from !== key) return err('That isn’t your offer.', 403);
      world.trades.splice(i, 1);
      gain(me.res, tr.give);
      save();
      return ok(key, null, { refunded: tr.give });
    }
    case 'eventgive': {
      const ev = activeEvent();
      if (!ev || ev.kind !== 'drive') return err('There’s no donation drive right now.');
      const give = cleanAmt(body.give);
      if (give === null) return err('Those amounts don’t look right.');
      if (!Object.keys(give).length) return err('Pick something to give.');
      if (!canPay(me.res, give)) return err(`You need ${shortBy(me.res, give)} more.`);
      pay(me.res, give);
      const pts = Object.entries(give).reduce((a, [k, v]) => a + v * (EV_POINTS[k] || 1), 0);
      ev.progress += pts;
      ev.contrib[key] = (ev.contrib[key] || 0) + pts;
      if (ev.progress >= ev.goal) finishEvent(true);
      else for (const k of activePlayers()) notify(k, 'civ', { kind: 'eventprogress', progress: Math.floor(ev.progress), goal: ev.goal });
      save();
      return ok(key, null, { points: pts, hub: hubView(key) });
    }
    case 'eventattack': {
      const ev = activeEvent();
      if (!ev || ev.kind !== 'mothership') return err('There’s no mothership to strike right now.');
      const ids = Array.isArray(body.ships) ? body.ships.map(String).slice(0, 20) : [];
      const m = mods(me), t0 = now(), ships = [];
      for (const id of new Set(ids)) {
        const s = me.ships.find(x => x.id === id);
        if (!s) return err('That ship isn’t in your fleet.', 404);
        if (!SHIPS[s.cls].combat) return err(`${s.name} isn’t a fighting ship.`);
        if (s.mission) return err(`${s.name} is busy.`);
        if (s.hp <= 0) return err(`${s.name} needs repairs first.`);
        if (ev.attacked.includes(key + ':' + s.id)) return err(`${s.name} already had a go at this mothership.`);
        ships.push(s);
      }
      if (!ships.length) return err('Pick at least one fighting ship.');
      let dealt = 0;
      for (const s of ships) {
        const sst = shipStats(s, m);
        dealt += Math.round(sst.power * (0.85 + rand() * 0.3) * (0.5 + 0.5 * s.hp / sst.maxHp));
        s.hp = Math.max(0, Math.round(s.hp - sst.maxHp * (0.15 + rand() * 0.15)));
        s.hpT = t0;
        s.mission = { type: 'event', from: s.at, to: s.at, depart: t0, arrive: t0, arrived: true, leave: t0, back: t0 + Math.round(CFG.eventAwayMin * 60000 / CFG.speed) };
        ev.attacked.push(key + ':' + s.id);
      }
      ev.progress += dealt;
      ev.contrib[key] = (ev.contrib[key] || 0) + dealt;
      logTo(key, '🛸', `Your ships hit the Harrower Mothership for ${dealt} damage. They’ll be back in ${CFG.eventAwayMin} minutes.`);
      if (ev.progress >= ev.goal) finishEvent(true);
      else for (const k of activePlayers()) notify(k, 'civ', { kind: 'eventprogress', progress: Math.floor(ev.progress), goal: ev.goal });
      save();
      return ok(key, null, { dealt, hub: hubView(key) });
    }
    case 'shopbuy': {
      const id = String(body.item || ''), it = get(COSMETICS, id);
      if (!it || !it.price) return err('That isn’t in the shop.');
      if (me.cosmetics.includes(id)) return err('You already have that one.');
      const left = spend(key, it.price);
      if (left === false) return err(`You need 🫧 ${it.price} Bubbles for that.`);
      me.cosmetics.push(id);
      logTo(key, '🛍️', `You bought ${it.name}! Use it from ${it.kind === 'paint' ? 'the 🛸 Hangar' : 'your colony’s Overview'}.`);
      save();
      return ok(key, null, { item: id, bubbles: left });
    }
    case 'hat':
    case 'flag': {
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const v = String(body[t] || '');
      if (v && !me.cosmetics.includes(`${t}:${v}`)) return err('You don’t have that one yet. Find it in the 🌟 Hub shop.');
      planet.colony[t] = v || null;
      save();
      return ok(key, planet);
    }
    case 'legacyoffer': { // the Legacy Ship: what it costs and who can come
      if (!legacyDue(me)) return err('The Legacy Ship isn’t here for you.');
      return { me: playerView(key), offer: legacyOffer(key, me) };
    }
    case 'legacyboard': return legacyBoard(key, me, body);
    case 'legacyland': return legacyLand(key, me, body);
    case 'world': { // the planet you landed on (demo part A)
      const w = worldOf(me);
      if (!w) return err('Your people have not landed on a world yet.');
      if (worldSettle(key, me)) save();
      return { me: playerView(key), world: worldView(key, me) };
    }
    case 'worldexplore': return worldExplore(key, me, body);
    case 'tribe': return tribeAct(key, me, body); // demo part B: answer the delegation, trade, gift, tribute, pay off a raid
    case 'legacystrip': { // strip the Landing Hulk for Metal, once a real dome stands
      [planet, e] = ownColony(key, body.planet); if (e) return e;
      const col = planet.colony, i = col.buildings.findIndex(b => b.kind === 'hulk');
      if (i < 0) return err('There’s no Landing Hulk here.');
      if (!col.buildings.some(b => b.kind === 'dome' && b.level >= 1)) return err('Build a Habitat Dome first: your colonists need a roof.');
      col.buildings.splice(i, 1);
      gain(me.res, CFG.legacy.hulkStrip);
      col.pop = Math.min(col.pop, derive(planet).housing);
      logTo(key, '🔩', `You stripped the Landing Hulk for ${amtText(CFG.legacy.hulkStrip)}. There is no going back now.`);
      save();
      return ok(key, planet, { got: CFG.legacy.hulkStrip });
    }
    default: return err('Unknown request.');
  }
}

// A short summary for Get Info.
function summary(key) {
  const p = world && world.players[key];
  if (!p || !p.home) return null;
  const home = world.planets[p.home];
  if (!home || !home.colony) return null;
  settle(home);
  const d = derive(home);
  return { planet: home.id, name: home.name, type: home.type, hab: d.habTotal, tier: d.tier, pop: Math.floor(home.colony.pop), colonies: p.colonies.length, ships: (p.ships || []).length, trophies: Object.keys(p.trophies || {}).length };
}

// Every 30 s: battles, finished research/ships/missions, constructions, ripe crops, and new invasions.
function tick() {
  if (!world) return;
  const t = now();
  let changed = resolveDue(t);
  for (const [key, p] of Object.entries(world.players)) {
    const due = (p.research && p.research.done <= t) || (p.yard && p.yard.done <= t) || (p.ships || []).some(s => s.mission && ((!s.mission.arrived && s.mission.arrive <= t) || (s.mission.back && s.mission.back <= t)));
    if (due) { settlePlayer(key, t); changed = true; notify(key, 'civ', { kind: 'player' }); }
  }
  for (const p of Object.values(world.planets)) {
    const col = p.colony;
    if (!col) continue;
    if (col.buildings.some(b => b.done && b.done <= t)) { settle(p, t); changed = true; notify(col.owner, 'civ', { kind: 'colony', planet: p.id }); }
    const ready = col.plots.filter(x => x.crop && x.ready <= t).length;
    if (ready && ready > (col.notifiedReady || 0)) {
      col.notifiedReady = ready; changed = true;
      notify(col.owner, 'civ', { kind: 'crops', planet: p.id, name: p.name, ready });
    }
    // maybe some aliens show up
    const owner = world.players[col.owner];
    if (owner && devOf(col) >= CFG.invasionMinDev && t - col.founded >= CFG.invasionGraceHours * H / CFG.speed && t - (col.lastInv || 0) >= CFG.invasionCooldownHours * H / CFG.speed
      && t - (owner.seen || 0) < CFG.invasionActiveDays * 24 * H && t - (owner.made || 0) >= CFG.newPlayerShieldHours * H / CFG.speed && !activeInvasion(p.id)) {
      const chance = (30 * CFG.speed) / (CFG.invasionHours * 3600) * (1 + (mods(owner).invFreq || 0));
      if (rand() < chance) { spawnInvasion(p); changed = true; }
    }
  }
  // old trade offers go back to their owners
  for (const tr of [...world.trades]) if (tr.expires <= t) {
    world.trades.splice(world.trades.indexOf(tr), 1);
    const p = world.players[tr.from];
    if (p) { gain(p.res, tr.give); logTo(tr.from, '🤝', `Nobody took your trade offer, so ${amtText(tr.give)} came back to you.`); }
    changed = true;
  }
  // contracts: unsigned offers go back; running ones pay out as the seller's colonies settle, and end on time
  for (const c of [...world.contracts]) {
    if (c.status === 'open' && c.expires <= t) {
      world.contracts.splice(world.contracts.indexOf(c), 1);
      const p = world.players[c.buyer];
      if (p) { gain(p.res, c.pay); logTo(c.buyer, '📜', `Nobody signed your contract, so ${amtText(c.pay)} came back to you.`); }
      changed = true;
    } else if (c.status === 'active' && c.taxFrom <= t) {
      const sp = world.players[c.seller];
      if (sp) for (const id of sp.colonies) if (world.planets[id] && world.planets[id].colony) settle(world.planets[id], Math.min(t, c.end));
      if (c.end <= t) {
        c.status = 'done';
        logTo(c.buyer, '📜', `Your contract with ${c.sellerName} ended. You got ${Math.floor(c.got)} ${RES[c.res].name} in total.`);
        logTo(c.seller, '📜', `Your contract with ${c.buyerName} ended. Your ${RES[c.res].name} is all yours again.`);
      }
      changed = true;
    }
  }
  world.contracts = world.contracts.filter(c => c.status !== 'done' || t - c.end < 24 * H); // finished ones show for a day
  // galaxy events
  if (world.event && world.event.status === 'on' && world.event.end <= t) { finishEvent(world.event.progress >= world.event.goal && EVENTS[world.event.kind].coop); changed = true; }
  if (!world.nextEventAt) { world.nextEventAt = t + Math.round(CFG.eventFirstMin * 60000 / CFG.speed); changed = true; }
  if (!activeEvent(t) && t >= world.nextEventAt) {
    if (activePlayers(t).length) {
      const kinds = Object.keys(EVENTS).filter(k => !world.lastEvent || k !== world.lastEvent.kind);
      startEvent(kinds[Math.floor(rand() * kinds.length)]);
    } else world.nextEventAt = t + H;
    changed = true;
  }
  if (changed) save();
}

let tickTimer = null;
function init({ dataDir, notify: n, broadcast: b, award: a, spend: sp } = {}) {
  if (dataDir) DATA_DIR = dataDir;
  if (n) notify = n;
  if (b) broadcast = (text, who) => { addNews(who ? `${who}: ${text}` : text); b(text, who); };
  if (a) award = a;
  if (sp) spend = sp;
  load();
  clearInterval(tickTimer);
  tickTimer = setInterval(tick, 30000);
  tickTimer.unref();
}

module.exports = { init, api, flush, summary, tick, _world: () => world, _cfg: CFG, _spawn: (id, f) => spawnInvasion(world.planets[id], f), _setRand: f => { rand = f || Math.random; }, _startEvent: k => startEvent(k), _finishEvent: ok => finishEvent(ok), _moneyPerHour: k => moneyPerHour(k), _presLoc: k => presLoc(k), _setHarrow: at => { if (at == null) delete world.harrow; else world.harrow = { at }; } };
