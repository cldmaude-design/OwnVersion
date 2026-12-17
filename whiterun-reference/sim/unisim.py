import math
"""Unified nine-hold Whiterun Exchange sim (handoff section 13).

All nine holds trade at once on the reserve system, with every agreed feature as a switch
(see DEF below). Built from warsim40/41; formulas are copied from there unless noted "NEW".
Random streams are separate (noise / events / trades / misc / war) so A/B pairs stay matched.
"""
import random, sys, os
from types import SimpleNamespace
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get("WRE_EXCHANGE", "/home/claude/handoff/exchange"))
from exchange_data import BUSINESSES, WR_TRADERS, REGIONAL_TRADERS, TRADER_STYLES, PENNY_BIZ, PENNY_TRADERS, REGIONAL_PENNY, OUTSIDE_TRADERS

CITY = ["Whiterun", "Solitude", "Windhelm", "Riften", "Markarth", "Morthal", "Dawnstar", "Falkreath", "Winterhold"]
JARL = {0: ("Balgruuf", 0), 1: ("Elisif", 0), 2: ("Ulfric", 3), 3: ("Laila", 0), 4: ("Igmund", 5),
        5: ("Idgrod", 0), 6: ("Skald", 3), 7: ("Siddgeir", 4), 8: ("Korir", 0)}
SIDE0 = [1, 1, 2, 2, 1, 1, 2, 1, 2]
BORDER = [0x0FC, 0x030, 0x149, 0x085, 0x0A3, 0x053, 0x125, 0x019, 0x044]
POIS = {(0, 2): ["Heljarchen", "Valtheim Towers", "Anga's Mill"], (0, 3): ["Valtheim Towers", "Darkwater Pass", "Fort Greenwall"],
        (0, 6): ["Anga's Mill", "Loreius Farm", "Fort Dunstad"], (3, 7): ["Helgen", "Fort Greenwall", "Pinewatch"],
        (5, 6): ["Fort Snowhawk", "Stonehills", "Fort Dunstad"]}
HOME = {"Heljarchen": 0, "Valtheim Towers": 2, "Anga's Mill": 6, "Darkwater Pass": 3, "Fort Greenwall": 3, "Loreius Farm": 0,
        "Fort Dunstad": 6, "Helgen": 7, "Pinewatch": 7, "Fort Snowhawk": 5, "Stonehills": 5}
SC_FAM = {"Olfina Gray-Mane", "Eorlund Gray-Mane", "Fralia Gray-Mane", "Vignar Gray-Mane", "Avulstein Gray-Mane"}
IMP_FAM = {"Olfrid Battle-Born", "Idolaf Battle-Born", "Alfhild Battle-Born", "Jon Battle-Born", "Bergritte Battle-Born"}
WHALE = {0: 20000, 1: 20000, 2: 20000, 3: 20000, 4: 20000, 5: 3800, 6: 4200, 7: 3700, 8: 2200}
PFRAC = {5: .05, 6: .40, 7: .40, 8: .05}                       # temperaments (majors have no penny stocks)
JG = {7: (4000, .95), 8: (1500, .8), 6: (3000, .7), 5: (2500, .55)}   # gambling Jarls: (purse, eagerness)
GWSTOP_OLD = {8: (1.0, -.55), 6: (1.1, -.60), 5: (1.3, -.68), 7: (.68, -.40)}     # tuned without penny players (section 4)
GWSTOP = {8: (0.375, -.55), 6: (1.24, -.60), 5: (0.912, -.68), 7: (.68, -.40)}     # retuned 12 Nov for ruins that wait for help (about 1 in 10); earlier: Korir 1.25, Skald 1.65, Idgrod 2.28
PENNY_EV = {5: [1.6, 1.3, .55, .55], 6: [1.8, 1.25, .45, .5], 7: [1.6, 1.25, .6, .55], 8: [2.0, 1.25, .4, .35]}
NB = [len(BUSINESSES[c]) for c in range(9)]

DEF = dict(
    # economy core
    reserves=True, panic_all=True, small_panic=0.05, temper=True, gamble=True, pev=True, jshock=True,
    rescue=True, hype=True, rescue_target=0.20,
    resc_rush=0.30, resc_creep=None, ruin_bleed=0.0, resc_fizzle=None,   # NEW 16 Nov (test): ruin_bleed = daily slide of a gambling-ruined town's shops (price and normal value) while no Jarl signed up, until the ruin ends; resc_fizzle = (rush, rally) for a lone rescuer, e.g. (0.10, False); 2+ rescuers as normal
      # NEW 16 Nov (test): townsfolk's rush-in share on the first rescuer's day; resc_creep=(days, share of traders, share of purse): insiders buy in the days before the first rescuer (None = off)
    # war
    war=True, pairs=None, maxwars=1, force_war=None, dread=True, vc=True, contested_fx=True, outbreak=True,
    ind_whale=0.5, ind_int=0.03, ind_lead='battles',   # forced whale sale share, weekly interest on what's owed, lead measure for the tier ('battles' won or 'control' points)
    indem='spent', siege_ind_bonus=False, revanche=True, allyp=0.5, spoils=12000, sack_hit=0.90,
    # foreign money
    foreign='spread', daytrade=True, tariff=None, embargo_war=True,
    whale=True,
    # NEW: antagonism between rival pairs, and the mod's penny players (test category, off by default)
    antag=True, antag_p=0.25, penny_players=True,
    sk_cut=0.97, sk_bon=1.02, sk_dread=0.50, sk_vc=0.30,   # skirmish: loser's fixed cut, winner's bonus, reserve sell-off, victory confidence
    hr={5: (1.2, 1, 0.8, 0.10, 3, 2.5, 1.5), 6: (3, 1, 0.8, 0.10, 3, 2.5, 1.5), 8: (2, 1, 0.8, 0.10, 3, 2.5, 1.5)},   # high-risk towns (set hr={} for the old behaviour): {town: (trade impact x, herd trigger shares, herd cap, daily reserve deploy, extra allowance x (2 = tripled), reserve cap x purse, normal-value growth per trade (1 = 1% per 1000 gold))}
    shocks={5: 1/7, 6: 1/7, 8: 1/7},   # NEW: chance a day of a big shop story in a wild town (then a stampede); {} = off
    shock_up=(0.10, 0.25), shock_down=(0.20, 0.35), shock_join=0.6, shock_buy=(0.2, 0.6), shock_sell=(0.5, 1.0),
    shock_bscale={5: 1.0, 6: 1.0, 8: 1.0}, shock_nojarl=True, shock_pup=0.70, shock_tail=(0.15, (0.35, 0.5), (0.45, 0.6)),   # chance of a boom / disaster story, and their sizes
    whale_war=0.10,   # None = whale funds can't pay for battles; a number = most a battle may take, as a share of the whale (1.0 = no limit)
    plea=0, plea_town=None, plea_max=99, plea_day=5, plea_prop=0.5, plea_target=0.80,   # plea rescuers may spend up to plea_prop of their stake propping the Jarl's penny stock until his measure reaches plea_target
      # plea_day = days after the ruin that the player makes the plea
      # NEW: number of wealthiest Jarls guaranteed to rescue a gambling-ruined town after the player's plea (0 = no plea)
    ruin_wait=30,   # NEW: a gambling ruin lasts until help arrives or this many days pass (0 = old rule: 12-day minimum)
    ruin_freeze=True, ruin_quiet=True, ruin_noplay=True, loss_memory=30,   # ruin_noplay: the ruined Jarl can't gamble for 14 days; loss_memory: days a realised loss keeps counting (0 = forgotten at once)
      # ruin_quiet: market stories, shock days and penny stories pause for 14 days in a gambling-ruined town (dice still rolled)
      # NEW: a gambling ruin freezes the town: 14 days stagnant, 7 slow, then 5-20 days back to normal; a rescue or plea ends it
    drift=True, drift_lead=4, drift_days=2, drift_frac=0.25, drift_spend=0.15,   # NEW: stories planned ahead; insiders trade in the last days before
    rally=False, rally_trig=0.05, rally_in=0.25, rally_dur=(3, 7), rally_stop=0.03, rally_cool=21, rally_calm=7, rally_take=(0.5, 0.2), rally_fx=2.0, rally_events=True, rally_daily=0.0, rally_wspeed=0.5, rally_rand=0.0, rally_rise=True, rally_base=0.0, rally_drift=0.0, rally_relief=0.0, rally_hang=0.0, rally_hdays=14, rally_calmhang=False, big_panic=0.05, ob_near=False, ob_far=1/3, treaty_cool=0, rally_hshape='flat', rally_purse0=0.0, rally_purse=0.0, rally_wspeed0=0.0, rally_stick=None, panic_cd=0, rally_cd=0, track=False, rival_gain=False, rival_small=True, settle_next=True, rally_giveback=0.5, rally_fadedays=7,   # NEW 12 Nov: rallies (reverse panics)
    player=None, hw=None,   # NEW 12 Nov: hold-wide story mix per hold {c: (share of stories, [multipliers])}; None = 20%, ±5%
    panics=True,   # market panics (weekly fall / war outbreak); dread after battles and sacks still apply
    gwstop=None,   # override {town: (loss weight, cut-loss)} for the gambling Jarls
    pp_knife=True, pp_wait=3, pp_flee=True, pp_only=None,   # penny players: wait for the fall to stop / sell out on a collapse / 'gamb' or 'amb' only (diagnostic)
    # ONE switch for every EXPERIMENTAL feature (tell the user before every run whether it is on). 16 Nov (user): the
    # old items (inflation / gold sinks, bad weather, small-town murders, replacement shopkeeper) are open questions,
    # not in the sim. The switch now covers only PLAYER ACTIONS, and is ON by default (user, 16 Nov 12:30 am):
    # a simulated player ("the Dragonborn") who joins battles (their side wins pa_odds of the time), kills shopkeepers
    # (seen or unseen), pleads for ruined small towns, and makes big trades (16 Nov: real trading only: a rally or
    # panic follows only if the market's own rules start one; nothing is forced).
    experimental=True,
    pa_battle=0.25, pa_odds=0.8, pa_murder=1 / 45, pa_seen=0.5, pa_save=0.15, pa_trade=1 / 12,
    # NEW 15 Nov: BETA features, a group with its own switch, as in the mod (k4u, ON by default): a shopkeeper's death
    # passes half its crash to the rival shops (+37.5%, no 15% cap).
    beta=False,           # k4y (15 Nov): beta features off by default, as in the mod
    # NEW 15 Nov (user): bigger battles, 20% fixed / 80% real trading. Battle-day targets (medians): skirmish +8 / -8,
    # raid +10 / -10, siege winner +15 (taken or held; the loser as before). b2_fix: (loser cut, winner bonus);
    # b2_press: battle-day orders sized to move each of the hold's shops this far (real selling by its holders, real
    # buying with the winners' cash, up to b2_cash of it); b2_ruin: a sacked city's shops are sold down to this share of
    # normal value (under the 65% ruin line), so a sack always ruins it.
    battle2=True,         # confirmed by the user 15 Nov (mod k4v)
    b2_fix={'skirmish': (0.976, 1.016), 'raid': (0.97, 1.02), 'siege': (None, 1.03), 'failed': (0.95, 1.03)},   # losers ~30% fixed
    b2_cash=0.7, b2_ruin=0.63,
    b2_press={'skirmish': 0.2, 'skirmish_win': 0.09, 'raid': 0.25, 'raid_win': 0.105, 'siege': 0.0, 'failed': 0.0, 'siege_win': 0.27, 'failed_win': 0.155},   # battle-day order size (the 80%)
)


def exp_status(**kw):
    """One line to report before a run: whether the experimental switch is on, and which parts are active."""
    O = {**DEF, **kw}
    beta = " | BETA: " + ("ON" if O.get('beta') else "OFF")
    if not O.get('experimental'):
        return "EXPERIMENTAL: OFF" + beta
    parts = ["player actions (battles at %d%% odds, murders, pleas, big trades)" % round(O.get('pa_odds', 0.8) * 100)]
    return "EXPERIMENTAL: ON - " + "; ".join(parts) + beta
PROUD = {1, 2, 6, 7}          # Elisif, Ulfric, Skald, Siddgeir
TRADE_KINDS = {2}             # 'trade' businesses hit by a tariff (general goods / trading companies)


def make_traders():
    T = []
    for (n, ref, des, gold, sty, like, like2, hate) in WR_TRADERS:
        if n == "Maven Black-Briar": continue
        lean = 2 if n in SC_FAM else (1 if n in IMP_FAM else None)
        T.append(dict(n=n, c=0, st=TRADER_STYLES[sty], d=des, g=gold, start=gold, like=like, hate=hate, h=[0] * 6, lean=lean))
    for (n, ref, c, sty, des, gold, like, hate) in REGIONAL_TRADERS:
        names = [b['name'] for b in BUSINESSES[c]]
        T.append(dict(n=n, c=c, st=TRADER_STYLES[sty], d=des, g=gold, start=gold, like=names.index(like) if like else -1,
                      hate=names.index(hate) if hate else -1, h=[0] * 6, lean=None))
    return T


def sim(seed, days=180, **kw):
    O = SimpleNamespace(**{**DEF, **kw})
    for f_ in ('shocks', 'shock_bscale', 'gwstop'):
        if getattr(O, f_): setattr(O, f_, {int(c): v for c, v in getattr(O, f_).items()})
    rn = random.Random(seed * 7919 + 1); rev = random.Random(seed * 7919 + 2); rt = random.Random(seed * 7919 + 3)
    rm = random.Random(seed * 7919 + 4); rw = random.Random(seed * 7919 + 5)
    rl = random.Random(seed * 7919 + 10); ra = random.Random(seed * 7919 + 6); rp = random.Random(seed * 7919 + 7); rx = random.Random(seed * 7919 + 8); rr = random.Random(seed * 7919 + 9)   # rr: rescue arrival days only
    rq = random.Random(seed * 7919 + 11)   # rq: rallies only
    rcp = random.Random(seed * 7919 + 23)  # NEW 16 Nov: rescue creep (test option, own stream)
    rpa = random.Random(seed * 7919 + 21)  # EXPERIMENTAL player actions only (their own stream)
    PLOG = []; PH = {}; PMQ = []; PRUIN = {}
    wxlog = []                              # EXPERIMENTAL: (day, hold) with bad weather (ruined hold)
    side = list(SIDE0)
    price = {}; base = {}; vol = {}; penny = {}; KS = {}; NP = {}; PB = {}
    for c in range(9):
        KS[c] = [c * 6 + s for s in range(NB[c])]
        for s, b in enumerate(BUSINESSES[c]):
            k = c * 6 + s; price[k] = base[k] = float(b['base']); vol[k] = b['vol']; penny[k] = b.get('kind') == 9
        NP[c] = [k for k in KS[c] if not penny[k]]; PB[c] = [k for k in KS[c] if penny[k]]
    pfrac = {c: (PFRAC.get(c, .05) if O.temper else .05) for c in range(9)}
    PX = {c: (KS[c] if pfrac[c] >= 0.25 else NP[c]) for c in range(9)}   # panic check leaves pennies out unless the Jarl is a gambler
    T = make_traders(); TC = {c: [t for t in T if t['c'] == c] for c in range(9)}
    vgold = [0.0] * 9; vlog = {c: [0.0] for c in range(9)}; trlog = {c: [1500.0] for c in range(9)}; jrlog = {c: [(1.0, 0)] for c in range(9)}; wlog = {c: [float(WHALE[c])] for c in range(9)}
    tradeimp = [0.0] * 9; flow = {k: 0 for k in price}
    sk = {}                 # sacked holds: c -> dict(day, turn)
    D = [0]; STAMP = [False]
    GZ = {}   # gambling-ruin freeze per town: dict(day, slow, ramp, end)
    HR = {int(c): v for c, v in (O.hr or {}).items()}
    HRX = [HR[c][0] if c in HR else 1.0 for c in range(9)]
    HRG = [HR[c][6] if c in HR and len(HR[c]) > 6 else 0.0 for c in range(9)]
    fx = O.foreign is not None and O.reserves

    CTX = ['other']; DAYACC = {}; TOT = {}; NETT = {}; RISELOG = []
    def acc(cat, k, lg):
        if O.track: DAYACC.setdefault(cat, {}); DAYACC[cat][k] = DAYACC[cat].get(k, 0.0) + lg
    RIVAL_PAIRS = [(1, 4), (1, 2), (0, 3), (2, 3), (4, 0), (5, 6), (6, 8)]      # as in the mod (exchange_data.RIVALS)
    def rival_gain(k, loss, uncapped=False):                       # NEW: a big-city shop's bad news helps the same kind of shop in rival big cities
        c = k // 6; kind = BUSINESSES[c][k - c * 6].get('kind', 0)
        if not kind or kind == 9 or (c > 4 and not O.rival_small): return   # k4z5: neighbouring small towns too
        g = loss * 0.5 if uncapped else min(0.15, loss * 0.5)   # EXPERIMENTAL (14 Nov): a death passes half its crash, no cap
        if g < 0.01: return
        for r_ in range(9):
            if r_ == c or not any((c, r_) == p_ or (r_, c) == p_ for p_ in RIVAL_PAIRS): continue
            same = [r_ * 6 + s2 for s2 in range(NB[r_]) if BUSINESSES[r_][s2].get('kind') == kind]
            for k2 in same:
                m2 = 1 + g / max(1, len(same)) if len(same) > 1 else 1 + g
                price[k2] *= m2; acc('news: rival picks up trade', k2, math.log(m2)); RIVLOG.append((D[0], k, k2, m2))
    RIVLOG = []
    PLEAQ = {}     # NEW 14 Nov: {hold: day help lands} set by the player agent's plea
    def murder(k):  # NEW 14 Nov (mod CheckOwner / OwnerFalls): a shopkeeper dies: -75% now, normal value -40%, rivals gain
        price[k] *= 0.25; base[k] *= 0.6; rival_gain(k, 0.75, uncapped=True)   # k4z3: normal feature (was beta); DEAD.add(k)
    DEAD = set()
    def imp(k, q):
        kk = 0.0013 if penny[k] else 0.004 * HRX[k // 6]
        s_ = sk.get(k // 6)
        if q < 0 and s_ and s_['day'] <= D[0] <= s_['day'] + 7: kk *= 2      # sack v2: sales move prices twice as far
        m = 1 + kk * q / (1 + price[k] / 100); m = min(1.3, max(0.7, m)); vgold[k // 6] += abs(q) * price[k]
        if HRG[k // 6] and not penny[k] and not STAMP[0] and not gz_frozen(k // 6, D[0]): base[k] *= min(1.05, max(0.95, 1 + HRG[k // 6] * q * price[k] * 0.00001))   # high-risk towns: trading moves normal value
        price[k] *= m; tradeimp[k // 6] += abs(m - 1); flow[k] += q
        if O.track: acc(CTX[0], k, math.log(m))

    for t in T:
        c = t['c']; t['risk'] = t['d'] + {1: .2, 4: .25, 5: .15, 6: .05, 3: -.05, 2: -.1}.get(t['st'], 0); t['out'] = False; t['shock'] = False
        bw = max(2, t['start'] // 100); seedR = bw * 2 * 30 if O.reserves else 0
        t['R'] = seedR * (0.9 if fx else 1); t['F'] = seedR * 0.1 if fx else 0; t['FH'] = {}; t['RH'] = [0] * 6; t['rep'] = 0; t['drift'] = 0
        if t['lean'] is None: t['lean'] = side[c]
        budget = t['start'] * 4 // 10; pick = t['like'] if 0 <= t['like'] < NB[c] else rt.randrange(NB[c])
        for _ in range(6):
            if budget <= 0: break
            if 0 <= pick < NB[c] and pick != t['hate']:
                u = max(1, round(price[c * 6 + pick])); q = (budget // 2) // u + 1; t['h'][pick] += q; budget -= q * u
            pick = rt.randrange(NB[c])
        t['g'] = t['start'] * 6 // 10
    hist = {k: [v] for k, v in price.items()}
    PP = []                 # penny players: dict(t=trader or None, gold, start, app, gamb, home, P=[0]*4, rate)
    if O.penny_players:
        for t in T:
            if t['c'] == 0 and t['n'] in PENNY_TRADERS:
                a, g = PENNY_TRADERS[t['n']]; PP.append(dict(t=t, app=a, gamb=g, home=-1, P=[0] * 4, rate=0.5))
            elif t['c'] != 0 and t['n'] in REGIONAL_PENNY:
                a, g = REGIONAL_PENNY[t['n']]; PP.append(dict(t=t, app=a, gamb=g, home=(t['c'] - 5 if t['c'] >= 5 else -1), P=[0] * 4, rate=0.4))
        for (n, ref, c, hk, purse, a, g) in OUTSIDE_TRADERS:
            PP.append(dict(t=None, n=n, c=c, gold=float(purse), start=purse, app=a, gamb=g, home=hk, P=[0] * 4, rate=0.5))
    coll = {}; shocklog = []; storylog = []; tradelog = []; STORYQ = []
    tens = {}; tariffs = {}; antag_log = []; drift_t = []; pend_ultim = []     # antagonism state

    def ratio_mean(ks): return sum(price[k] / base[k] for k in ks) / len(ks)
    def idx(c, d=None, ks=None):
        ks = ks or KS[c]
        if d is None: return 100 * ratio_mean(ks)
        f = 1.001 ** d; return 100 * sum(hist[k][d] / (hist[k][0] * f) for k in ks) / len(ks)
    def fortune(c):
        j = c * 6 + JARL[c][1]; return max(idx(c) / 100, price[j] / base[j])

    wsize = {c: (WHALE[c] if O.whale else 0) for c in range(9)}
    wh = {c: dict(cash=wsize[c] * (0.9 if (fx and O.daytrade) else 1), sh=[0] * 6,
                  f=dict(cash=wsize[c] * 0.1 if (fx and O.daytrade) else 0, pos=None, cool=0)) for c in range(9)}
    mood = {c: dict(bad=False, since=0, calm=-99) for c in range(9)}
    panlog = []   # NEW: [hold, start day, cause, end day, end cause]
    def plog_start(c, d, cause):
        if not any(p_[0] == c and p_[3] is None for p_ in panlog): panlog.append([c, d, cause, None, None])
    def plog_end(c, d, cause):
        for p_ in panlog:
            if p_[0] == c and p_[3] is None: p_[3] = d; p_[4] = cause
    ral = {c: dict(on=False, start=0, end=0, peak=0.0, last=-99) for c in range(9)}; ral_ev = {}; rallylog = {c: [False] for c in range(9)}; rallies = []
    rs = {c: dict(cur=0, since=0, shock=None, n=0, days=0, hyped=None) for c in range(9)}
    jg = {c: dict(gold=JG[c][0], h=0, mem=[], ban=-1) for c in JG}; jr = {c: 1.0 for c in range(9)}; pnorm = {}
    tre = {c: 1500.0 for c in range(9)}; jsh = {c: 60 for c in range(9)}; reps = {}; invq = []; carry = {}; demob = {}
    debts = {}              # loser -> dict(to, amt)
    invs = []               # rescue investors
    W = None; wars = []; nwars = 0; outbreak_day = None; exhausted = {}; nextwar_ok = 8   # NEW 12 Nov: hold -> day it may fight again (60 days after a white peace, as in the mod)
    events = []; treaties = []; sacks = []; battles = []; rvs = []
    ruinlog = {c: [0] for c in range(9)}; moodlog = {c: [False] for c in range(9)}
    stats = dict(pleas=[], whale_war={}, homed=0.0, fled=0.0, fxval=[], daytrades=[], rescues=[], indem_paid=0.0, forced_whale=0.0)

    def atwar(c): return W is not None and W['on'] and c in (W['A'], W['B'])
    def gz_pull(c, d):     # share of the normal daily pull toward normal value during a gambling-ruin freeze
        g = GZ.get(c)
        if not g: return 1.0
        if d < g['slow']: return 0.0
        if d < g['ramp']: return 0.25
        if d < g['end']: return 0.25 + 0.75 * (d - g['ramp']) / max(1, g['end'] - g['ramp'])
        del GZ[c]; return 1.0
    def jmeasure(c, d, gw_):
        """Jarl's gambling measure: paper loss on what he holds plus (NEW) remembered realised losses, which fade over 30 days."""
        g_ = jg[c]; k_ = PB[c][0]; nm_ = g_['h'] * base[k_]; nw_ = g_['h'] * price[k_]
        mem_ = sum(a * max(0.0, 1 - (d - d0) / O.loss_memory) for a, d0 in g_['mem']) if O.loss_memory else 0.0
        g_['mem'] = [(a, d0) for a, d0 in g_['mem'] if d - d0 < O.loss_memory]
        return 1 - gw_ * (max(0, nm_ - nw_) + mem_) / max(1, g_['gold'] + nm_)
    def gz_frozen(c, d): g = GZ.get(c); return bool(g) and d < g['slow']
    QUIET = {}   # NEW: town -> last day of the 14-day news pause after a gambling ruin
    def quiet(c, d): return O.ruin_quiet and c in QUIET and d <= QUIET[c]
    def gz_lift(c):
        if c in GZ: del GZ[c]
    def locked(c):       # whale can't buy: sacked and not yet turned, indemnity still owed, or (NEW) its own town frozen by a gambling ruin
        s_ = sk.get(c)
        return gz_frozen(c, D[0]) or (s_ is not None and D[0] < s_['turn']) or (c in debts and debts[c]['amt'] > 0)

    def whale_val(c):
        w = wh[c]; return w['cash'] + sum(w['sh'][x] * price[c * 6 + x] for x in range(NB[c]))
    def whale_pay(c, need_):
        """Take up to need_ gold from the whale fund: cash first, then sell its shares. Returns gold raised."""
        if not O.whale_war or not O.whale or need_ <= 0: return 0.0
        w = wh[c]; cap_ = O.whale_war * whale_val(c); need_ = min(need_, cap_); got = min(w['cash'], need_); w['cash'] -= got
        for x in sorted(range(NB[c]), key=lambda x: -w['sh'][x] * price[c * 6 + x]):
            if got >= need_ - 1e-6: break
            k = c * 6 + x; q = min(w['sh'][x], int((need_ - got) / (price[k] * .97)) + 1)
            if q > 0: w['sh'][x] -= q; v = q * price[k] * .97; got += v; imp(k, -q)
        stats['whale_war'][c] = stats['whale_war'].get(c, 0) + got
        return got
    def can_fund(c):
        return tre[c] + (O.whale_war * whale_val(c) if (O.whale_war and O.whale) else 0)

    def pull(t, frac):
        c = t['c']
        for s_ in range(NB[c]):
            q = int(round(t['RH'][s_] * frac))
            if q > 0: k = c * 6 + s_; t['RH'][s_] -= q; t['R'] += q * price[k] * .97; imp(k, -q)

    def panic(c, d):
        old_ = CTX[0]; CTX[0] = 'panic selling'
        _panic(c, d); CTX[0] = old_
    def _panic(c, d):
        mood[c]['bad'] = True; mood[c]['since'] = d
        for t in TC[c]:
            if t['risk'] >= 0.6 and not O.panic_all: continue
            t['out'] = True; pull(t, 1.0 if (t['risk'] < 0.4 or O.panic_all) else 0.7)

    def rally_purse_buy(c, frac):                     # NEW: greed: townsfolk spend part of their own purse too
        ks = NP[c]
        for t in TC[c]:
            if t['out']: continue
            spend = t['g'] * frac
            for k in ks:
                q = int(spend / len(ks) / price[k])
                if q > 0: t['g'] -= int(q * price[k]); t['h'][k - c * 6] += q; imp(k, q)

    def rally_day(c, d, i0, px):
        old_ = CTX[0]; CTX[0] = 'rally buying and profit-taking'
        _rally_day(c, d, i0, px); CTX[0] = old_
    def _rally_day(c, d, i0, px):
        r = ral[c]; m = mood[c]; s_ = sk.get(c)
        if r.get('fade', 0) > 0:                                         # the boom fades: part of the gain in normal value goes
            for k in NP[c]: base[k] /= r['fstep']
            r['fade'] -= 1
        if r.get('hang', 0) > 0:                                         # the hangover: most of the climb slowly gives back
            if O.rally_hshape == 'ramp':                                 # NEW: starts gently, gives back more each day
                n_ = O.rally_hdays; i_ = n_ - r['hang'] + 1; f_ = r['hlog'] * i_ / (n_ * (n_ + 1) / 2)
                for k in NP[c]: price[k] /= math.exp(f_); acc('rally cool-off', k, -f_)
            else:
                for k in NP[c]: price[k] /= r['hstep']; acc('rally cool-off', k, -math.log(r['hstep']))
            r['hang'] -= 1
        if r['on'] and O.rally_drift > 0 and d < r['end'] and not m['bad']:   # the boom: the hold's shops climb a little every day
            for k in NP[c]: price[k] *= 1 + O.rally_drift; acc('rally climb', k, math.log(1 + O.rally_drift))
            r['ups'] = r.get('ups', 0) + 1
        if r['on'] and O.rally_base > 0 and d < r['end']:
            for k in NP[c]: base[k] *= 1 + O.rally_base
            r['up'] = r.get('up', 0) + 1
        if r['on'] and O.rally_purse > 0 and d > r['start'] and not m['bad'] and d < r['end']: rally_purse_buy(c, O.rally_purse)
        if r['on'] and O.rally_daily > 0 and d > r['start'] and not m['bad'] and d < r['end']:   # the town keeps piling in, day by day
            for t in TC[c]:
                if t['out']: continue
                spend = t['R'] * O.rally_daily
                for k in NP[c]:
                    q = int(spend / len(NP[c]) / price[k])
                    if q > 0: t['R'] -= q * price[k]; x = k - c * 6; t['RH'][x] += q; t.setdefault('rb', {}); t['rb'][x] = t['rb'].get(x, 0) + q; imp(k, q)
        if r['on']:
            r['peak'] = max(r['peak'], i0)
            if m['bad'] or d >= r['end'] or i0 < r['peak'] * (1 - O.rally_stop):   # the fade: half the town takes some profit
                rallies[r['ix']]['endwhy'] = 'panic' if m['bad'] else ('ran its course' if d >= r['end'] else '10% dip from the peak')
                if O.rally_base > 0 and r.get('up', 0) > 0:
                    r['fade'] = O.rally_fadedays; r['fstep'] = ((1 + O.rally_base) ** (r['up'] * O.rally_giveback)) ** (1 / O.rally_fadedays); r['up'] = 0
                stick = O.rally_stick and rq.random() < O.rally_stick.get(c, 0)   # NEW: now and then the boom holds: no cool-off
                rallies[r['ix']]['stuck'] = bool(stick)
                if not stick and (O.rally_hang if not isinstance(O.rally_hang, dict) else O.rally_hang[c]) > 0 and r.get('ups', 0) > 0:
                    hg = O.rally_hang[c] if isinstance(O.rally_hang, dict) else O.rally_hang
                    r['hang'] = O.rally_hdays; r['hstep'] = ((1 + O.rally_drift) ** (r['ups'] * hg)) ** (1 / O.rally_hdays)
                    r['hlog'] = math.log((1 + O.rally_drift) ** (r['ups'] * hg))
                r['ups'] = 0
                r['on'] = False; r['last'] = d; rec = rallies[r['ix']]; rec['end'] = d; rec['gain'] = i0 / rec['i0'] - 1
                for t in TC[c]:
                    if rq.random() < O.rally_take[0]:
                        for x, q0 in t.get('rb', {}).items():
                            q = min(t['RH'][x], int(q0 * O.rally_take[1]))
                            if q > 0: t['RH'][x] -= q; t['R'] += q * price[c * 6 + x] * .97; imp(c * 6 + x, -q)
                    t['rb'] = {}
            return
        cool = O.rally_cool[c] if isinstance(O.rally_cool, dict) else O.rally_cool
        cool = max(cool, O.rally_cd)                                         # NEW: a short cooldown after a rally
        trig = O.rally_trig[c] if isinstance(O.rally_trig, dict) else O.rally_trig
        if m['bad'] or d - r['last'] < cool or d - m['calm'] < O.rally_calm: return
        if (c in GZ and d < GZ[c]['slow']) or rs[c]['cur'] == 2 or (s_ and s_['day'] <= d < s_['turn'] + 5) or c in reps: return
        rose = O.rally_rise and d >= 7 and i0 > idx(c, d - 7, px) * (1 + trig)
        if O.track and d >= 7: RISELOG.append((d, c, i0 / idx(c, d - 7, px) - 1, trig))   # NEW (measurement only): how close each hold is to its rally trigger
        boom = O.rally_rand > 0 and rq.random() < O.rally_rand        # a boom: good news sets the town buying
        if not (rose or boom or (O.rally_events and ral_ev.get(c, -9) >= d - 1)): return
        r['on'] = True; r['start'] = d; r['end'] = d + rq.randint(*O.rally_dur); r['peak'] = i0
        r['ix'] = len(rallies); rallies.append(dict(c=c, start=d, end=None, i0=i0, why='rise' if rose else 'event', gain=None))
        if O.rally_purse0 > 0: rally_purse_buy(c, O.rally_purse0)
        if O.rally_wspeed0 > 0 and O.whale:                # NEW: the Jarl's fund jumps in on day one
            w = wh[c]; n = NB[c]; val = sum(w['sh'][x] * price[c * 6 + x] for x in range(n)); tot = val + w['cash']
            gap = (0.75 * tot - val) * O.rally_wspeed0; wbs = [x for x in range(n) if not penny[c * 6 + x]]
            for x in wbs:
                k = c * 6 + x; q = int(gap / len(wbs) / price[k])
                if q > 0 and w['cash'] >= q * price[k]: w['cash'] -= q * price[k]; w['sh'][x] += q; imp(k, q)
        ks = NP[c]
        for t in TC[c]:
            if t['out']: continue
            t['rb'] = {}
            spend = t['R'] * O.rally_in
            for k in ks:
                q = int(spend / len(ks) / price[k])
                if q > 0: t['R'] -= q * price[k]; x = k - c * 6; t['RH'][x] += q; t['rb'][x] = t['rb'].get(x, 0) + q; imp(k, q)

    def rush_in(c, frac):
        old_ = CTX[0]; CTX[0] = 'confidence returning (buying back)'
        _rush_in(c, frac); CTX[0] = old_
    def _rush_in(c, frac):          # citizens put part of their reserve cash into home (non-penny) shares
        ks = NP[c]
        for t in TC[c]:
            t['out'] = False; t['shock'] = False
            spend = t['R'] * frac
            for k in ks:
                q = int(spend / len(ks) / price[k])
                if q > 0: t['R'] -= q * price[k]; t['RH'][k - c * 6] += q; imp(k, q)

    def sell_foreign(t, only=None):
        got = 0.0
        for k in list(t['FH']):
            if only is not None and k // 6 != only: continue
            q = t['FH'].pop(k)
            if q > 0: v = q * price[k] * .97; got += v; imp(k, -q)
        t['F'] += got; return got

    def close_daytrade(c, why):
        f = wh[c]['f']; p = f['pos']
        if not p: return
        got = 0.0
        for k, q in p['sh'].items():
            got += q * price[k] * .97; imp(k, -q)
        profit = got - p['cost']; stats['daytrades'].append((c, p['hold'], D[0] - p['day'], round(profit), why))
        if profit > 0: wh[c]['cash'] += profit; f['cash'] += p['cost']      # the profit comes home
        else: f['cash'] += got
        f['pos'] = None; f['cool'] = D[0] + rm.randint(3, 5)

    def do_sack(c, d, victor):
        sk[c] = dict(day=d, turn=d + 7 + rm.randint(5, 10)); sacks.append(dict(c=c, day=d, turn=sk[c]['turn'], by=victor, pre=idx(c, None, NP[c])))
        for k in KS[c]: price[k] *= O.sack_hit; acc('war: battles and sacks', k, math.log(O.sack_hit))
        for t in TC[c]:
            t['out'] = True; t['shock'] = True; pull(t, 1.0)
            for s_ in range(NB[c]):                   # citizens sell half their normal holdings
                q = t['h'][s_] // 2
                if q > 0: k = c * 6 + s_; t['h'][s_] -= q; t['g'] += int(q * price[k] * .97); imp(k, -q)
            if t['rep'] > 0:                          # capital flight: the money that came home for the war leaves again
                out_ = min(t['R'], t['rep'] * 1.1); t['R'] -= out_; t['F'] += out_; stats['fled'] += out_; t['rep'] = 0; t['drift'] = 0
        mood[c]['bad'] = True; mood[c]['since'] = d; plog_start(c, d, 'sacked')
        j = c * 6 + JARL[c][1]; q = jsh[c]            # the Jarl's own stake is sold toward the indemnity
        if q > 0: jsh[c] = 0; tre[c] += q * price[j] * .97; imp(j, -q)
        for t in T:                                   # foreign money flees the sacked city
            if t['c'] != c and t['FH']: sell_foreign(t, only=c)
        for o in range(9):
            p = wh[o]['f']['pos']
            if p and p['hold'] == c: close_daytrade(o, 'sack')

    def battle_effects(kind, win, lose, att0, d):
        if O.battle2: return battle_effects2(kind, win, lose, att0, d)
        failed = kind == "siege" and win != att0
        if kind == "siege" and not failed:
            do_sack(lose, d, win)
        elif O.dread:
            frac = .5 if failed else {"skirmish": O.sk_dread, "raid": .60, "siege": 1.0}[kind]
            for t in TC[lose]:
                pull(t, frac)
                if t['risk'] < 0.4 or kind != "skirmish": t['out'] = True
            if kind != "skirmish": mood[lose]['bad'] = True; mood[lose]['since'] = d; plog_start(lose, d, 'lost a battle')
            cut = .95 if failed else {"skirmish": O.sk_cut, "raid": .95, "siege": .90}[kind]
            for k in KS[lose]: price[k] *= cut; acc('war: battles and sacks', k, math.log(cut))
        else:
            hit = .88 if failed else {"skirmish": rw.uniform(.88, .92), "raid": rw.uniform(.82, .86), "siege": rw.uniform(.75, .80)}[kind]
            for k in KS[lose]: price[k] *= hit; acc('war: battles and sacks', k, math.log(hit))
        if O.dread:
            bon = 1.03 if failed else {"skirmish": O.sk_bon, "raid": 1.03, "siege": 1.05}[kind]
            for k in KS[win]: price[k] *= bon; acc('war: battles and sacks', k, math.log(bon))
        if kind != "skirmish": ral_ev[win] = d             # NEW: a won raid or siege can start a rally
        if O.vc and O.reserves:                        # victory confidence (loot removed)
            if mood[win]['bad']: plog_end(win, d, 'won a battle')
            mood[win]['bad'] = False
            rush_in(win, {"skirmish": O.sk_vc, "raid": .30, "siege": .50}[kind])
        reps[lose] = (win, 3)

    def battle_effects2(kind, win, lose, att0, d):     # NEW 15 Nov: 20% fixed, 80% real buying and selling
        failed = kind == "siege" and win != att0
        key = 'failed' if failed else kind
        if key not in O.b2_fix: key = 'raid'                # e.g. a counter-attack
        cut, bon = O.b2_fix[key]
        old_ = CTX[0]; CTX[0] = 'war: battle-day trading'
        if kind == "siege" and not failed:
            do_sack(lose, d, win)                           # the sacked city: as before
            sack_to_ruin(lose)                              # NEW 15 Nov: and it always lands in ruin
        elif failed:                                        # the beaten attacker: as before
            for t in TC[lose]:
                pull(t, .5); t['out'] = True
            mood[lose]['bad'] = True; mood[lose]['since'] = d; plog_start(lose, d, 'lost a battle')
            for k in KS[lose]: price[k] *= .95; acc('war: battles and sacks', k, math.log(.95))
        else:
            for k in KS[lose]: price[k] *= cut; acc('war: battles and sacks', k, math.log(cut))
            battle_trade(lose, -O.b2_press[key])            # the town's holders sell
            for t in TC[lose]:
                if t['risk'] < 0.4 or kind != "skirmish": t['out'] = True
            if kind != "skirmish": mood[lose]['bad'] = True; mood[lose]['since'] = d; plog_start(lose, d, 'lost a battle')
        for k in KS[win]: price[k] *= bon; acc('war: battles and sacks', k, math.log(bon))
        battle_trade(win, O.b2_press[key + '_win'] if key + '_win' in O.b2_press else O.b2_press[key])   # the town buys in
        CTX[0] = old_
        if kind != "skirmish": ral_ev[win] = d
        if mood[win]['bad']: plog_end(win, d, 'won a battle')
        mood[win]['bad'] = False
        for t in TC[win]: t['out'] = False; t['shock'] = False
        reps[lose] = (win, 3)

    def sack_to_ruin(c):
        """A sacked city always falls into ruin (user, 15 Nov): its holders sell until each shop is at about
        O.b2_ruin (63%) of normal value, just under the ruin line (65%); if they can't sell enough, the fixed cut
        does the rest."""
        for k in NP[c]:
            want = O.b2_ruin * base[k]
            if price[k] > want:
                f_ = 1 - want / price[k]
                one_trade(c, k, -f_)
            if price[k] > want:
                acc('war: battles and sacks', k, math.log(want / price[k])); price[k] = want
        j = c * 6 + JARL[c][1]
        if price[j] > O.b2_ruin * base[j]: price[j] = O.b2_ruin * base[j]

    def battle_trade(c, f):
        for k in KS[c]:
            one_trade(c, k, f)

    def one_trade(c, k, f):
        """Real battle-day orders sized to move this shop by about f (e.g. -0.064), filled by the hold's own traders
        (main and reserve shares, or their cash), its whale and outsiders holding its shares, in proportion to what
        they hold; less if they don't hold enough."""
        if True:
            s_ = k - c * 6
            kk = 0.0013 if penny[k] else 0.004 * HRX[c]
            need = abs(f) * (1 + price[k] / 100) / kk
            if f < 0:
                pool = [(t, 'h') for t in TC[c] if t['h'][s_] > 0] + [(t, 'RH') for t in TC[c] if t['RH'][s_] > 0]
                fpool = [t for t in T if t['c'] != c and t['FH'].get(k, 0) > 0]          # outsiders holding shares here
                have = sum(t[w][s_] for t, w in pool) + (wh[c]['sh'][s_] if O.whale else 0) + sum(t['FH'][k] for t in fpool)
                if have <= 0: return
                share = min(1.0, need / have)
                for t in fpool:
                    q = int(round(t['FH'][k] * share))
                    if q > 0: t['FH'][k] -= q; t['F'] += q * price[k] * .97; imp(k, -q)
                for t, w in pool:
                    q = int(round(t[w][s_] * share))
                    if q <= 0: continue
                    got = q * price[k] * .97; t[w][s_] -= q
                    if w == 'h': t['g'] += got
                    else: t['R'] += got
                    imp(k, -q)
                if O.whale:
                    q = int(round(wh[c]['sh'][s_] * share))
                    if q > 0: wh[c]['cash'] += q * price[k] * .97; wh[c]['sh'][s_] -= q; imp(k, -q)
            else:
                pool = [t for t in TC[c] if t['R'] + t['g'] > 0]
                cash = sum(t['R'] + t['g'] for t in pool) + (wh[c]['cash'] if O.whale else 0)
                money = min(cash * O.b2_cash, need * price[k])  # at most this share of the town's cash per shop
                if money <= 0: return
                share = money / cash
                for t in pool:
                    q = int((t['R'] + t['g']) * share / price[k])
                    if q <= 0: continue
                    cost = q * price[k]
                    take = min(t['R'], cost); t['R'] -= take; t['g'] -= cost - take
                    t['RH'][s_] += q; imp(k, q)
                if O.whale:
                    q = int(wh[c]['cash'] * share / price[k])
                    if q > 0: wh[c]['cash'] -= q * price[k]; wh[c]['sh'][s_] += q; imp(k, q)

    def end_war(d, how):
        W['on'] = False; W['end'] = d; W['how'] = how
        for c in (W['A'], W['B']):
            if c not in sk or sk[c]['day'] < W['start']:
                for t in TC[c]: t['drift'] = rm.randint(7, 14) if t['rep'] > 0 else 0   # money drifts abroad again over 1-2 weeks

    def make_treaty(d, win, lose, kind, failed_by_demander=False):
        A, B = W['A'], W['B']; lead = abs(W['ctl'][A] - W['ctl'][B]); sacked = kind == 'sack'
        if O.treaty_cool: exhausted.update({A: d + O.treaty_cool, B: d + O.treaty_cool})   # NEW: no new war for these two for a while
        own = {}
        for e in W['bat']: own[e['place']] = e['win']
        hm = dict(HOME); hm["the farms and mills of " + CITY[A]] = A; hm["the farms and mills of " + CITY[B]] = B
        cand = [p for p, o in own.items() if o == win and hm.get(p, win) != win and not p.startswith("the walls")]
        farms = "the farms and mills of " + CITY[lose]
        if sacked and farms not in cand: cand.append(farms)
        rw.shuffle(cand)
        p0 = min(.90, .45 + .12 * (lead - 2)) + (.15 if sacked else 0) - (.20 if failed_by_demander else 0); got = []
        for p in cand:
            if rw.random() < max(.05, p0 - .20 * len(got)): got.append(p)
        if O.indem == 'spent':      # NEW (12 Nov): the winner's war spending (treasury + whale) x a tier set by the lead
            bl = abs(sum(e['win'] == win for e in W['bat']) - sum(e['win'] == lose for e in W['bat']))
            tl = bl if O.ind_lead == 'battles' else lead
            tier = {0: .45, 1: .45, 2: .45, 3: .66, 4: .90}.get(tl, 1.10)
            if sacked: tier = max(.80, tier)
            prop = W['spent'][win] * tier * (.6 if failed_by_demander else 1); pacc = 1.0
        elif O.indem == 'punish':
            prop = 1000 * lead * (1.5 if sacked else 1) * (1.25 if (sacked and O.siege_ind_bonus) else 1) * (.6 if failed_by_demander else 1)
            pacc = min(.99, .75 + .08 * (lead - 2)) + (.10 if sacked else 0)
        else:
            prop = 700 * lead * (.6 if failed_by_demander else 1) if not sacked else 1500 + 500 * lead
            pacc = 1.0 if sacked else max(.15, min(1, 1.25 - prop / 2000))
        acc = rw.random() < pacc; ind = int(prop) if acc else 0
        now_ = min(ind, tre[lose]); tre[lose] -= now_; rest = ind - now_; forced = 0.0
        if rest > 0 and O.indem in ('punish', 'spent') and O.whale:     # forced sales from the whale fund, up to half of it
            w = wh[lose]; val = sum(w['sh'][s_] * price[lose * 6 + s_] for s_ in range(NB[lose])); cap = (val + w['cash']) * O.ind_whale
            need = min(rest, cap)
            if w['cash'] < need:
                for s_ in range(NB[lose]):
                    k = lose * 6 + s_; q = w['sh'][s_]
                    if q > 0 and w['cash'] < need:
                        q = min(q, int((need - w['cash']) / (price[k] * .97)) + 1); w['sh'][s_] -= q; w['cash'] += q * price[k] * .97; imp(k, -q)
            forced = min(need, w['cash']); w['cash'] -= forced; rest -= forced; stats['forced_whale'] += forced
        if rest > 0: debts[lose] = dict(to=win, amt=rest)
        paid = now_ + forced; stats['indem_paid'] += paid
        if paid > 0: invq.append([win, paid / 7, 7])
        invq.append([win, tre[win] / 7, 7]); tre[win] = 0; demob[win] = d + 14
        tr = dict(day=d, win=win, lose=lose, kind=kind, lead=lead, cand=cand, got=got, prop=int(prop), ind=ind, acc=acc, now=int(now_),
                  forced=int(forced), owed=int(rest), spent=int(W['spent'][win]), tier=tier if O.indem == 'spent' else None, blead=(bl if O.indem == 'spent' else None), lspent=int(W['spent'][lose]), failed=failed_by_demander, paidoff=(d if rest <= 0 else None))
        treaties.append(tr); W['treaty'] = tr
        if (min(A, B), max(A, B)) in tens: tens[(min(A, B), max(A, B))] = 10.0
        events.append(dict(d=d, kind='treaty' if sacked else 'talks', win=win, lose=lose))
        if sacked and O.revanche and W.get('rv') is None:
            same = [h for h in range(9) if side[h] == side[lose] and h not in (A, B)]
            W['rv'] = dict(lose=lose, win=win, start=d + 7, attack=d + 21 + rw.randint(1, 8),
                           ally=(rw.choice(same) if same and rw.random() < O.allyp else None), done=False, chest=0.0)
            rvs.append(W['rv'])

    def settle(d, att_lead_failed=None):
        """War over without a sack: talks at a lead of 2+, otherwise white peace."""
        A, B = W['A'], W['B']; diff = W['ctl'][A] - W['ctl'][B]
        lead_ = A if diff > 0 else (B if diff < 0 else None)
        if lead_ is not None and abs(diff) >= 2:
            W['peace'] = (d + 2, lead_, B if lead_ == A else A, 'talks', att_lead_failed == lead_)
        else:
            W['wp'] = dict(day=d, lead=lead_, until=d + 7); exhausted.update({A: d + 60, B: d + 60})
            if (min(A, B), max(A, B)) in tens: tens[(min(A, B), max(A, B))] = 10.0
            events.append(dict(d=d, kind='white peace', win=lead_, lose=None))

    def rivals():
        if O.pairs is not None: return list(O.pairs)
        return [(a, b) for a in range(9) for b in range(a + 1, 9) if BORDER[a] >> b & 1 and side[a] != side[b]]

    for d in range(1, days + 1):
        D[0] = d
        cont = W['contested'] if (W and W['on'] and O.contested_fx) else None
        # 1. noise, inflation, pull to normal value
        for k in price:
            c = k // 6; v = vol[k] * 0.6
            if not gz_frozen(c, d): base[k] *= 1.001
            if cont is not None and c == cont: price[k] *= 0.997; acc('war', k, math.log(0.997))
            u_n = rn.uniform(-v, v); p = price[k] * (1 + u_n); s_ = sk.get(c); p0_ = p
            p += (base[k] - p) * (0.0 if (s_ and s_['day'] < d < s_['turn']) else .03 * gz_pull(c, d)); price[k] = max(p, 1)
            if O.track: acc('daily noise', k, math.log(1 + u_n)); acc('pull to normal value', k, math.log(price[k] / p0_))
        CTX[0] = 'insiders (trading ahead of news)'
        # 2. market stories (NEW option: planned drift_lead days ahead, with insiders trading in the last drift_days)
        todays = []
        for c in range(9):
            ks = KS[c]
            if rev.random() < .12:
                if rev.random() < (O.hw[c][0] if O.hw else .2):
                    m = rev.choice(O.hw[c][1] if O.hw else [.95, 1.05]); todays.append((c, -1, m))
                else:
                    k = rev.choice(ks); m = rev.choice([.85, .88, 1.12, 1.15, 1.2]); todays.append((c, k, m))
            if rev.random() < .02:
                m = rev.choice([.92, .94, 1.04]); todays.append((c, -2, m))
        if O.drift:
            for (c, k, m) in todays: STORYQ.append((d + O.drift_lead, c, k, m))
            due = [x for x in STORYQ if x[0] == d]; STORYQ[:] = [x for x in STORYQ if x[0] > d]
            # insiders: in the last drift_days before a shop's story, some of its hold's traders trade ahead of it
            for (S, c, k, m) in STORYQ:
                if k < 0 or not (S - O.drift_days <= d < S) or quiet(c, S): continue
                up = m > 1; s_ = k - c * 6
                for t in TC[c]:
                    if rl.random() >= O.drift_frac: continue
                    if up:
                        q = int(t['g'] * O.drift_spend / price[k])
                        if q > 0: t['g'] -= int(q * price[k]); t['h'][s_] += q; imp(k, q)
                    else:
                        q = int(t['h'][s_] * O.drift_spend * 3); q2 = int(t['RH'][s_] * O.drift_spend * 3)
                        if q > 0: t['h'][s_] -= q; t['g'] += int(q * price[k] * .97); imp(k, -q)
                        if q2 > 0: t['RH'][s_] -= q2; t['R'] += q2 * price[k] * .97; imp(k, -q2)
            todays = [(c, k, m) for (S, c, k, m) in due]
        for (c, k, m) in todays:
            if quiet(c, d): continue
            if k >= 0:
                price[k] *= m; acc('news: shop story', k, math.log(m))
                if O.rival_gain and m < 1: rival_gain(k, 1 - m)
            else:
                for k2 in KS[c]: price[k2] *= m; acc('news: hold-wide story' if k == -1 else 'news: hold-wide shock', k2, math.log(m))
            storylog.append((d, c, k, m))
        if O.pev:
            for c in range(5, 9):
                for k in PB[c]:
                    if pnorm.get(k):
                        base[k] *= 1.01
                        if base[k] >= pnorm[k]: base[k] = pnorm[k]; pnorm[k] = 0
                    elif rev.random() < .004:
                        u_ = rev.uniform(.08, .15)
                        if not quiet(c, d): pnorm[k] = base[k]; base[k] *= 0.4; price[k] *= u_; coll[k] = d   # NEW: no penny collapse during a ruin's news pause
                    if rev.random() < .048:
                        m_ = rev.choice(PENNY_EV[c])
                        if not quiet(c, d): price[k] *= m_                                                   # NEW: no penny stories during the pause
                    price[k] = min(max(price[k], base[k] * .15), base[k] * 4)
        CTX[0] = 'shock stampedes'
        # 2b. wild-town shocks (NEW): a story hits one shop, then the town stampedes into or out of it
        for c, pch in (O.shocks or {}).items():
            if rx.random() >= pch or (c in sk and d < sk[c]['turn']): continue
            ks_ = [k for k in NP[c] if not (O.shock_nojarl and k == c * 6 + JARL[c][1])] or NP[c]
            k = rx.choice(ks_); up = rx.random() < O.shock_pup
            big = rx.random() < O.shock_tail[0]; live = not quiet(c, d)
            mv_ = (1 + rx.uniform(*(O.shock_tail[1] if big else O.shock_up))) if up else (1 - rx.uniform(*(O.shock_tail[2] if big else O.shock_down)))
            p0 = price[k]; s_ = k - c * 6; STAMP[0] = True
            if live: price[k] *= mv_
            for t in TC[c]:
                if rx.random() >= O.shock_join * (1.3 if t['st'] in (1, 4) else 1.0): continue
                if up:
                    spend = (t['R'] + t['g'] * 0.3) * rx.uniform(*O.shock_buy) * O.shock_bscale.get(c, 1.0); q = int(spend / price[k]) if live else 0
                    if q > 0:
                        fromR = min(t['R'], q * price[k]); t['R'] -= fromR; t['g'] -= q * price[k] - fromR
                        t['RH'][s_] += q; imp(k, q)
                else:
                    f = rx.uniform(*O.shock_sell)
                    q1 = int(t['RH'][s_] * f) if live else 0; q2 = int(t['h'][s_] * f) if live else 0
                    if q1 > 0: t['RH'][s_] -= q1; t['R'] += q1 * price[k] * .97; imp(k, -q1)
                    if q2 > 0: t['h'][s_] -= q2; t['g'] += int(q2 * price[k] * .97); imp(k, -q2)
            STAMP[0] = False
            if live: shocklog.append((d, c, k, up, (price[k] / p0 - 1) * 100))
        CTX[0] = 'traders buying and selling'
        # 3. traders
        repgold = {}
        ob = O.outbreak and outbreak_day == d
        for t in T:
            c = t['c']; wage = max(2, t['start'] // 100) if t['g'] < t['start'] * 3 else 0
            if c in reps:
                w_, left = reps[c]; pay = wage // 2 + 1; repgold[w_] = repgold.get(w_, 0) + pay; wage -= min(wage, pay)
            if O.reserves:
                hx = HR.get(c); extra = wage * (hx[4] if hx and len(hx) > 4 else 2)
                tot = t['R'] + t['F'] + sum(t['RH'][s_] * price[c * 6 + s_] for s_ in range(NB[c])) + sum(q * price[k] for k, q in t['FH'].items())
                if tot >= t['start'] * (hx[5] if hx and len(hx) > 5 else 1.5): extra = 0
                if fx and not atwar(c): t['R'] += extra * .9; t['F'] += extra * .1
                else: t['R'] += extra
                if t['drift'] > 0 and t['rep'] > 0 and not atwar(c):      # after a war with no sack the money drifts abroad again
                    mv = min(t['R'], t['rep'] / t['drift']); t['R'] -= mv; t['F'] += mv; t['rep'] -= mv; t['drift'] -= 1
            t['g'] += wage
            near_ = (not O.ob_near) or (W and (c in (W['A'], W['B']) or BORDER[c] >> W['A'] & 1 or BORDER[c] >> W['B'] & 1))
            if ob and sum(t['h']) > 0 and rm.random() < (0.6 if near_ else 0.6 * O.ob_far):        # war jitters: sell a quarter of the biggest holding (NEW: far holds less)
                ss = max(range(len(t['h'])), key=lambda s_: t['h'][s_] * price[c * 6 + s_] if s_ < NB[c] else -1); q = max(1, t['h'][ss] // 4)
                k = c * 6 + ss; t['h'][ss] -= q; t['g'] += int(q * price[k] * .97); imp(k, -q)
                continue
            s_ = sk.get(c)
            if s_ and s_['day'] < d <= s_['day'] + 7: continue          # nobody in a sacked city buys (or trades) for a week
            if rt.random() >= 0.15 + t['d'] * 0.6: continue
            sty = t['st']; best = -1000; worst = 1000; bs = ss = -1
            for s in range(NB[c]):
                k = c * 6 + s; ratio = price[k] / base[k]; hk = hist[k]; past = hk[-8] if len(hk) >= 8 else hk[0]; week = (price[k] / past - 1) * 100
                if sty == 1: sc = week; ssc = week
                elif sty == 2: sc = (1 - ratio) * 100; ssc = sc
                elif sty == 3: sc = (1 - ratio) * 50 + (15 if s == t['like'] else 0); ssc = 50 - (ratio - 1) * 100
                elif sty == 4: sc = price[k] / 10; ssc = rt.uniform(-20, 40)
                elif sty == 5: sc = rt.uniform(-20, 20); ssc = rt.uniform(-20, 20)
                else:
                    sc = (1 - ratio) * 40 + (20 if s == t['like'] else 0); ssc = 10
                    if s == t['hate']: sc = ssc = -1000
                if s == t['hate'] and sty != 6: sc -= 30
                if sc > best: best, bs = sc, s
                if t['h'][s] > 0 and ssc < worst: worst, ss = ssc, s
            sell = False
            if ss >= 0: sell = {1: worst < -4, 2: worst < -8, 3: worst < 35, 6: (worst < -500 or rt.random() < .15)}.get(sty, worst < 0 and rt.random() < .5)
            if sell:
                q = min(t['h'][ss] // 3 + 1, t['h'][ss]); k = c * 6 + ss; t['h'][ss] -= q; t['g'] += int(q * price[k] * .97); imp(k, -q); continue
            if bs < 0: continue
            if not {1: best > 3, 2: best > 6, 3: best > 10, 4: t['g'] > t['start'] / 2, 5: best > 5}.get(sty, best > 12): continue
            k = c * 6 + bs; u = max(1, round(price[k])); q = int(t['g'] * rt.uniform(.1, .3)) // u
            if q > 0: t['h'][bs] += q; t['g'] -= q * u; p_ = price[k]; imp(k, q); tradelog.append((d, k, t['n'], q * u, price[k] / p_ - 1))
        if PP:                                   # the mod's NpcPennyDecide / RegionalPenny, 5% broker cut each way
            for p in PP:
                t = p['t']
                if O.pp_only and (p['gamb'] != (O.pp_only == 'gamb')): continue
                if O.pp_flee:                     # a collapse: everyone holding it sells out the same day
                    for kk, b in enumerate(PENNY_BIZ):
                        if coll.get(b) == d and p['P'][kk] > 0:
                            q = p['P'][kk]; p['P'][kk] = 0; got = int(q * max(1, round(price[b])) * .95); imp(b, -q)
                            if t is None: p['gold'] += got
                            else: t['g'] += got
                if t is None and p['gold'] < p['start'] * 3: p['gold'] += max(2, p['start'] // 100)
                if rp.random() >= p['app'] * p['rate']: continue
                best = -1000.0; pk = -1
                for kk, b in enumerate(PENNY_BIZ):
                    if p['gamb']:
                        hb = hist[b]; old = hb[-7] if len(hb) >= 7 else hb[0]; sc = abs(price[b] / old - 1) + rp.uniform(0, .15)
                    else: sc = 1 - price[b] / base[b]
                    if kk == p['home']: sc += .25
                    if sc > best: best, pk = sc, kk
                b = PENNY_BIZ[pk]
                if O.pp_knife and not p['gamb']:      # the ambitious won't catch a falling knife
                    hb = hist[b]; w_ = O.pp_wait
                    falling = len(hb) > w_ and min(hb[-w_:]) < hb[-w_ - 1] if len(hb) > w_ else False
                    if falling or (coll.get(b) is not None and d - coll[b] < 7): p['_skipbuy'] = True
                    else: p['_skipbuy'] = False
                else: p['_skipbuy'] = False
                unit = max(1, round(price[b])); gain = price[b] / base[b] - 1; h = p['P']
                sell = h[pk] > 0 and ((gain >= .30 or gain <= -.40 or rp.random() < .2) if p['gamb'] else gain >= .25)
                if sell:
                    q = h[pk] if p['gamb'] else min(h[pk], max(1, h[pk] // 2)); h[pk] -= q; got = int(q * unit * .95)
                    if t is None: p['gold'] += got
                    else: t['g'] += got
                    imp(b, -q)
                elif not p['_skipbuy']:
                    gold = p['gold'] if t is None else t['g']
                    q = min(60, int(gold * (rp.uniform(.2, .5) if p['gamb'] else rp.uniform(.05, .15)) / 1.05) // unit)
                    if q >= 1:
                        cost = int(q * unit * 1.05) + 1
                        if t is None: p['gold'] -= cost
                        else: t['g'] -= cost
                        h[pk] += q; imp(b, q)
        CTX[0] = 'rescues and other'
        # 4. confidence, ruin, rescues (every hold)
        for c in range(9):
            m = mood[c]; s_ = sk.get(c); px = PX[c]
            if O.reserves:
                i0 = idx(c, None, px)
                trig = (O.small_panic if c >= 5 else O.big_panic)
                fell = d >= 7 and i0 < idx(c, d - 7, px) * (1 - trig)
                if O.panic_cd and d - m['calm'] < O.panic_cd: fell = False      # NEW: a short cooldown after a panic (wars and battles still count)
                if O.rally and O.rally_calmhang and (ral[c].get('hang', 0) > 0 or ral[c]['on']): fell = False   # NEW: a boom cooling off is no reason to panic
                ob_c = ob and ((not O.ob_near) or (W and (c in (W['A'], W['B']) or BORDER[c] >> W['A'] & 1 or BORDER[c] >> W['B'] & 1)))   # NEW: only the warring holds and their neighbours panic
                if O.panics and not m['bad'] and not (s_ and s_['day'] <= d < s_['turn'] + 5) and (ob_c or fell): panic(c, d); plog_start(c, d, 'war outbreak' if ob_c else 'weekly fall')
                elif m['bad']:
                    if s_ and s_['day'] <= d < s_['turn'] + 5: ok = d >= s_['day'] + 2
                    else: ok = d - m['since'] >= 7 and rm.random() < 0.10 * (d - m['since'] - 6)
                    if ok:
                        m['bad'] = False; m['calm'] = d; plog_end(c, d, 'after a sack' if (s_ and s_['day'] <= d < s_['turn'] + 5) else 'confidence returned')
                        if O.rally and O.rally_relief > 0 and rq.random() < O.rally_relief: ral_ev[c] = d   # NEW: relief rally
                if O.rally: rally_day(c, d, i0, px)
            # ruin state (the mod's DownturnFor rule)
            r_ = rs[c]; hr_ = ratio_mean(NP[c]); j = c * 6 + JARL[c][1]; jstk = price[j] / base[j]; jj = min(jstk, jr[c]); gm = jr[c] < jstk; cur = r_['cur']
            gw_on = O.ruin_wait and r_.get('gwait') is not None and cur == 2
            if cur == 2 and c in PLEAQ and d >= PLEAQ[c]:     # NEW 14 Nov (mod k4t / mini game): the player's plea lands
                PLEAQ.pop(c); gz_lift(c); r_['helped'] = True; QUIET.pop(c, None); r_['plea'] = d
                if O.experimental:                                # 16 Nov: as in the mod, the five richest Jarls not at war buy in at once
                    rich_ = sorted([o for o in range(9) if o != c and not atwar(o)], key=lambda o: -whale_val(o))[:5]
                    for i_, o in enumerate(rich_):
                        invs.append(dict(o=o, c=c, start=d, amt=None, plea=True, rich=True, left=0, sh={}, cost=0.0, state='wait', done=None,
                                         got=0.0, ruin=r_.get('since', d), lead=(i_ == 0)))
            if gw_on:      # NEW: a gambling ruin waits for help: it ends when the first rescuer buys (or a plea), or after ruin_wait days
                if r_.get('helped') or d - r_['gwait'] >= O.ruin_wait: nw_ = 0; r_['gwait'] = None; r_['grace'] = d + 7
                else: nw_ = 2
            elif d < r_.get('grace', -1): nw_ = 0          # no falling straight back into ruin for 7 days
            elif jj <= .65 or hr_ <= .65: nw_ = 2
            elif cur == 2 and (jj <= .70 or hr_ <= .70): nw_ = 2
            elif cur == 2 and c >= 5 and (jj <= .75 or (d - r_['since'] < 12 and not (r_.get('plea') and d >= r_['plea']))): nw_ = 2   # a plea removes the 12-day minimum
            else: nw_ = 0
            if nw_ == 2 and cur != 2:
                r_['since'] = d; r_['n'] += 1; sacked_now = s_ is not None and s_['day'] <= d < s_['turn'] + 30
                if gm and not sacked_now and O.jshock and O.reserves:        # the Jarl's gamble ruined the town: citizens sell, whales do not
                    r_['shock'] = d; r_['gwait'] = d if O.ruin_wait else None; r_['helped'] = False
                    if O.ruin_freeze:      # NEW: everyone pulls out, the town's own Jarl sells his whale's shares, foreign money flees for a week
                        GZ[c] = dict(day=d, slow=d + 14, ramp=d + 21, end=d + 21 + rm.randint(5, 20)); QUIET[c] = d + 14
                        if c in jg and O.ruin_noplay: jg[c]['ban'] = d + 14
                        for t in TC[c]: t['out'] = True; t['shock'] = True; pull(t, 1.0)
                        w = wh[c]
                        for s2 in range(NB[c]):
                            q = w['sh'][s2]
                            if q > 0: k2 = c * 6 + s2; w['sh'][s2] = 0; w['cash'] += q * price[k2] * .97; imp(k2, -q)
                        for t in T:
                            if t['c'] != c and t['FH']: sell_foreign(t, only=c)
                        for o in range(9):
                            p_ = wh[o]['f']['pos']
                            if p_ and p_['hold'] == c: close_daytrade(o, 'ruin')
                    else:
                        for t in TC[c]:
                            t['out'] = True; t['shock'] = True; pull(t, 1.0 if t['risk'] < 0.4 else (0.7 if t['risk'] < 0.6 else 0.3))
                    if O.rescue:
                        cand = [o for o in range(9) if o != c and not atwar(o)]; rm.shuffle(cand); joiners = []
                        for o in cand:
                            if rm.random() < (1 / 3 if (joiners and O.hype) else 0.2): joiners.append(o)
                        do_plea = O.plea and (O.plea_town is None or O.plea_town == c) and len(stats['pleas']) < O.plea_max
                        if do_plea:      # NEW: the player's plea guarantees the wealthiest Jarls not at war join (player can't trade this town for 30 days)
                            rich = sorted(cand, key=lambda o: -whale_val(o))[:O.plea]
                            joiners = [o for o in cand if o in joiners or o in rich]; stats['pleas'].append((c, d)); r_['plea'] = d + O.plea_day; r_['plea_set_today'] = True
                        first = None
                        for o in joiners:
                            st0 = d + 14 + rr.randint(0, 4) if first is None else first + rr.randint(1, 5)
                            if do_plea: st0 = d + O.plea_day          # NEW: after a plea every rescuer buys the day the plea is made
                            if first is None: first = st0
                            first = st0 if O.hype else first
                            invs.append(dict(o=o, c=c, start=st0, amt=None, plea=bool(do_plea), rich=(do_plea and o in rich), left=0, sh={}, cost=0.0, state='wait', done=None, got=0.0, ruin=d, lead=(o == joiners[0])))
            if nw_ == 2 and cur != 2 and not r_.get('plea_set_today'): r_['plea'] = None
            r_['plea_set_today'] = False
            r_['cur'] = nw_; r_['days'] += nw_ == 2
            ruinlog[c].append(nw_); moodlog[c].append(m['bad']); rallylog[c].append(ral[c]['on'])
        if O.ruin_bleed:      # NEW 16 Nov (test): a gambling ruin no Jarl will rescue bleeds until it ends
            for c in (5, 6, 7, 8):
                g_ = rs[c].get('gwait')
                if g_ is not None and not rs[c].get('helped') and not any(x['c'] == c and x['ruin'] == g_ for x in invs):
                    for k in NP[c]: price[k] *= 1 - O.ruin_bleed; base[k] *= 1 - O.ruin_bleed
        if O.resc_creep:      # NEW 16 Nov (test): insiders hear of the first rescuer and buy in the last days before him
            cd_, cf_, cs_ = O.resc_creep
            for iv in invs:
                if iv['state'] == 'wait' and iv['lead'] and not iv.get('plea') and iv['start'] - cd_ <= d < iv['start']:
                    c = iv['c']; ks_ = NP[c]
                    for t in TC[c]:
                        if rcp.random() >= cf_: continue
                        for k in ks_:
                            q = int(t['g'] * cs_ / len(ks_) / price[k])
                            if q > 0: t['g'] -= int(q * price[k]); t['h'][k - c * 6] += q; imp(k, q)
        for iv in invs:
            c = iv['c']; o = iv['o']; ks_ = NP[c]
            if iv['state'] == 'wait' and d >= iv['start']:
                if atwar(o) or c in sk and d < sk[c]['turn']: iv['state'] = 'out'; continue
                w = wh[o]; tot = w['cash'] + sum(w['sh'][s_] * price[o * 6 + s_] for s_ in range(NB[o])) + w['f']['cash']
                lone0 = O.resc_fizzle and len(O.resc_fizzle) > 2 and not iv.get('plea') and sum(1 for x in invs if x['c'] == c and x['ruin'] == iv['ruin'] and not x.get('plea')) == 1
                amt = min(w['cash'], (O.resc_fizzle[2] if lone0 else 0.10) * tot); w['cash'] -= amt; iv['amt'] = iv['left'] = amt; iv['state'] = 'buy'   # NEW 16 Nov (test): resc_fizzle[2] = a lone rescuer's stake
                if iv['lead'] or iv.get('plea'): gz_lift(c); rs[c]['helped'] = True    # NEW: the first rescuer (or a plea) ends the freeze and the ruin
                if iv.get('plea'): QUIET.pop(c, None)          # a plea also ends the news pause
                n_resc = sum(1 for x in invs if x['c'] == c and x['ruin'] == iv['ruin'] and not x.get('plea'))
                lone = O.resc_fizzle and not iv.get('plea') and n_resc == 1
                if O.hype and iv['lead']: rush_in(c, O.resc_fizzle[0] if lone else O.resc_rush)
                if iv['lead'] and not (lone and not O.resc_fizzle[1]): ral_ev[c] = d                 # NEW: a rescuer buying in can start a rally      # the town hears a Jarl is buying: everyone who fled rushes back
                if iv.get('plea') and c in jg: jg[c]['mem'] = []; jr[c] = jmeasure(c, d, (O.gwstop or (GWSTOP if O.penny_players else GWSTOP_OLD))[c][0])   # a plea's rescuers cover his remembered losses
                if iv.get('plea') and O.plea_prop and c in JG and PB[c] and jg[c]['h'] > 0:   # NEW: plea rescuers prop up the penny stock the Jarl is betting on
                    kp = PB[c][0]; g_ = jg[c]; gw_ = (O.gwstop or (GWSTOP if O.penny_players else GWSTOP_OLD))[c][0]
                    nm_ = g_['h'] * base[kp]; pstar = base[kp] - (1 - O.plea_target) * (g_['gold'] + nm_) / gw_ / g_['h']
                    budget = amt * O.plea_prop
                    while price[kp] < pstar and budget >= price[kp] * 10:
                        q = 10; budget -= q * price[kp]; iv['cost'] += q * price[kp]; iv['left'] -= q * price[kp]; iv['sh'][kp] = iv['sh'].get(kp, 0) + q; imp(kp, q)
                    g_['mem'] = []; jr[c] = jmeasure(c, d, gw_)
                    amt = iv['left']
                for k in ks_:
                    q = int(amt / len(ks_) / price[k])
                    if q > 0: imp(k, q); iv['sh'][k] = iv['sh'].get(k, 0) + q; iv['cost'] += q * price[k]; iv['left'] -= q * price[k]
                iv['state'] = 'hold'; iv['done'] = d; iv['orig'] = dict(iv['sh'])
            elif iv['state'] in ('hold', 'sell', 'fold'):
                held = sum(iv['sh'].values())
                if held == 0:
                    iv['state'] = 'out'; wh[o]['cash'] += iv['got'] + iv['left']; stats['rescues'].append((o, c, iv['start'], d, round(iv['got'] - iv['cost']), iv['ruin'], round(iv['cost']))); continue
                val = sum(q * price[k] for k, q in iv['sh'].items()); gain = (val + iv['got']) / max(1, iv['cost']) - 1
                if iv['state'] == 'hold':
                    if gain >= O.rescue_target: iv['state'] = 'sell'
                    elif d - iv['done'] >= 30: iv['state'] = 'fold'
                frac = 0.25 if iv['state'] == 'sell' else (0.10 if iv['state'] == 'fold' else 0)
                for k in list(iv['sh']):
                    q = min(iv['sh'][k], max(1, int(iv['orig'][k] * frac))) if frac else 0
                    if q > 0: iv['sh'][k] -= q; iv['got'] += q * price[k] * .97; imp(k, -q)
        if O.reserves:
            for c in range(9):
                if mood[c]['bad']: continue
                s_ = sk.get(c); r_ = rs[c]
                for t in TC[c]:
                    if not t['out']: continue
                    if t['shock'] and s_ and d >= s_['day']: p_ = 0.03 if d < s_['turn'] else 0.35
                    elif t['shock'] and c in GZ:
                        g = GZ[c]; p_ = 0.0 if d < g['slow'] else (0.03 if d < g['ramp'] else 0.03 + 0.32 * (d - g['ramp']) / max(1, g['end'] - g['ramp']))
                    elif t['shock'] and r_['shock'] is not None and not O.ruin_freeze: p_ = 0.03 if d - r_['shock'] < 7 else 0.35
                    else: p_ = 0.15
                    if rm.random() < p_: t['out'] = False; t['shock'] = False
        CTX[0] = 'money from other holds'
        # 5. foreign money: citizens trade abroad only, leaning to their own side  (NEW: true cross-hold flow)
        if fx:
            emb = (W['A'], W['B']) if (W and W['on'] and O.embargo_war) else None
            def dest_ok(h, c):
                s2 = sk.get(h)
                if h == c or (s2 and s2['day'] <= d < s2['turn'] + 7): return False
                if h in GZ and d < GZ[h]['day'] + 7: return False
                if emb and c in emb and h in emb: return False
                return True
            perf = None
            if O.foreign == 'hot': perf = {h: idx(h, None, NP[h]) / idx(h, max(0, d - 7), NP[h]) for h in range(9)}
            for t in T:
                c = t['c']
                if atwar(c): continue
                if rm.random() > 0.35: continue
                if 'fav' not in t:
                    ws = [(2.0 if t['lean'] == side[h] else 0.5) if h != c else 0 for h in range(9)]
                    t['fav'] = rm.choices(range(9), ws, k=2) if O.foreign in ('conc', 'hot') else None
                hs = [h for h in (t['fav'] if O.foreign == 'conc' else range(9)) if dest_ok(h, c)]
                if not hs: continue
                if O.foreign == 'hot':
                    mine = [h for h in hs if side[h] == t['lean']] or hs; h = max(mine, key=lambda x: perf[x])
                else: h = rm.choices(hs, [(2.0 if t['lean'] == side[x] else 0.5) * (O.rally_fx if ral[x]['on'] else 1) for x in hs])[0]
                ks_ = NP[h]; sty = t['st']
                if sty == 1: k = max(ks_, key=lambda k_: price[k_] / hist[k_][max(0, len(hist[k_]) - 7)])
                elif sty in (2, 3): k = max(ks_, key=lambda k_: 1 - price[k_] / base[k_])
                else: k = rm.choice(ks_)
                # sell anything abroad that has done its job
                for k2 in list(t['FH']):
                    q2 = t['FH'][k2]; r2 = price[k2] / base[k2]
                    if q2 > 0 and (r2 > 1.08 or (sty == 1 and price[k2] < hist[k2][max(0, len(hist[k2]) - 7)] * 0.97)):
                        q = max(1, q2 // 3); t['FH'][k2] -= q; t['F'] += q * price[k2] * .97; imp(k2, -q)
                        if t['FH'][k2] <= 0: del t['FH'][k2]
                        break
                else:
                    fee = 1.10 if ((O.tariff and h in O.tariff and (O.tariff[h] is True or c in O.tariff[h])) or tariffs.get((h, c), 0) >= d) else 1.0
                    if t['F'] > price[k] * fee:
                        q = max(1, int(t['F'] * rm.uniform(.2, .5) / (price[k] * fee)))
                        t['FH'][k] = t['FH'].get(k, 0) + q; t['F'] -= q * price[k] * fee; imp(k, q)
            # Jarls day-trade abroad with 10% of the whale fund
            if O.daytrade and O.whale:
                for c in range(9):
                    f = wh[c]['f']; p = f['pos']
                    if atwar(c) or locked(c):
                        if p: close_daytrade(c, 'war' if atwar(c) else 'locked')
                        continue
                    if p:
                        val = sum(q * price[k] for k, q in p['sh'].items()) * .97
                        if val >= p['cost'] * 1.10: close_daytrade(c, 'profit')
                        elif d - p['day'] >= 30: close_daytrade(c, 'cut')
                    elif d >= f['cool'] and f['cash'] > 200 and rm.random() < 0.5:
                        hs = [h for h in range(9) if dest_ok(h, c) and not (W and W['on'] and h in (W['A'], W['B']))]
                        if not hs: continue
                        h = rm.choices(hs, [(2.0 if side[c] == side[x] else 0.5) for x in hs])[0]
                        fee = 1.10 if ((O.tariff and h in O.tariff and (O.tariff[h] is True or c in O.tariff[h])) or tariffs.get((h, c), 0) >= d) else 1.0
                        ks_ = sorted(NP[h], key=lambda k_: price[k_] / base[k_])[:2]; sh = {}; cost = 0.0; budget = f['cash'] / fee
                        for k in ks_:
                            q = int(budget / len(ks_) / price[k])
                            if q > 0: imp(k, q); sh[k] = q; cost += q * price[k]
                        if sh: f['cash'] -= cost * fee; f['pos'] = dict(hold=h, sh=sh, cost=cost * fee, day=d)
            if d % 5 == 0:
                inb = [0.0] * 9
                for t in T:
                    for k, q in t['FH'].items(): inb[k // 6] += q * price[k]
                for c in range(9):
                    p = wh[c]['f']['pos']
                    if p:
                        for k, q in p['sh'].items(): inb[k // 6] += q * price[k]
                stats['fxval'].append(inb)
        CTX[0] = "Jarl's fund"
        # 6. Jarl whale funds
        if O.whale:
            for c in range(9):
                w = wh[c]; n = NB[c]; i0 = idx(c, None, PX[c]); s_ = sk.get(c)
                w['cash'] += wsize[c] * 0.01 / 7 * (1.01 ** (d / 7))
                val = sum(w['sh'][x] * price[c * 6 + x] for x in range(n)); tot = val + w['cash']
                if mood[c]['bad'] or locked(c): tgt = 0.0; speed = 1.0
                elif ral[c]['on']: tgt = 0.75; speed = O.rally_wspeed      # NEW: rally: the Jarl's fund piles in
                else: tgt = 0.75 if i0 >= 104 else (0.25 if i0 < 97 else 0.5); speed = 0.2
                gap = (tgt * tot - val) * speed
                wbs = [x for x in range(n) if not penny[c * 6 + x]]; pb = [x for x in range(n) if penny[c * 6 + x]]
                alloc = [(x, gap * (1 - (pfrac[c] if pb else 0)) / len(wbs)) for x in wbs] + [(x, gap * pfrac[c] / len(pb)) for x in pb]
                for x, g in alloc:
                    k = c * 6 + x
                    if g > 0:
                        q = int(g / price[k])
                        if q > 0 and w['cash'] >= q * price[k]: w['cash'] -= q * price[k]; w['sh'][x] += q; p_ = price[k]; imp(k, q); tradelog.append((d, k, 'whale', q * p_, price[k] / p_ - 1))
                    elif g < 0 and w['sh'][x] > 0:
                        q = w['sh'][x] if speed == 1.0 else min(w['sh'][x], int(-g / price[k]))
                        if q > 0: w['cash'] += q * price[k] * .97; w['sh'][x] -= q; imp(k, -q)
        CTX[0] = 'savings and following the crowd'
        # 7. citizens' reserves: 5% a day into shares, and follow the crowd
        if O.reserves:
            fl = dict(flow)
            for t in T:
                c = t['c']
                if t['out']: continue
                thr, cap, dep = (HR[c][1], HR[c][2], HR[c][3]) if c in HR else (3, 0.3, 0.05)
                if ral[c]['on']: thr = 1                        # NEW: rally: the crowd follows even small buying
                if t['R'] > 50 and not mood[c]['bad']:
                    s2 = t['like'] if 0 <= t['like'] < NB[c] and rm.random() < .5 else rm.randrange(NB[c])
                    k2 = c * 6 + s2; q = int(t['R'] * dep / price[k2])
                    if q > 0: t['R'] -= q * price[k2]; t['RH'][s2] += q; imp(k2, q)
                for s_ in range(NB[c]):
                    k = c * 6 + s_; f = fl[k]
                    if f >= thr and t['R'] > 0:
                        q = int(t['R'] * min(cap, f / 40) / price[k])
                        if q > 0: t['R'] -= q * price[k]; t['RH'][s_] += q; imp(k, q)
                    elif f <= -thr and t['RH'][s_] > 0:
                        q = max(1, int(t['RH'][s_] * min(cap, -f / 40))); t['RH'][s_] -= q; t['R'] += q * price[k] * .97; imp(k, -q)
        for i in range(9): tradeimp[i] = 0.0
        for k in flow: flow[k] = 0
        CTX[0] = 'war money (reparations, indemnities)'
        # 8. reparations and treasuries
        for w_, g in repgold.items():
            ks = KS[w_]
            for k in ks:
                q = int(g / len(ks) / price[k])
                if q > 0: imp(k, q)
        for c in list(reps):
            w_, left = reps[c]; reps[c] = (w_, left - 1)
            if left - 1 <= 0: del reps[c]
        for c in range(9): tre[c] += 60 + 400 * max(0, fortune(c) - 1)
        for c in list(debts):                   # installments, with 3% a week interest; the loser's savings all go to the debt
            db = debts[c]; db['amt'] *= (1 + O.ind_int) ** (1 / 7)
            if not atwar(c):
                pay = min(db['amt'], tre[c])
                if pay > 0: tre[c] -= pay; db['amt'] -= pay; stats['indem_paid'] += pay; invq.append([db['to'], pay / 7, 7])
            if db['amt'] <= 0.5:
                for tr in treaties:
                    if tr['lose'] == c and tr['paidoff'] is None: tr['paidoff'] = d
                del debts[c]
        # 8b. antagonism between rival pairs (NEW)
        ultim = None
        if O.antag:
            for pr in rivals():
                if pr not in tens: tens[pr] = ra.uniform(10, 30)
            for (x, y, c, cut, until) in drift_t:          # tariffs bite the rival's trade businesses over a week
                if d <= until:
                    for k in NP[y]:
                        if BUSINESSES[y][k - y * 6].get('kind') in TRADE_KINDS: price[k] *= (1 - cut) ** (1 / 7)
            drift_t[:] = [z for z in drift_t if d < z[4]]
            if d % 7 == 0:
                for pr in list(tens):
                    if pr not in rivals(): continue
                    tens[pr] = max(0.0, tens[pr] - 2)
                    if W and W['on'] and set(pr) & {W['A'], W['B']}: continue
                    if W and (W.get('peace') or (W.get('rv') and not W['rv']['done'])) and set(pr) == {W['A'], W['B']}: continue
                    for x, y in (pr, pr[::-1]):
                        p_ = O.antag_p * (1.5 if fortune(x) >= 1.03 else 1) * (1.3 if x in PROUD else 1)
                        if ra.random() >= p_: continue
                        T_ = tens[pr]
                        if T_ >= 80 and not any(set(u[:2]) == set(pr) for u in pend_ultim): act = 'ultimatum'
                        elif T_ >= 80: continue
                        elif T_ >= 60: act = ra.choice(['tariff', 'poach', 'caravan', 'force'])
                        elif T_ >= 40: act = ra.choice(['tariff', 'poach', 'caravan'])
                        else: act = 'insult'
                        if act == 'insult': tens[pr] += 8
                        elif act == 'tariff':
                            tens[pr] += 12; drift_t.append((x, y, None, ra.uniform(.02, .04), d + 7)); tariffs[(x, y)] = d + 30
                        elif act == 'poach':
                            tens[pr] += 12; ky = ra.choice(NP[y]); price[ky] *= .95
                            kind = BUSINESSES[y][ky - y * 6].get('kind'); same = [k for k in NP[x] if BUSINESSES[x][k - x * 6].get('kind') == kind]
                            price[ra.choice(same or NP[x])] *= 1.03
                        elif act == 'caravan':
                            tens[pr] += 12
                            for k in KS[y]: price[k] *= .98
                        elif act == 'force': tens[pr] += 15
                        elif act == 'ultimatum' and ultim is None: ultim = (x, y, d + ra.randint(2, 4))
                        tens[pr] = min(100.0, tens[pr]); antag_log.append((d, x, y, act, round(tens[pr])))
                        if act == 'ultimatum': break
            if ultim: pend_ultim.append(ultim)
        CTX[0] = 'war money (reparations, indemnities)'
        # 9. war
        if not O.war:
            for u in [u for u in pend_ultim if u[2] <= d]:
                pr = (min(u[0], u[1]), max(u[0], u[1])); tens[pr] = 60.0; antag_log.append((d, u[0], u[1], 'backed down', 60)); pend_ultim.remove(u)
        if O.war:
            if (W is None or (not W['on'] and not W.get('peace') and (W.get('rv') is None or W['rv']['done']))) and nwars < O.maxwars and d >= nextwar_ok:
                start = None; aggr = None
                due = [u for u in pend_ultim if u[2] <= d]
                if O.force_war and d == O.force_war[0]: start = O.force_war[1]
                elif due and not O.force_war:
                    u = due[0]; start = (min(u[0], u[1]), max(u[0], u[1])); aggr = u[0]
                elif not O.force_war:
                    cands = [(a, b) for (a, b) in rivals() if exhausted.get(a, -1) <= d and exhausted.get(b, -1) <= d and a not in sk and b not in sk
                             and max(fortune(a), fortune(b)) >= 1.03 and min(fortune(a), fortune(b)) >= 1.02]
                    if cands:
                        if O.antag:
                            tmax = max(tens.get(pr, 0) for pr in cands)
                            if rw.random() < 0.25 + 0.005 * max(0, tmax - 50): start = rw.choices(cands, [1 + tens.get(pr, 0) for pr in cands])[0]
                        elif rw.random() < 0.25: start = rw.choice(cands)
                if start and aggr is not None: pend_ultim.remove(due[0])
                if start:
                    A, B = start; nwars += 1
                    W = dict(A=A, B=B, on=True, start=d, spent={A: 0.0, B: 0.0}, ctl={A: 0, B: 0}, contested=None, lastb=d - 5, wait=d, agg=A if tre[A] >= tre[B] else B,
                             bat=[], peace=None, wp=None, rv=None, ally=None, treaty=None, PO=POIS.get((min(A, B), max(A, B)), ["the border"]), ultimatum=aggr is not None)
                    if aggr is not None: W['agg'] = aggr
                    wars.append(W); outbreak_day = d + 1; events.append(dict(d=d, kind='war', win=A, lose=B))
                    for c in (A, B):                 # foreign money comes home and joins the home reserve
                        for t in TC[c]:
                            sell_foreign(t)
                            if t['F'] > 0: t['R'] += t['F']; t['rep'] += t['F']; stats['homed'] += t['F']; t['F'] = 0; t['drift'] = 0
            for u in [u for u in pend_ultim if u[2] <= d]:      # an ultimatum that can't become a war lapses: the Jarl backs down
                pr = (min(u[0], u[1]), max(u[0], u[1])); tens[pr] = 60.0; antag_log.append((d, u[0], u[1], 'backed down', 60)); pend_ultim.remove(u)
            if W and W['on']:
                A, B = W['A'], W['B']; ctl = W['ctl']; diff = ctl[A] - ctl[B]; agg = W['agg']
                go = None                                                       # k4z5 parity: the mod settles a battle the next day
                if W.get('pb'):
                    if d > W['pb']['d']: go = W.pop('pb')
                else:
                    kind = "skirmish" if abs(diff) < 2 else ("raid" if abs(diff) < 3 else "siege")
                    need = {"skirmish": 1000, "raid": 1500, "siege": 2000}[kind]
                    if d - W['lastb'] >= 5 and can_fund(agg) >= need:
                        att0 = agg; chest = {}
                        for c in (A, B):
                            target = 1000 + (fortune(c) - 1) * 20000 * rw.uniform(.7, 1.3); target = min(6000, max(need, target))
                            if kind == "siege": target *= 1.5
                            if O.contested_fx and W['contested'] == c: target *= 1.5       # a contested Jarl spends x1.5
                            ch = min(tre[c], target); tre[c] -= ch; defending = c != agg and kind != "skirmish"
                            if defending: ch += tre[c]; tre[c] = 0                          # the defender empties his treasury
                            W['spent'][c] += ch                                             # treasury gold spent on this war
                            if ch < target: wp_ = whale_pay(c, target - ch); ch += wp_; W['spent'][c] += wp_   # NEW: the whale fund covers the gap
                            if (ch < target and fortune(c) >= 1.0) or defending:
                                j = c * 6 + JARL[c][1]; gap_ = target - ch; q = min(jsh[c], int(gap_ / price[j]) + 1) if gap_ > 0 else 0
                                if q > 0: ch += q * price[j] * .97; jsh[c] -= q; imp(j, -q)
                            if defending: ch *= 1.25
                            if W['ally'] and c == W['ally'][0]: ch += rw.randint(600, 1200)
                            chest[c] = ch
                        pw = chest[A] / (chest[A] + chest[B]) if chest[A] + chest[B] > 0 else .5
                        go = dict(d=d, kind=kind, chest=chest, pw=pw, att0=att0)
                        if O.settle_next: W['pb'] = go; W['lastb'] = d; go = None
                    elif d - W['wait'] > 35:
                        end_war(d, 'truce'); settle(d)

                if go:
                    kind = go['kind']; chest = go['chest']; pw = go['pw']; att0 = go['att0']; diff = ctl[A] - ctl[B]
                    win = A if rw.random() < pw else B
                    pj = None
                    if O.experimental and rpa.random() < O.pa_battle:          # EXPERIMENTAL: the player joins the fight
                        pj = A if rpa.random() < 0.5 else B
                        win = pj if rpa.random() < O.pa_odds else (B if pj == A else A)
                    lose = B if win == A else A
                    pts = {"skirmish": 1, "raid": 1, "siege": 2}[kind]
                    if kind == "siege" and win != att0: pts = 1
                    trailing = B if ctl[A] > ctl[B] else A
                    place = rw.choice(W['PO']) if kind == "skirmish" else (("the farms and mills of " if kind == "raid" else "the walls of ") + CITY[trailing])
                    pre = {c: idx(c, None, NP[c]) for c in (A, B)}
                    ctl[win] += pts
                    battle_effects(kind, win, lose, att0, d)
                    diff = ctl[A] - ctl[B]; W['contested'] = B if diff >= 3 else (A if diff <= -3 else None)
                    if pj is not None: PLOG.append(dict(d=d, kind='battle', side=pj, other=B if pj == A else A, won=win == pj, bkind=kind, place=place))
                    b = dict(d=d, fought=go['d'], player=pj, kind=kind, place=place, win=win, lose=lose, att=att0, chest=(int(chest[A]), int(chest[B])), ctl=(ctl[A], ctl[B]), pre=pre, war=len(wars) - 1)
                    W['bat'].append(b); battles.append(b); events.append(dict(d=d, kind=kind, win=win, lose=lose))
                    W['lastb'] = go['d']; W['wait'] = d
                    W['agg'] = A if ctl[A] > ctl[B] else (B if ctl[B] > ctl[A] else lose)
                    if kind == "siege":
                        if win == att0: end_war(d, 'sack'); W['peace'] = (d + 2, win, lose, 'sack', False)
                        else: end_war(d, 'failed siege'); settle(d, att_lead_failed=att0)
            if W and W.get('peace') and d == W['peace'][0]:
                _, win, lose, kind_, failed = W['peace']; W['peace'] = None; make_treaty(d, win, lose, kind_, failed)
            # revanche (only after a sack treaty)
            rv = W.get('rv') if W else None
            if rv and not rv['done']:
                L, Wn = rv['lose'], rv['win']
                if rv['start'] <= d <= rv['attack']: invq.append([L, 180 * .2, 1]); rv['chest'] += 180 * .8
                if d == rv['attack']:
                    rv['done'] = True; tr = W['treaty']
                    if rv['chest'] >= 2000 and tr['got']:
                        tgt = rw.choice(tr['got']); allied = rw.randint(1000, 2500) if rv['ally'] is not None else 0
                        ca = (rv['chest'] + allied) * 1.5
                        target = max(1500, 1000 + (fortune(Wn) - 1) * 20000 * rw.uniform(.7, 1.3)); cd_ = min(tre[Wn], target); tre[Wn] -= cd_
                        j = Wn * 6 + JARL[Wn][1]; gap_ = target - cd_; q = min(jsh[Wn], int(gap_ / price[j]) + 1) if gap_ > 0 else 0
                        if q > 0: cd_ += q * price[j] * .97; jsh[Wn] -= q; imp(j, -q)
                        if cd_ < target: cd_ += whale_pay(Wn, target - cd_)          # the winner may defend with his whale fund
                        rv_spent = {L: rv['chest'], Wn: cd_ - (q * price[j] * .97 if q > 0 else 0)}
                        cd_ *= 1.25; winner = L if rw.random() < ca / (ca + cd_) else Wn; loser = Wn if winner == L else L
                        pre = {c: idx(c, None, NP[c]) for c in (L, Wn)}
                        battle_effects("raid", winner, loser, L, d)
                        rv.update(target=tgt, allied=allied, att=int(ca), dfn=int(cd_), won=(winner == L), day=d)
                        b = dict(d=d, kind="counter", place=tgt, win=winner, lose=loser, att=L, chest=(int(ca), int(cd_)), ctl=(0, 0), pre=pre, war=len(wars) - 1)
                        battles.append(b); events.append(dict(d=d, kind='counter', win=winner, lose=loser))
                        if winner == L:
                            tr['got'].remove(tgt); W['ctl'] = {W['A']: 0, W['B']: 0}; W['ctl'][L] = 1; W['on'] = True; W['lastb'] = d; W['wait'] = d; W['agg'] = L
                            W['contested'] = None; W['bat'] = []; W['spent'] = {W['A']: 0.0, W['B']: 0.0}; W['spent'][L] += rv_spent[L]; W['spent'][Wn] += rv_spent[Wn]
                            if rv['ally'] is not None: W['ally'] = (L, rv['ally'])
                    else: rv['fizzled'] = True; tre[L] += rv['chest']
            # spoils after a sack treaty, white-peace drift
            for tr in treaties:
                if tr['kind'] == 'sack' and O.spoils and d - tr['day'] in (0, 7, 14, 21):
                    ts_ = TC[tr['win']]
                    for t in ts_: t['g'] += O.spoils // 4 // len(ts_)
            wp = W.get('wp') if W else None
            if wp and wp['lead'] is not None and wp['day'] < d <= wp['until']:
                for c in (W['A'], W['B']):
                    m_ = 1.006 if c == wp['lead'] else 0.994
                    for k in KS[c]: price[k] *= m_; acc('war', k, math.log(m_))
        for c in list(demob):
            if d <= demob[c] and tre[c] > 0 and c not in debts: invq.append([c, tre[c], 1]); tre[c] = 0
        for q in invq:                          # Jarls buying their own hold's shares (raises normal value)
            ks = KS[q[0]]
            for k in ks:
                carry[k] = carry.get(k, 0) + q[1] / len(ks); n = int(carry[k] / price[k])
                if n > 0: g_ = n * price[k]; carry[k] -= g_; imp(k, n); base[k] *= 1 + g_ * 0.0001
            q[2] -= 1
        invq = [q for q in invq if q[2] > 0]
        # 10. gambling Jarls (small towns)
        if O.gamble:
            for c in JG:
                if not PB[c]: continue
                k = PB[c][0]; g = jg[c]; gw, stop = (O.gwstop or (GWSTOP if O.penny_players else GWSTOP_OLD))[c]; g['gold'] += JG[c][0] // 100
                if rm.random() < min(.95, JG[c][1] * .5) and d >= g['ban']:   # NEW: no gambling for 14 days after his gamble ruins the town
                    unit = max(1, round(price[k])); gain = price[k] / base[k] - 1
                    if g['h'] > 0 and (gain >= .3 or gain <= stop or rm.random() < .2):
                        q = g['h']; g['gold'] += int(q * unit * .95); g['h'] = 0; imp(k, -q)
                        lost = q * (base[k] - unit * .95)
                        if lost > 0 and O.loss_memory: g['mem'].append((lost, d))     # NEW: a realised loss is remembered, fading over 30 days
                    else:
                        q = min(150, int(g['gold'] * min(.95, rm.uniform(.2, .5) * 1.5) / 1.05) // unit)
                        if q >= 1: g['gold'] -= int(q * unit * 1.05) + 1; g['h'] += q; imp(k, q)
                jr[c] = jmeasure(c, d, gw)
        if O.experimental:                       # EXPERIMENTAL: player actions (see DEF). Player trades move prices at the
            # mod's player strength (0.002 a share, half an NPC trader's 0.004), so q * 0.5 goes to imp()
            for k_ in [x for x in PMQ if x[0] <= d]:                     # an unseen killing is found
                PMQ.remove(k_); murder(k_[1]); DEAD.add(k_[1]); panic(k_[1] // 6, d)
                PLOG.append(dict(d=d, kind='murder', k=k_[1], seen=False))
            if rpa.random() < O.pa_murder:
                ks = [k for c in range(5) for k in KS[c] if k not in DEAD and not penny[k]]
                if ks:
                    k = rpa.choice(ks)
                    if rpa.random() < O.pa_seen:
                        murder(k); DEAD.add(k); PLOG.append(dict(d=d, kind='murder', k=k, seen=True))
                    else: PMQ.append((d + (1 if rpa.random() < 0.5 else 0), k))
            for c in (5, 6, 8):                                             # pleas for gambling-ruined small towns
                if rs[c]['cur'] == 2 and c in GZ:                            # a gambling ruin (the plea's case)
                    PRUIN.setdefault(c, d)
                    if c not in PLEAQ and d - PRUIN[c] >= 3 and rpa.random() < O.pa_save:
                        PLEAQ[c] = d + 1; PLOG.append(dict(d=d, kind='plea', c=c))
                else: PRUIN.pop(c, None)
            if rpa.random() < O.pa_trade:                                   # a trade big enough to move a market
                c = rpa.choice([0, 0, 1, 2, 3, 4, 1, 2, 3, 4, 5, 6, 7, 8]); ks = [k for k in KS[c] if not penny[k] and k not in DEAD]
                act = rpa.choices(['rally', 'panic', 'shop'], [0.4, 0.25, 0.35])[0]
                if ks and act == 'rally':
                    pre = idx(c, None, NP[c])
                    for k in ks:
                        room = (16000 if c < 5 else 8500) - sum(PH.get(x, 0) * price[x] for x in KS[c])
                        q = int(min(1500, max(0, room)) / price[k]); PH[k] = PH.get(k, 0) + q
                        if q > 0: imp(k, q * 0.5)
                    PLOG.append(dict(d=d, kind='rally', c=c, mv=idx(c, None, NP[c]) / pre - 1))
                elif ks and act == 'panic' and sum(PH.get(k, 0) * price[k] for k in ks) >= 3000:   # only what the player owns
                    pre = idx(c, None, NP[c])
                    for k in ks:
                        q = PH.get(k, 0); PH[k] = 0
                        if q > 0: imp(k, -q * 0.5)
                    PLOG.append(dict(d=d, kind='panic', c=c, mv=idx(c, None, NP[c]) / pre - 1))
                elif ks:
                    k = rpa.choice(ks); p0 = price[k]
                    if PH.get(k, 0) * price[k] > 2000 and rpa.random() < 0.5:
                        q = PH[k]; PH[k] = 0; imp(k, -q * 0.5); sold = True
                    else:
                        held = sum(PH.get(x, 0) * price[x] for x in KS[c])          # the mod's cap: 16,000 a big city, 8,500 a town (no home)
                        room = (16000 if c < 5 else 8500) - held
                        q = int(min(rpa.uniform(6000, 12000), max(0, room)) / price[k]); PH[k] = PH.get(k, 0) + q; imp(k, q * 0.5); sold = False
                    PLOG.append(dict(d=d, kind='shop', k=k, sold=sold, mv=price[k] / p0 - 1, stake=PH.get(k, 0) * price[k], before=q * p0 if sold else (PH[k] - q) * p0))
        if O.player:      # NEW 13 Nov: a player agent trades at day end (sees the board, today's stories, rally/panic, rumors)
            O.player(SimpleNamespace(d=d, price=price, base=base, hist=hist, KS=KS, NP=NP, imp=imp, ral=ral, mood=mood,
                                     today=[x for x in storylog if x[0] == d], soon=[x for x in STORYQ], W=W, sk=sk, rs=rs, GZ=GZ,
                                     treaties=treaties, events=events, invs=invs, BORDER=BORDER, idx=idx,
                                     pleaq=PLEAQ, murder=murder, dead=DEAD, battles=battles))
        for k in price: hist[k].append(price[k])
        if O.track:
            for cat, dct in DAYACC.items():
                for k, lg in dct.items():
                    TOT.setdefault(cat, {}); TOT[cat][k] = TOT[cat].get(k, 0.0) + abs(lg)
                    NETT.setdefault(cat, {}); NETT[cat][k] = NETT[cat].get(k, 0.0) + lg
            DAYACC.clear()
        for c in range(9): vlog[c].append(vgold[c]); vgold[c] = 0.0; trlog[c].append(tre[c]); wlog[c].append(whale_val(c)); jrlog[c].append((round(jr[c], 3), jg[c]['h'] if c in jg else 0))
    return SimpleNamespace(experimental=O.experimental, player_log=PLOG, weather=wxlog, hist=hist, idx=idx, NP=NP, KS=KS, events=events, battles=battles, wars=wars, treaties=treaties, sacks=sacks, rvs=rvs,
                           ruin=ruinlog, mood=moodlog, panics=panlog, track=(TOT, NETT), riselog=RISELOG, rivals=RIVLOG, rally=rallylog, rallies=rallies, stories=storylog, trades=tradelog, jrlog=jrlog, gz=GZ, tre=trlog, wlog=wlog, shocks=shocklog, vol=vlog, antag=antag_log, tens=tens, PP=PP, rs=rs, stats=stats, debts=debts, wh=wh, T=T, days=days)
