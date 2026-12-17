"""Shared data for the Skyrim Exchange (plugin file name stays WhiterunExchange.esp).

Every ID below is a Skyrim.esm reference/location/quest form ID, checked against UESP
(NPC RefIDs), CK editor warnings (city locations) and skyrimcommands.com (quests).

Business slot index = city * 6 + slot. Whiterun keeps slots 0-5 so old saves carry over.
Fields: (board button, full name, blurb, base price, volatility,
         owner ref (death tracking), owner name, trader ref (merchant credit; 0 = none))
"""

SLOTS = 6

# Rivalries between the five major holds (city indexes). When a business in one of them
# takes a hit, the same kind of business in its rival cities picks up the trade.
KINDS = {None: 0, "SMITH": 1, "GENERAL": 2, "APOTH": 3, "INN": 4, "MEAD": 5, "BOWS": 6, "MINE": 7, "MILL": 8, "PENNY": 9}
RIVALS = [
    (1, 4),   # Solitude - Markarth: the western trade
    (1, 2),   # Solitude - Windhelm: the two sides of the war
    (0, 3),   # Whiterun - Riften: the meadery feud
    (2, 3),   # Windhelm - Riften: eastern neighbours
    (4, 0),   # Markarth - Whiterun: the road east
    (5, 6),   # Morthal - Dawnstar: k4z5, neighbouring small towns
    (6, 8),   # Dawnstar - Winterhold: k4z5, neighbouring small towns
]

# Quest you complete to become Thane of each city's hold (same order as CITIES).
THANE_QUESTS = [
    0x0A2C9E,   # Thane of Whiterun (Favor253); Dragon Rising also counts, see the script
    0x0A2C9B,   # Thane of Haafingar (Favor252)
    0x0A2CA6,   # Thane of Eastmarch (Favor254)
    0x065BDF,   # Thane of the Rift (FreeformRiftenThane, "I Done Got Thaned!")
    0x0A2C86,   # Thane of the Reach (Favor250)
    0x0A34CE,   # Thane of Hjaalmarch (Favor255)
    0x0A34D4,   # Thane of the Pale (Favor256)
    0x0A34DE,   # Thane of Falkreath (Favor258)
    0x0A34D7,   # Thane of Winterhold (Favor257)
]

# Each city's hold crime faction (same order as CITIES): bounty immunity for big investors.
CRIME_FACTIONS = [
    0x0267EA,   # CrimeFactionWhiterun
    0x029DB0,   # CrimeFactionHaafingar (Solitude)
    0x0267E3,   # CrimeFactionEastmarch (Windhelm)
    0x02816B,   # CrimeFactionRift (Riften)
    0x02816C,   # CrimeFactionReach (Markarth)
    0x02816D,   # CrimeFactionHjaalmarch (Morthal)
    0x02816E,   # CrimeFactionPale (Dawnstar)
    0x028170,   # CrimeFactionFalkreath
    0x02816F,   # CrimeFactionWinterhold
]

# Hold names as they read in a sentence (same order as CITIES).
HOLD_NAMES = ["Whiterun Hold", "Haafingar", "Eastmarch", "the Rift", "the Reach",
              "Hjaalmarch", "the Pale", "Falkreath Hold", "Winterhold"]

CITIES = [
    # (name, location form ID)
    ("Whiterun", 0x018A56),
    ("Solitude", 0x018A5A),
    ("Windhelm", 0x018A57),
    ("Riften", 0x018A58),
    ("Markarth", 0x018A59),
    ("Morthal", 0x018A53),
    ("Dawnstar", 0x018A50),
    ("Falkreath", 0x018A49),
    ("Winterhold", 0x018A51),
]


def biz(button, name, blurb, base, vol, owner, owner_name, trader=None, new=False):
    return dict(kind=KINDS[KIND.get(name)], button=button, name=name, blurb=blurb, base=base, vol=vol,
                owner=owner, owner_name=owner_name, trader=owner if trader is None else trader, new=new)


KIND = {"Warmaiden's": 'SMITH', "Belethor's General Goods": 'GENERAL', "Arcadia's Cauldron": 'APOTH', 'The Drunken Huntsman': 'BOWS', 'The Bannered Mare': 'INN', 'Honningbrew Meadery': 'MEAD', 'Radiant Raiment': 'GENERAL', 'Bits and Pieces': 'GENERAL', "Angeline's Aromatics": 'APOTH', 'Fletcher': 'BOWS', 'The Winking Skeever': 'INN', 'Solitude Blacksmith': 'SMITH', 'Candlehearth Hall': 'INN', "Sadri's Used Wares": 'GENERAL', 'The White Phial': 'APOTH', 'Windhelm Blacksmith': 'SMITH', "Niranye's Stall": 'GENERAL', 'Black-Briar Meadery': 'MEAD', 'The Bee and Barb': 'INN', 'The Pawned Prawn': 'GENERAL', "Elgrim's Elixirs": 'APOTH', 'The Scorched Hammer': 'SMITH', 'Silver-Blood Inn': 'INN', 'Arnleif and Sons Trading Company': 'GENERAL', "The Hag's Cure": 'APOTH', "Ghorza's Forge": 'SMITH', "Endon's Silverworks": 'GENERAL', 'Cidhna Mine': 'MINE', 'Moorside Inn': 'INN', "Thaumaturgist's Hut": 'APOTH', 'Windpeak Inn': 'INN', 'The Mortar and Pestle': 'APOTH', "Rustleif's Smithy": 'SMITH', 'Quicksilver Mine': 'MINE', 'Iron-Breaker Mine': 'MINE', "Dead Man's Drink": 'INN', 'Grave Concoctions': 'APOTH', "Lod's Smithy": 'SMITH', 'Gray Pine Goods': 'GENERAL', 'Falkreath Lumber Mill': 'MILL', 'The Frozen Hearth': 'INN', "Birna's Oddments": 'GENERAL', "Haelga's Bunkhouse": 'INN', 'Hjaalmarch Mire Diggers': 'PENNY', 'Sea of Ghosts Whaling Venture': 'PENNY', 'Falkreath Grave-Plot Society': 'PENNY', 'Collapse Salvage Divers': 'PENNY'}

BUSINESSES = [
    [  # Whiterun (unchanged order: these are the slots old saves already hold)
        biz("Warmaiden's", "Warmaiden's", "Smithy run by Adrianne Avenicci and Ulfberth War-Bear.", 120, 0.040, 0x01A67C, "Adrianne Avenicci"),
        biz("Belethor's", "Belethor's General Goods", "General store run by Belethor. Everything's for sale!", 80, 0.030, 0x01A672, "Belethor"),
        biz("Arcadia's", "Arcadia's Cauldron", "Apothecary run by Arcadia.", 60, 0.035, 0x01A66D, "Arcadia"),
        biz("Drunken Huntsman", "The Drunken Huntsman", "Hunting supplies, run by Elrindir.", 50, 0.050, 0x01A681, "Elrindir"),
        biz("Bannered Mare", "The Bannered Mare", "Whiterun's inn, run by Hulda.", 100, 0.020, 0x01A66E, "Hulda"),
        biz("Honningbrew", "Honningbrew Meadery", "Meadery run by Sabjorn, just outside the city.", 90, 0.060, 0x02BA8D, "Sabjorn"),
    ],
    [  # Solitude
        biz("Radiant Raiment", "Radiant Raiment", "Fine clothing, run by the sisters Endarie and Taarie.", 110, 0.035, 0x0198AD, "Endarie"),
        biz("Bits and Pieces", "Bits and Pieces", "General goods, run by Sayma.", 85, 0.030, 0x0198C9, "Sayma"),
        biz("Angeline's", "Angeline's Aromatics", "Apothecary run by Angeline Morrard.", 65, 0.035, 0x0198D2, "Angeline Morrard"),
        biz("Fletcher", "Fletcher", "Bows and arrows, run by Fihada.", 55, 0.045, 0x0198B1, "Fihada"),
        biz("Winking Skeever", "The Winking Skeever", "Solitude's inn, run by Corpulus Vinius.", 100, 0.025, 0x0198A0, "Corpulus Vinius"),
        biz("Blacksmith", "Solitude Blacksmith", "The forge by the stables, run by Beirand.", 120, 0.040, 0x0198D8, "Beirand"),
    ],
    [  # Windhelm
        biz("Candlehearth Hall", "Candlehearth Hall", "Windhelm's oldest inn, run by Elda Early-Dawn.", 95, 0.025, 0x01B118, "Elda Early-Dawn"),
        biz("Sadri's", "Sadri's Used Wares", "Second-hand goods in the Gray Quarter, run by Revyn Sadri.", 70, 0.045, 0x01B123, "Revyn Sadri"),
        biz("White Phial", "The White Phial", "Apothecary run by old Nurelion and his assistant Quintus.", 75, 0.035, 0x01B115, "Nurelion"),
        biz("Blacksmith", "Windhelm Blacksmith", "Oengul War-Anvil's forge by the gate.", 120, 0.040, 0x01B135, "Oengul War-Anvil"),
        biz("Niranye's", "Niranye's Stall", "Market stall run by Niranye, who knows a lot of people.", 60, 0.055, 0x01B11C, "Niranye"),
    ],
    [  # Riften
        biz("Black-Briar Meadery", "Black-Briar Meadery", "Maven Black-Briar's meadery. Ungrien handles the sales.", 150, 0.030, 0x019DD1, "Maven Black-Briar", trader=0x019DDD),
        biz("Bee and Barb", "The Bee and Barb", "Riften's inn, run by Keerava.", 95, 0.030, 0x019DC8, "Keerava"),
        biz("Pawned Prawn", "The Pawned Prawn", "Pawn shop run by Bersi Honey-Hand.", 70, 0.050, 0x019DD0, "Bersi Honey-Hand"),
        biz("Elgrim's Elixirs", "Elgrim's Elixirs", "Apothecary under the boardwalk, run by Elgrim.", 65, 0.035, 0x019DFB, "Elgrim"),
        biz("Scorched Hammer", "The Scorched Hammer", "Balimund's forge.", 110, 0.040, 0x019DF1, "Balimund"),
        biz("Haelga's Bunkhouse", "Haelga's Bunkhouse", "Boarding house run by Haelga, a devoted follower of Dibella.", 55, 0.040, 0x019DDA, "Haelga", new=True),
    ],
    [  # Markarth
        biz("Silver-Blood Inn", "Silver-Blood Inn", "Markarth's inn, run by Kleppr.", 100, 0.025, 0x0198EC, "Kleppr"),
        biz("Arnleif and Sons", "Arnleif and Sons Trading Company", "General goods, run by Lisbet.", 80, 0.030, 0x0198EA, "Lisbet"),
        biz("Hag's Cure", "The Hag's Cure", "Apothecary run by Bothela.", 60, 0.035, 0x0198F7, "Bothela"),
        biz("Ghorza's Forge", "Ghorza's Forge", "Ghorza gra-Bagol's forge near the Hag's Cure.", 110, 0.040, 0x019906, "Ghorza gra-Bagol"),
        biz("Silverworks", "Endon's Silverworks", "Silver jewelry made by Endon and sold by Kerah.", 90, 0.040, 0x0198F2, "Kerah"),
        biz("Cidhna Mine", "Cidhna Mine", "The Silver-Blood family's prison mine. Thonar runs the business.", 160, 0.030, 0x0198E6, "Thonar Silver-Blood", trader=0),
    ],
    [  # Morthal
        biz("Moorside Inn", "Moorside Inn", "Morthal's inn, run by Jonna. Business is slow.", 45, 0.050, 0x01AA62, "Jonna"),
        biz("Thaumaturgist's Hut", "Thaumaturgist's Hut", "Apothecary run by Lami.", 55, 0.040, 0x01AA61, "Lami"),
        biz("Mire Diggers (penny)", "Hjaalmarch Mire Diggers", "PENNY STOCK. Digs bog iron and peat out of the marsh. Some weeks they strike iron; some weeks the marsh swallows the shovels.", 9, 0.180, 0, "nobody in particular", trader=0, new=True),
    ],
    [  # Dawnstar
        biz("Windpeak Inn", "Windpeak Inn", "Dawnstar's inn, run by Thoring.", 60, 0.035, 0x01A6C8, "Thoring"),
        biz("Mortar and Pestle", "The Mortar and Pestle", "Apothecary run by old Frida.", 55, 0.035, 0x01A6B5, "Frida"),
        biz("Rustleif's Smithy", "Rustleif's Smithy", "Forge run by Rustleif and Seren.", 85, 0.040, 0x01A6BE, "Rustleif"),
        biz("Quicksilver Mine", "Quicksilver Mine", "Leigelf's mine. The only quicksilver mine in Skyrim.", 120, 0.060, 0x01A6BD, "Leigelf", trader=0),
        biz("Iron-Breaker Mine", "Iron-Breaker Mine", "Beitild's iron mine.", 100, 0.050, 0x01A6B6, "Beitild", trader=0),
        biz("Whaling Venture (penny)", "Sea of Ghosts Whaling Venture", "PENNY STOCK. A rickety whaling crew sailing into the Sea of Ghosts. One good catch pays for a year; one storm sinks the lot.", 12, 0.200, 0, "nobody in particular", trader=0, new=True),
    ],
    [  # Falkreath
        biz("Dead Man's Drink", "Dead Man's Drink", "Falkreath's inn, run by Valga Vinicia.", 55, 0.035, 0x03A198, "Valga Vinicia"),
        biz("Grave Concoctions", "Grave Concoctions", "Apothecary run by Zaria.", 50, 0.045, 0x03A19B, "Zaria"),
        biz("Lod's Smithy", "Lod's Smithy", "Lod's forge.", 85, 0.040, 0x03A19F, "Lod"),
        biz("Gray Pine Goods", "Gray Pine Goods", "General goods, run by Solaf.", 70, 0.030, 0x01981E, "Solaf"),
        biz("Lumber Mill", "Falkreath Lumber Mill", "Bolund's mill.", 80, 0.035, 0x01981F, "Bolund", trader=0),
        biz("Grave-Plots (penny)", "Falkreath Grave-Plot Society", "PENNY STOCK. Sells burial plots in Skyrim's biggest graveyard. Business depends entirely on how many people are dying.", 10, 0.180, 0, "nobody in particular", trader=0, new=True),
    ],
    [  # Winterhold
        biz("Frozen Hearth", "The Frozen Hearth", "Winterhold's inn, run by Dagur.", 45, 0.040, 0x01C18D, "Dagur"),
        biz("Birna's Oddments", "Birna's Oddments", "Birna sells whatever she can find.", 50, 0.055, 0x01C18C, "Birna"),
        biz("Salvage Divers (penny)", "Collapse Salvage Divers", "PENNY STOCK. Divers searching the drowned half of old Winterhold for lost treasure. Mostly they find seaweed.", 8, 0.220, 0, "nobody in particular", trader=0, new=True),
    ],
]

assert len(BUSINESSES) == len(CITIES)
assert all(b["kind"] for lst in BUSINESSES for b in lst), "every business needs a kind"

# Weekly delivery to Major Shareholders: business name -> (Skyrim.esm item, count)
DELIVERIES = {
    "Honningbrew Meadery": (0x0508CA, 6),     # Honningbrew Mead (Black-Briar Mead once Maven owns it)
    "Black-Briar Meadery": (0x02C35A, 6),     # Black-Briar Mead
    "Cidhna Mine": (0x05ACDF, 10),            # Silver Ore
    "Quicksilver Mine": (0x05ACE2, 10),       # Quicksilver Ore
    "Iron-Breaker Mine": (0x071CF3, 15),      # Iron Ore
    "Falkreath Lumber Mill": (0x06F993, 20),  # Firewood
}
assert all(1 <= len(b) <= SLOTS for b in BUSINESSES)

# Whiterun slot 5 after Dampened Spirits
BLACK_BRIAR_WR = dict(button="Black-Briar", name="Black-Briar Meadery (Whiterun)",
                      blurb="The old Honningbrew Meadery, now owned by Maven Black-Briar.")

QUESTS = {                       # Skyrim.esm quest form IDs
    "MQ104": 0x02610C,           # Dragon Rising
    "TG03": 0x02154F,            # Dampened Spirits
    "CW03": 0x0D661C,            # Message to Whiterun
    "DB09": 0x01EA58,            # To Kill an Empire
    "MS11": 0x01F7A3,            # Blood on the Ice
    "TG09": 0x021555,            # Darkness Returns
    "MS01": 0x018B4B,            # The Forsworn Conspiracy
    "MS14": 0x025F3E,            # Laid to Rest
    "DA16": 0x0242AF,            # Waking Nightmare
    "MG08": 0x01F258,            # The Eye of Magnus
    "MQ305": 0x046EF2,           # Dragonslayer
}

# ---------------------------------------------------------------- Whiterun NPC traders
# Named Whiterun NPCs who trade Whiterun's six businesses (0 Warmaiden's, 1 Belethor's,
# 2 Arcadia's, 3 Drunken Huntsman, 4 Bannered Mare, 5 Honningbrew / Black-Briar).
# RefIDs checked against UESP. Styles: 1 momentum, 2 value, 3 loyal, 4 show-off, 5 omens, 6 spite.
# (name, refid, desire 0-1, starting purse, style, likes, like2, dislikes)
TRADER_STYLES = {"momentum": 1, "value": 2, "loyal": 3, "show-off": 4, "omens": 5, "spite": 6}
WR_TRADERS = [
    ("Nazeem",             0x01A6A4, 0.90, 1500, "show-off", -1, -1, -1),
    ("Ysolda",             0x01A69A, 0.85,  700, "momentum",  4, -1, -1),
    ("Belethor",           0x01A672, 0.80, 1200, "value",     1, -1, -1),
    ("Proventus Avenicci", 0x01A67D, 0.55, 2500, "value",     0, -1, -1),
    ("Adrianne Avenicci",  0x01A67C, 0.40,  600, "loyal",     0, -1, -1),
    ("Olfina Gray-Mane",   0x01A685, 0.50,  600, "loyal",     0,  4, -1),
    ("Eorlund Gray-Mane",  0x01A683, 0.30,  900, "loyal",     0, -1, -1),
    ("Fralia Gray-Mane",   0x01A684, 0.30,  800, "loyal",     0, -1, -1),
    ("Vignar Gray-Mane",   0x01A6A1, 0.35, 1200, "spite",     0, -1,  4),
    ("Olfrid Battle-Born", 0x01A687, 0.45, 3000, "spite",     4,  1,  0),
    ("Idolaf Battle-Born", 0x01A689, 0.60, 1400, "spite",     4, -1,  0),
    ("Bergritte Battle-Born", 0x01A688, 0.20, 800, "loyal",   4, -1,  0),
    ("Alfhild Battle-Born", 0x01A68B, 0.25,  500, "value",   -1, -1,  0),
    ("Jon Battle-Born",    0x01A68A, 0.35,  500, "loyal",     4, -1, -1),
    ("Olava the Feeble",   0x01A699, 0.40,  300, "omens",     2, -1, -1),
    ("Carlotta Valentia",  0x01A675, 0.65,  450, "value",     4, -1, -1),
    ("Mikael",             0x01A671, 0.70,  200, "momentum",  4, -1, -1),
    ("Brenuin",            0x02C90F, 0.95,   15, "momentum",  4, -1, -1),
    ("Heimskr",            0x01A682, 0.20,   40, "omens",    -1, -1,  5),
    ("Amren",              0x01A66A, 0.45,  350, "value",     0, -1, -1),
    ("Uthgerd the Unbroken", 0x091918, 0.50, 250, "momentum", 4,  5, -1),
    ("Anoriath",           0x01A680, 0.40,  300, "loyal",     3, -1, -1),
    ("Elrindir",           0x01A681, 0.35,  400, "loyal",     3, -1, -1),
    ("Arcadia",            0x01A66D, 0.30,  500, "loyal",     2, -1, -1),
    ("Hulda",              0x01A66E, 0.30,  900, "loyal",     4, -1,  5),
    ("Sabjorn",            0x02BA8D, 0.75,  400, "loyal",     5, -1, -1),
    ("Farengar Secret-Fire", 0x01A67E, 0.25, 1800, "value",   2, -1, -1),
    ("Danica Pure-Spring", 0x01A69F, 0.20,  400, "loyal",     2, -1, -1),
    ("Balgruuf the Greater", 0x01A677, 0.15, 5000, "value",   0, -1, -1),
    ("Maven Black-Briar",  0x019DD1, 0.30, 4000, "spite",    -1, -1,  5),
]
SABJORN, MAVEN = 25, 29

# Penny stocks (one per small town, city * 6 + slot) and the Whiterun traders who gamble on them.
PENNY_BIZ = [5 * 6 + 2, 6 * 6 + 5, 7 * 6 + 5, 8 * 6 + 2]
# name -> (appetite 0-1, gambler?)  gamblers bet big and chase swings; the ambitious buy cheap and cash out
PENNY_TRADERS = {
    "Brenuin": (0.90, True), "Mikael": (0.80, True), "Uthgerd the Unbroken": (0.80, True),
    "Nazeem": (0.40, True), "Olava the Feeble": (0.50, True),
    "Ysolda": (0.50, False), "Belethor": (0.60, False), "Olfrid Battle-Born": (0.40, False),
    "Carlotta Valentia": (0.40, False), "Maven Black-Briar": (0.30, False),
}
assert all(n in [t[0] for t in WR_TRADERS] for n in PENNY_TRADERS)

# Penny-stock investors from outside Whiterun. They only trade the penny stocks (no Whiterun
# businesses). Locals lean towards their own town's venture. RefIDs checked against UESP.
# (name, refid, home city, home penny index or -1, purse, appetite, gambler?)
OUTSIDE_TRADERS = [
    ("Ranmir",            0x01C18B, 8,  3,   60, 0.90, True),   # Winterhold drunk, drinking his tab away
    ("Kraldar",           0x01C190, 8,  3,  900, 0.60, False),  # wants Winterhold's glory back
    ("Dagur",             0x01C18D, 8,  3,  500, 0.40, False),  # Frozen Hearth innkeeper
    ("Benor",             0x01AA65, 5,  0,  250, 0.80, True),   # bets 100 gold on any fight
    ("Jorgen",            0x01AA60, 5,  0,  600, 0.40, False),  # runs Morthal's mill
    ("Karl",              0x01A6BC, 6,  1,  120, 0.80, True),   # Iron-Breaker miner, drinker
    ("Karita",            0x01A6C7, 6,  1,  150, 0.50, False),  # wants more than the Windpeak Inn
    ("Narri",             0x03A199, 7,  2,   80, 0.70, True),   # bored to death in Falkreath
    ("Runil",             0x019820, 7,  2,  700, 0.30, False),  # quiet priest with savings
    ("Sibbi Black-Briar", 0x019DD3, 3, -1, 2500, 0.70, True),   # spoiled, betting from his cell
    ("Brynjolf",          0x020545, 3, -1, 1500, 0.60, True),   # always selling a sure thing
    ("Gulum-Ei",          0x0198B7, 1, -1, 1800, 0.60, False),  # greedy fixer at the docks
    ("Erikur",            0x0198A9, 1, -1, 4000, 0.50, False),  # "half the businesses owe me money"
]
# Small-hold Jarls (and their civil-war rivals) gamble on their own town's penny stock with the
# hold's coffers: bigger purses and much bigger bets. Appetite and style from their characters.
# (name, refid, home city, home penny index, purse, appetite, gambler?)
JARL_GAMBLERS = [
    ("Siddgeir",          0x019822, 7,  2, 4000, 0.95, True),   # lazy, decadent, spends the taxes on himself
    ("Korir",             0x01C1B5, 8,  3, 1500, 0.80, True),   # bitter and desperate to restore Winterhold
    ("Skald the Elder",   0x01A6C0, 6,  1, 3000, 0.70, True),   # stubborn, sure he's always right
    ("Idgrod Ravencrone", 0x01AA66, 5,  0, 2500, 0.55, True),   # bets on her visions
    ("Sorli the Builder", 0x01AA57, 5,  0, 1500, 0.40, False),  # practical mine runner
    ("Dengeir of Stuhn",  0x01981B, 7,  2, 2000, 0.35, False),  # paranoid, suspects every deal is a plot
    ("Brina Merilis",     0x01A6B8, 6,  1, 2500, 0.30, False),  # disciplined old Legion officer
]
NPC_MAX = 64
assert len(WR_TRADERS) + len(OUTSIDE_TRADERS) + len(JARL_GAMBLERS) <= NPC_MAX

# Traders in the other eight holds. Each trades only the businesses of their own city (not the
# penny ventures, which have their own investors) in their own style. RefIDs from Skyrim.esm.
# (name, refid, city, style, appetite 0-1, purse, favorite business or None, hated business or None)
REGIONAL_TRADERS = [
    # Solitude
    ("Elisif the Fair",   0x0198C1, 1, "value",    0.25, 5000, "Radiant Raiment", None),
    ("Falk Firebeard",    0x0198C2, 1, "value",    0.30, 2500, None, None),
    ("Vittoria Vici",     0x0198B6, 1, "show-off", 0.70, 3000, "Radiant Raiment", None),
    ("Bryling",           0x0198BF, 1, "loyal",    0.35, 2000, "The Winking Skeever", None),
    ("Sybille Stentor",   0x0198C5, 1, "omens",    0.45, 1500, None, None),
    ("Viarmo",            0x0198CB, 1, "value",    0.40,  800, "The Winking Skeever", None),
    ("Jaree-Ra",          0x0198B9, 1, "momentum", 0.85,  400, None, None),
    ("Endarie",           0x0198AD, 1, "loyal",    0.40,  900, "Radiant Raiment", None),
    ("Taarie",            0x0198AC, 1, "loyal",    0.30,  700, "Radiant Raiment", None),
    ("Evette San",        0x0198B3, 1, "loyal",    0.35,  400, "The Winking Skeever", None),
    ("Corpulus Vinius",   0x0198A0, 1, "loyal",    0.40,  900, "The Winking Skeever", None),
    ("Sorex Vinius",      0x0198A3, 1, "momentum", 0.75,  300, None, None),
    ("Beirand",           0x0198D8, 1, "loyal",    0.30,  700, "Solitude Blacksmith", None),
    ("Fihada",            0x0198B1, 1, "loyal",    0.30,  600, "Fletcher", None),
    ("Angeline Morrard",  0x0198D2, 1, "loyal",    0.25,  500, "Angeline's Aromatics", None),
    ("Sayma",             0x0198C9, 1, "loyal",    0.35,  600, "Bits and Pieces", None),
    # Windhelm
    ("Ulfric Stormcloak", 0x01B131, 2, "spite",    0.20, 5000, "Windhelm Blacksmith", "Niranye's Stall"),
    ("Galmar Stone-Fist", 0x01B133, 2, "spite",    0.35, 1500, "Windhelm Blacksmith", "Sadri's Used Wares"),
    ("Brunwulf Free-Winter", 0x01B117, 2, "value", 0.40, 1800, "Sadri's Used Wares", None),
    ("Elda Early-Dawn",   0x01B118, 2, "loyal",    0.35, 1200, "Candlehearth Hall", None),
    ("Revyn Sadri",       0x01B123, 2, "loyal",    0.40,  700, "Sadri's Used Wares", None),
    ("Nurelion",          0x01B115, 2, "omens",    0.50,  900, "The White Phial", None),
    ("Quintus Navale",    0x01B116, 2, "loyal",    0.30,  400, "The White Phial", None),
    ("Oengul War-Anvil",  0x01B135, 2, "loyal",    0.30,  800, "Windhelm Blacksmith", None),
    ("Niranye",           0x01B11C, 2, "momentum", 0.80, 1500, "Niranye's Stall", None),
    ("Ambarys Rendar",    0x01B128, 2, "spite",    0.55,  500, None, "Candlehearth Hall"),
    ("Aval Atheron",      0x01B124, 2, "momentum", 0.70,  600, None, None),
    ("Torbjorn Shatter-Shield", 0x01B12B, 2, "value", 0.45, 2500, None, None),
    ("Tova Shatter-Shield", 0x01B12C, 2, "loyal",  0.25, 1000, "Candlehearth Hall", None),
    ("Viola Giordano",    0x01B13C, 2, "show-off", 0.65,  900, None, None),
    ("Rolff Stone-Fist",  0x03EFED, 2, "spite",    0.60,  200, None, "Sadri's Used Wares"),
    # Riften
    ("Hemming Black-Briar", 0x019DD2, 3, "spite",  0.40, 2500, "Black-Briar Meadery", "The Bee and Barb"),
    ("Keerava",           0x019DC8, 3, "loyal",    0.40,  900, "The Bee and Barb", "Black-Briar Meadery"),
    ("Talen-Jei",         0x019DC9, 3, "loyal",    0.30,  600, "The Bee and Barb", None),
    ("Bersi Honey-Hand",  0x019DD0, 3, "value",    0.60, 1200, "The Pawned Prawn", None),
    ("Elgrim",            0x019DFB, 3, "omens",    0.40,  500, "Elgrim's Elixirs", None),
    ("Balimund",          0x019DF1, 3, "loyal",    0.30,  800, "The Scorched Hammer", None),
    ("Haelga",            0x019DDA, 3, "show-off", 0.60,  700, "Haelga's Bunkhouse", None),
    ("Mjoll the Lioness", 0x019DF7, 3, "spite",    0.30,  300, None, "Black-Briar Meadery"),
    ("Brand-Shei",        0x019DDC, 3, "momentum", 0.70,  600, None, None),
    ("Madesi",            0x021EA6, 3, "value",    0.50,  400, None, None),
    ("Grelka",            0x04E0B3, 3, "spite",    0.50,  300, None, "The Bee and Barb"),
    ("Marise Aravel",     0x019E14, 3, "loyal",    0.30,  400, "The Bee and Barb", None),
    ("Laila Law-Giver",   0x019DEA, 3, "value",    0.20, 4000, "Black-Briar Meadery", None),
    ("Anuriel",           0x019DEE, 3, "momentum", 0.60, 1500, "Black-Briar Meadery", None),
    ("Indaryn",           0x019DCE, 3, "loyal",    0.35,  800, "Black-Briar Meadery", None),
    # Markarth
    ("Thongvor Silver-Blood", 0x0198E3, 4, "spite", 0.40, 3500, "Cidhna Mine", "Arnleif and Sons Trading Company"),
    ("Thonar Silver-Blood", 0x0198E6, 4, "value",  0.35, 5000, "Cidhna Mine", None),
    ("Betrid Silver-Blood", 0x0198E7, 4, "show-off", 0.55, 1500, "Silver-Blood Inn", None),
    ("Kleppr",            0x0198EC, 4, "loyal",    0.30,  600, "Silver-Blood Inn", None),
    ("Frabbi",            0x0198ED, 4, "spite",    0.40,  300, None, "Silver-Blood Inn"),
    ("Lisbet",            0x0198EA, 4, "loyal",    0.40,  900, "Arnleif and Sons Trading Company", None),
    ("Bothela",           0x0198F7, 4, "omens",    0.35,  500, "The Hag's Cure", None),
    ("Ghorza gra-Bagol",  0x019906, 4, "loyal",    0.35,  700, "Ghorza's Forge", None),
    ("Endon",             0x0198F1, 4, "loyal",    0.35, 1200, "Endon's Silverworks", None),
    ("Calcelmo",          0x019908, 4, "value",    0.25, 2500, None, None),
    ("Raerek",            0x019904, 4, "value",    0.45, 1800, "Cidhna Mine", None),
    ("Igmund",            0x019903, 4, "value",    0.20, 4500, "Cidhna Mine", None),
    ("Muiri",             0x0198F8, 4, "spite",    0.45,  200, None, "Silver-Blood Inn"),
    ("Hogni Red-Arm",     0x0284AD, 4, "momentum", 0.60,  400, None, None),
    ("Kerah",             0x0198F2, 4, "momentum", 0.55,  500, "Endon's Silverworks", None),
    # Morthal
    ("Jonna",             0x01AA62, 5, "loyal",    0.35,  500, "Moorside Inn", None),
    ("Lami",              0x01AA61, 5, "omens",    0.40,  300, "Thaumaturgist's Hut", None),
    ("Falion",            0x01AA5E, 5, "value",    0.30, 1000, "Thaumaturgist's Hut", None),
    ("Aslfur",            0x01AA68, 5, "value",    0.30,  800, None, None),
    ("Thonnir",           0x01AA6B, 5, "spite",    0.40,  400, None, "Thaumaturgist's Hut"),
    ("Lurbuk",            0x01AA64, 5, "show-off", 0.60,  300, "Moorside Inn", None),
    ("Hroggar",           0x01AA5D, 5, "spite",    0.45,  400, None, "Moorside Inn"),
    ("Idgrod the Younger", 0x01AA67, 5, "omens",   0.35,  600, None, None),
    ("Gorm",              0x01AA69, 5, "loyal",    0.30,  500, "Moorside Inn", None),
    # Dawnstar
    ("Thoring",           0x01A6C8, 6, "loyal",    0.35,  600, "Windpeak Inn", None),
    ("Frida",             0x01A6B5, 6, "omens",    0.35,  400, "The Mortar and Pestle", None),
    ("Rustleif",          0x01A6BE, 6, "loyal",    0.35,  500, "Rustleif's Smithy", None),
    ("Leigelf",           0x01A6BD, 6, "spite",    0.50,  700, "Quicksilver Mine", "Iron-Breaker Mine"),
    ("Beitild",           0x01A6B6, 6, "spite",    0.50,  700, "Iron-Breaker Mine", "Quicksilver Mine"),
    ("Madena",            0x01A6C3, 6, "value",    0.30,  900, "The Mortar and Pestle", None),
    ("Erandur",           0x024280, 6, "omens",    0.30,  300, None, None),
    ("Jod",               0x01A6C1, 6, "value",    0.35,  800, None, None),
    ("Irgnir",            0x01A6BB, 6, "momentum", 0.60,  300, None, None),
    # Falkreath
    ("Valga Vinicia",     0x03A198, 7, "loyal",    0.40,  700, "Dead Man's Drink", None),
    ("Zaria",             0x03A19B, 7, "omens",    0.35,  400, "Grave Concoctions", None),
    ("Lod",               0x03A19F, 7, "loyal",    0.30,  500, "Lod's Smithy", None),
    ("Solaf",             0x01981E, 7, "value",    0.45,  600, "Gray Pine Goods", None),
    ("Mathies",           0x01981A, 7, "loyal",    0.30,  400, "Falkreath Lumber Mill", None),
    ("Nenya",             0x019823, 7, "value",    0.30, 1200, None, None),
    ("Thadgeir",          0x04E5EA, 7, "loyal",    0.35,  300, "Dead Man's Drink", None),
    ("Indara Caerellia",  0x019819, 7, "loyal",    0.30,  500, "Gray Pine Goods", None),
    # Winterhold
    ("Birna",             0x01C18C, 8, "momentum", 0.70,  300, "Birna's Oddments", None),
    ("Haran",             0x01C18E, 8, "loyal",    0.35,  400, "The Frozen Hearth", None),
    ("Thaena",            0x01C1B6, 8, "loyal",    0.30,  300, "The Frozen Hearth", None),
    ("Malur Seloth",      0x01C192, 8, "value",    0.40,  900, None, None),
    ("Assur",             0x01C1B7, 8, "loyal",    0.30,  400, "The Frozen Hearth", None),
    ("Nelacar",           0x01E7D6, 8, "omens",    0.40,  500, None, None),
]

# Traders from the other holds who also play the penny ventures: name -> (appetite 0-1, gambler?).
# Gamblers chase the biggest swing and bail at +30% / -40%; the ambitious buy cheap and sell at +25%.
# Small-town traders lean towards their own town's venture.
REGIONAL_PENNY = {
    "Jaree-Ra": (0.80, True), "Sorex Vinius": (0.70, True), "Vittoria Vici": (0.40, False), "Falk Firebeard": (0.30, False),
    "Niranye": (0.60, False), "Aval Atheron": (0.60, True), "Viola Giordano": (0.50, True), "Torbjorn Shatter-Shield": (0.30, False),
    "Brand-Shei": (0.60, True), "Haelga": (0.50, True), "Bersi Honey-Hand": (0.60, False), "Anuriel": (0.50, False),
    "Hemming Black-Briar": (0.30, False),
    "Hogni Red-Arm": (0.60, True), "Kerah": (0.50, True), "Thonar Silver-Blood": (0.40, False), "Betrid Silver-Blood": (0.40, True),
    "Lurbuk": (0.70, True), "Irgnir": (0.60, True), "Madena": (0.30, False), "Solaf": (0.40, False),
    "Birna": (0.60, True), "Nelacar": (0.40, False),
}
assert all(n in [t[0] for t in REGIONAL_TRADERS] for n in REGIONAL_PENNY)
