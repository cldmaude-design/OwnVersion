; ================================================================ EXCHANGE TICKER (engine v15)
; The Exchange Ticker power: a static screen in the style of the Whiterun ticker (Interface/WRE_Ticker.swf).
; In a city: the city index (30 days), your shares there with a 30-day worth line and lifetime profit, and the latest
; story on each business you own. Outside a city: the whole portfolio, lifetime profit, and news on your shares.
; The SWF only draws; all layout is here. Colors are 0xRRGGBB.
int[] tkCost          ; per business (0-53) and city share (54-62): gold ever spent buying (from v15; earlier
                      ; saves start from what they hold now)
int[] tkCityBank      ; per hold: profit taken selling city shares
string[] bzNews       ; per business: latest story, "Headline|Body"
int[] bzNewsDay       ; engine day it ran
int[] bzNewsMove      ; k4l: that story's move, in percent (+20, -12...)
string[] hzNews       ; k4l: per hold, the latest hold-wide story "Headline|Body"
int[] hzNewsDay
int[] hzMove          ; +5 / -5
bool tickerRequested = false

int Property TkTxt = 0xE4DECE AutoReadOnly
int Property TkDim = 0x96918A AutoReadOnly
int Property TkCream = 0xF0E8CD AutoReadOnly
int Property TkGreen = 0x78C478 AutoReadOnly
int Property TkRed = 0xDE6054 AutoReadOnly
int Property TkAmber = 0xEEB646 AutoReadOnly
int Property TkEdge = 0x968C76 AutoReadOnly
int Property TkRule = 0x5C5850 AutoReadOnly

Function TkInit()
	tkCost = new int[63]
	tkCityBank = new int[9]
	bzNews = new string[54]
	bzNewsDay = new int[54]
	EnsureLedger()
	int b = 0
	while b < 54
		tkCost[b] = paid[b]
		b += 1
	endwhile
	if cityPaid
		int c = 0
		while c < 9
			tkCost[54 + c] = cityPaid[c]
			c += 1
		endwhile
	endif
EndFunction

Function TkNewsInit()
	if !bzNewsMove
		bzNewsMove = new int[54]
	endif
	if !hzNews
		hzNews = new string[9]
		hzNewsDay = new int[9]
		hzMove = new int[9]
	endif
EndFunction

; k4l: called where stories move prices, so the Ticker can colour them and show the move
Function TkNoteShopMove(int b, float m)
	TkNewsInit()
	bzNewsMove[b] = Round((m - 1.0) * 100.0)
EndFunction

bool[] hzGood         ; k4s: the latest hold-wide story was good news (its colour on a flat day)
Function TkNoteHoldStory(int c, string text, bool good)
	TkNewsInit()
	if !hzGood
		hzGood = new bool[9]
	endif
	hzGood[c] = good
	hzNews[c] = text
	hzNewsDay[c] = engDayN
	if good
		hzMove[c] = 5
	else
		hzMove[c] = -5
	endif
EndFunction

; k4s: the real move of the day the latest hold-wide story ran (set at the day's end)
Function TkNoteHoldMove(int c, float mv)
	TkNewsInit()
	if hzNewsDay[c] == engDayN
		int r = Math.Floor(mv + 0.5)
		hzMove[c] = r                                    ; 0 on a flat day: no number, the story's own colour
	endif
EndFunction

string Function TkMoveText(int m)
	if m >= 0
		return "+" + m + "%"
	endif
	return m + "%"
EndFunction

; the Exchange Ticker power's effect calls this and ends, so the power can be used again at once
Function RequestTicker()
	tickerRequested = true
	RegisterForSingleUpdate(0.1)
EndFunction

; ---------------------------------------------------------------- drawing calls into the SWF
Function TkT(float x, float y, float w, int size, int color, string s, float h = 0.0)
	string[] a = new string[8]
	a[0] = (x as int) + ""
	a[1] = (y as int) + ""
	a[2] = (w as int) + ""
	if h <= 0.0
		a[3] = ((size * 2) as int) + ""
		a[6] = "0"
	else
		a[3] = (h as int) + ""
		a[6] = "1"                                       ; wraps
	endif
	a[4] = size + ""
	a[5] = color + ""
	a[7] = s
	UI.InvokeStringA("CustomMenu", "_root.T", a)
EndFunction

Function TkBox(float x, float y, float w, float h, int fill, int alpha, int line, int lw)
	float[] a = new float[8]
	a[0] = x
	a[1] = y
	a[2] = w
	a[3] = h
	a[4] = fill
	a[5] = alpha
	a[6] = line
	a[7] = lw
	UI.InvokeFloatA("CustomMenu", "_root.B", a)
EndFunction

Function TkRuleAt(float x1, float y, float x2, int color)
	float[] a = new float[4]
	a[0] = x1
	a[1] = y
	a[2] = x2
	a[3] = color
	UI.InvokeFloatA("CustomMenu", "_root.H", a)
EndFunction

Function TkPanel(float x, float y, float w, float h, string title)
	TkBox(x, y, w, h, 0x262626, 94, TkEdge, 2)
	TkT(x + 24, y + 16, w - 40, 21, TkTxt, title)
EndFunction

; a line chart of vals[0..n-1] with two labelled guide lines
Function TkChart(float x, float y, float w, float h, float[] vals, int n, int color, float g1, string l1, float g2, string l2)
	float lo = g2
	float hi = g1
	int i = 0
	while i < n
		if vals[i] < lo
			lo = vals[i]
		endif
		if vals[i] > hi
			hi = vals[i]
		endif
		i += 1
	endwhile
	float pad = (hi - lo) * 0.06
	if pad <= 0.0
		pad = 1.0
	endif
	lo -= pad
	hi += pad
	TkGuide(x, y, w, h, lo, hi, g1, l1)
	TkGuide(x, y, w, h, lo, hi, g2, l2)
	float[] a = Utility.CreateFloatArray(n + 9)
	a[0] = x
	a[1] = y
	a[2] = w
	a[3] = h
	a[4] = lo
	a[5] = hi
	a[6] = color
	a[7] = 3
	a[8] = n
	i = 0
	while i < n
		a[9 + i] = vals[i]
		i += 1
	endwhile
	UI.InvokeFloatA("CustomMenu", "_root.L", a)
EndFunction

Function TkGuide(float x, float y, float w, float h, float lo, float hi, float g, string label)
	if label == ""
		return
	endif
	float gy = y + h - (g - lo) * h / (hi - lo)
	TkRuleAt(x, gy, x + w, TkRule)
	TkT(x - 84, gy - 10, 80, 13, TkDim, label)
EndFunction

; ---------------------------------------------------------------- numbers as text
string Function TkSigned(int g)
	if g >= 0
		return "+" + TkCommas(g) + "g"
	endif
	return "-" + TkCommas(-g) + "g"
EndFunction

string Function TkCommas(int g)
	if g < 1000
		return g + ""
	endif
	int rest = g % 1000
	string r = rest + ""
	if rest < 10
		r = "00" + r
	elseif rest < 100
		r = "0" + r
	endif
	return TkCommas(g / 1000) + "," + r
EndFunction

int Function TkColorOf(float v)
	if v < 0.0
		return TkRed
	endif
	return TkGreen
EndFunction

string Function TkOneDec(float v)
	int t = Round(v * 10.0)
	string sign = ""
	if t < 0
		sign = "-"
		t = -t
	endif
	return sign + (t / 10) + "." + (t % 10)
EndFunction

string Function TkAgo(int day)
	int ago = engDayN - day
	if ago <= 0
		return "today"
	elseif ago == 1
		return "yesterday"
	endif
	return ago + " days ago"
EndFunction

; the city index k days ago (100 = normal), from the same 30-day price history as the Charts power
float Function TkCityAt(int c, int k)
	CityStockSetup()
	float total = 0.0
	int n = 0
	int s = 0
	while s < cityCount[c]
		int b = c * 6 + s
		if !IsPenny(b) && cityP0[b] > 0.0
			total += PastPrice(b, k) / cityP0[b]
			n += 1
		endif
		s += 1
	endwhile
	if n == 0
		return 100.0
	endif
	return 100.0 * total / n
EndFunction

int Function TkDays()
	int n = whCount
	if n > 29
		n = 29
	endif
	return n + 1
EndFunction

; ---------------------------------------------------------------- holdings
; rows: up to 63 holdings (business b, or 54 + c for a city share), filled by TkCollect
int[] tkRowId
int tkRows = 0

Function TkCollect(int only)                       ; only = a hold, or -1 for every hold
	tkRowId = new int[63]
	tkRows = 0
	int b = 0
	while b < 54
		if owned[b] > 0 && (only < 0 || b / 6 == only)
			tkRowId[tkRows] = b
			tkRows += 1
		endif
		b += 1
	endwhile
	if cityOwned
		int c = 0
		while c < 9
			if cityOwned[c] > 0 && (only < 0 || c == only)
				tkRowId[tkRows] = 54 + c
				tkRows += 1
			endif
			c += 1
		endwhile
	endif
	int i = 0                                          ; most valuable first
	while i < tkRows - 1
		int best = i
		int j = i + 1
		while j < tkRows
			if TkValue(tkRowId[j]) > TkValue(tkRowId[best])
				best = j
			endif
			j += 1
		endwhile
		int t = tkRowId[i]
		tkRowId[i] = tkRowId[best]
		tkRowId[best] = t
		i += 1
	endwhile
EndFunction

int Function TkValue(int id)
	if id >= 54
		return cityOwned[id - 54] * Round(CityStockPrice(id - 54))
	endif
	return owned[id] * Round(price[id])
EndFunction

int Function TkGain(int id)
	if id >= 54
		return TkValue(id) - cityPaid[id - 54]
	endif
	return TkValue(id) - paid[id]
EndFunction

float Function TkToday(int id)
	if id >= 54
		return PctChange(TkCityAt(id - 54, 1), CityStockPrice(id - 54))
	endif
	return PctChange(PastPrice(id, 1), price[id])
EndFunction

float Function TkWorthAt(int id, int k)
	if id >= 54
		return cityOwned[id - 54] * TkCityAt(id - 54, k)
	endif
	return owned[id] * PastPrice(id, k)
EndFunction

string Function TkRowName(int id)
	string n = ""
	if id >= 54
		n = Ticker(id - 54) + " (the whole city)"
	else
		n = NameOf(id)
	endif
	if StringUtil.GetLength(n) > 24
		n = StringUtil.Substring(n, 0, 22) + "..."
	endif
	return n
EndFunction

int Function TkHoldOf(int id)
	if id >= 54
		return id - 54
	endif
	return id / 6
EndFunction

; profit taken (sales and dividends) in a hold, or every hold (-1)
int Function TkTaken(int only)
	EnsureLedger()
	int t = 0
	int b = 0
	while b < 54
		if only < 0 || b / 6 == only
			t += banked[b]
		endif
		b += 1
	endwhile
	int c = 0
	while c < 9
		if only < 0 || c == only
			t += tkCityBank[c]
		endif
		c += 1
	endwhile
	return t
EndFunction

int Function TkCostIn(int only)
	int t = 0
	int i = 0
	while i < 63
		int h = i / 6
		if i >= 54
			h = i - 54
		endif
		if only < 0 || h == only
			t += tkCost[i]
		endif
		i += 1
	endwhile
	return t
EndFunction

int Function TkHeldGain(int only)                    ; gain on the shares still held
	int t = 0
	int b = 0
	while b < 54
		if owned[b] > 0 && (only < 0 || b / 6 == only)
			t += TkGain(b)
		endif
		b += 1
	endwhile
	if cityOwned
		int c = 0
		while c < 9
			if cityOwned[c] > 0 && (only < 0 || c == only)
				t += TkGain(54 + c)
			endif
			c += 1
		endwhile
	endif
	return t
EndFunction

; ---------------------------------------------------------------- the screen
Function ShowTicker()
	EnsureUpgraded()
	EngUpgrade()                                     ; an older save gets its v15 arrays before the first new day
	if !cityCount || !tkCost
		return
	endif
	UI.OpenCustomMenu("WRE_Ticker")
	int tries = 0
	while !UI.IsMenuOpen("CustomMenu") && tries < 20
		Utility.WaitMenuMode(0.1)
		tries += 1
	endwhile
	if !UI.IsMenuOpen("CustomMenu")
		ShowPortfolio()                                  ; the Flash screen didn't open: the text portfolio instead
		return
	endif
	Utility.WaitMenuMode(0.3)
	TkBox(0, 0, 1280, 720, 0x121212, 70, 0, 0)
	int c = CityOfPlayer()
	TkNewsInit()
	if c >= 0
		TkCityPanel(c)
		TkSharesPanel(c)
		TkCityNews(c, 868, 40, 400, 650)
		TkT(14, 696, 900, 14, TkDim, "Exchange Ticker.  Last 30 days.  Any key or click closes.")
	else
		TkAllPanel()
		TkLifetimeAll()
		TkCitiesPanel()
		TkNewsPanel(-1, 656, 434, 612, 256, 3, 88)
		TkT(14, 696, 900, 14, TkDim, "Exchange Ticker, outside a city: your whole portfolio.  Last 30 days.  Any key or click closes.")
	endif
EndFunction

Function TkCityPanel(int c)
	TkPanel(12, 40, 400, 650, cityName[c] + " (the whole city)")
	float now = CityStockPrice(c)
	float d1 = PctChange(TkCityAt(c, 1), now)
	int n = TkDays()
	float d30 = PctChange(TkCityAt(c, n - 1), now)
	TkT(36, 80, 360, 46, TkCream, Ticker(c) + "  " + TkOneDec(now))
	TkT(38, 142, 170, 22, TkColorOf(d1), FormatPct(d1) + " today")
	TkT(200, 146, 200, 18, TkColorOf(d30), FormatPct(d30) + " in " + (n - 1) + " days")
	string tag = ""
	int col = TkGreen
	if engVersion >= 11 && ralOn && ralOn[c]
		tag = "RALLY  day " + (engDayN - ralStart[c] + 1)
	elseif holdBad && holdBad[c]
		tag = "PANIC  day " + (engDayN - holdBadSince[c] + 1)
		col = TkRed
	elseif ralHang && ralHang[c] > 0
		tag = "COOLING OFF"
		col = TkAmber
	endif
	if tag != ""
		TkBox(36, 184, 22 + StringUtil.GetLength(tag) * 8, 26, 0x262626, 0, col, 2)
		TkT(46, 186, 200, 15, col, tag)
	endif
	float[] v = Utility.CreateFloatArray(n)
	int i = 0
	while i < n
		v[i] = TkCityAt(c, n - 1 - i)
		i += 1
	endwhile
	int lc = TkCream
	if now < 90.0
		lc = TkAmber
	endif
	TkChart(100, 236, 292, 160, v, n, lc, 100.0, "100 normal", 90.0, "90")
	; k4l: every shop in the city as a ticker; a gold dot on the ones the player owns
	TkRuleAt(36, 420, 388, TkRule)
	TkT(36, 430, 360, 17, TkTxt, cityName[c] + "'s shops")
	TkT(36, 460, 150, 13, TkDim, "Shop")
	TkT(222, 460, 60, 13, TkDim, "Price")
	TkT(282, 460, 60, 13, TkDim, "Today")
	TkT(338, 460, 60, 13, TkDim, (n - 1) + " days")
	float ry = 486
	int s = 0
	while s < cityCount[c]
		int b = c * 6 + s
		float t1 = PctChange(PastPrice(b, 1), price[b])
		float t30 = PctChange(PastPrice(b, n - 1), price[b])
		int nc = TkTxt
		if owned[b] > 0
			TkBox(24, ry + 7, 6, 6, TkAmber, 100, TkAmber, 0)
			nc = TkCream
		endif
		string nm = NameOf(b)
		if StringUtil.GetLength(nm) > 23
			nm = StringUtil.Substring(nm, 0, 21) + "."
		endif
		TkT(36, ry, 186, 15, nc, nm)
		TkT(222, ry, 60, 15, TkTxt, Round(price[b]) + "g")
		TkT(282, ry, 60, 15, TkColorOf(t1), FormatPct(t1))
		TkT(338, ry, 60, 15, TkColorOf(t30), FormatPct(t30))
		ry += 28
		s += 1
	endwhile
	TkT(36, 660, 360, 13, TkDim, "Gold dot: you own shares. 100 = normal.")
EndFunction

; k4l: in a city, all of its news: the player's own shops first (green good, red bad, with the move), then the rest.
; k4m: rewritten with plain, unique local names (in k4l only the label line showed, not the headline and story).
Function TkCityNews(int c, float x, float y, float w, float h)
	TkPanel(x, y, w, h, "News in " + cityName[c])
	int[] cnId = new int[7]                          ; business ids, or 54 = this hold's latest hold-wide story
	int[] cnDay = new int[7]
	bool[] cnMine = new bool[7]
	int cnN = 0
	int cnPass = 0
	while cnPass < 2
		int cnS = 0
		while cnS < cityCount[c]
			int cnB = c * 6 + cnS
			if cnN < 7 && bzNews[cnB] != "" && ((owned[cnB] > 0) == (cnPass == 0))
				cnId[cnN] = cnB
				cnDay[cnN] = bzNewsDay[cnB]
				cnMine[cnN] = cnPass == 0
				cnN += 1
			endif
			cnS += 1
		endwhile
		if cnPass == 1 && cnN < 7 && hzNews[c] != ""
			cnId[cnN] = 54
			cnDay[cnN] = hzNewsDay[c]
			cnMine[cnN] = false
			cnN += 1
		endif
		cnPass += 1
	endwhile
	int cnA = 0                                      ; newest first within each group (own shops stay on top)
	while cnA < cnN - 1
		int cnBest = cnA
		int cnZ = cnA + 1
		while cnZ < cnN
			if cnMine[cnZ] == cnMine[cnBest] && cnDay[cnZ] > cnDay[cnBest]
				cnBest = cnZ
			endif
			cnZ += 1
		endwhile
		if cnBest != cnA
			int cnTmpId = cnId[cnA]
			int cnTmpDay = cnDay[cnA]
			bool cnTmpMine = cnMine[cnA]
			cnId[cnA] = cnId[cnBest]
			cnDay[cnA] = cnDay[cnBest]
			cnMine[cnA] = cnMine[cnBest]
			cnId[cnBest] = cnTmpId
			cnDay[cnBest] = cnTmpDay
			cnMine[cnBest] = cnTmpMine
		endif
		cnA += 1
	endwhile
	float cnY = y + 42
	if cnN == 0
		TkT(x + 24, cnY, w - 48, 15, TkTxt, "No news here yet.")
	endif
	int cnK = 0
	while cnK < cnN && cnY < y + h - 100
		int cnItem = cnId[cnK]
		string cnText = ""
		string cnLabel = ""
		int cnMove = 0
		if cnItem == 54
			cnText = hzNews[c]
			cnLabel = cityName[c]
			cnMove = hzMove[c]
		else
			cnText = bzNews[cnItem]
			cnLabel = NameOf(cnItem)
			cnMove = bzNewsMove[cnItem]
		endif
		int cnBar = StringUtil.Find(cnText, "|")
		string cnHead = cnText
		string cnBody = ""
		if cnBar >= 0
			cnHead = StringUtil.Substring(cnText, 0, cnBar)
			cnBody = StringUtil.Substring(cnText, cnBar + 1)
		endif
		int cnLabelColor = TkAmber
		int cnHeadColor = TkCream
		cnLabel = cnLabel + "  -  " + TkAgo(cnDay[cnK])
		if cnMine[cnK]
			cnLabelColor = TkColorOf(cnMove)
			cnHeadColor = cnLabelColor
			if cnMove != 0
				cnLabel = cnLabel + "   " + TkMoveText(cnMove)
			endif
		elseif cnItem == 54                            ; k4s: hold-wide stories always green / red; the move if you hold shares here
			cnLabelColor = TkColorOf(cnMove)
			if cnMove == 0 && hzGood && !hzGood[c]
				cnLabelColor = TkRed
			endif
			cnHeadColor = cnLabelColor
			if cnMove != 0 && CityHoldings(c) > 0
				cnLabel = cnLabel + "   " + TkMoveText(cnMove)
			endif
		endif
		TkT(x + 24, cnY, w - 48, 13, cnLabelColor, cnLabel)
		cnY += 20
		TkT(x + 24, cnY, w - 48, 18, cnHeadColor, cnHead)
		cnY += 25
		cnBody = TkFirstSentence(cnBody, 138)       ; k4n: one-sentence summary; the full story is in Market News
		int cnLines = StringUtil.GetLength(cnBody) / 46 + 1
		float cnBh = cnLines * 20 + 4
		TkT(x + 24, cnY, w - 48, 15, TkTxt, cnBody, cnBh)
		cnY += cnBh + 12
		cnK += 1
	endwhile
	TkT(x + 24, y + h - 34, w - 48, 14, TkDim, "Your shares first: green good news, red bad.")
EndFunction

; k4n: the first sentence of a story (up to . ! or ?, plus a closing quote), cut at a word only if longer than most
string Function TkFirstSentence(string fsText, int fsMost)
	int fsLen = StringUtil.GetLength(fsText)
	int fsI = 0
	int fsEnd = fsLen
	while fsI < fsLen && fsEnd == fsLen
		string fsCh = StringUtil.GetNthChar(fsText, fsI)
		if fsCh == "." || fsCh == "!" || fsCh == "?"
			int fsJ = fsI + 1
			if fsJ < fsLen && StringUtil.GetNthChar(fsText, fsJ) == "\""
				fsJ += 1
			endif
			if fsJ >= fsLen || StringUtil.GetNthChar(fsText, fsJ) == " "
				fsEnd = fsJ
			endif
		endif
		fsI += 1
	endwhile
	string fsOut = StringUtil.Substring(fsText, 0, fsEnd)
	if fsEnd > fsMost
		int fsCut = fsMost - 3
		while fsCut > 20 && StringUtil.GetNthChar(fsOut, fsCut) != " "
			fsCut -= 1
		endwhile
		fsOut = StringUtil.Substring(fsOut, 0, fsCut) + "..."
	endif
	return fsOut
EndFunction

Function TkSharesPanel(int c)
	TkPanel(436, 40, 408, 650, "Your " + cityName[c] + " shares")
	TkCollect(c)
	if tkRows == 0
		TkT(460, 100, 360, 16, TkTxt, "You own no shares in " + cityName[c] + " yet.")
	else
		TkTable(460, 98, c, 5, false)
		int n = TkDays()
		float[] v = Utility.CreateFloatArray(n)
		int i = 0
		while i < n
			float sum = 0.0
			int r = 0
			while r < tkRows
				sum += TkWorthAt(tkRowId[r], n - 1 - i)
				r += 1
			endwhile
			v[i] = sum
			i += 1
		endwhile
		TkT(460, 300, 360, 15, TkDim, "Worth of your shares here, " + (n - 1) + " days")
		TkWorthChart(520, 330, 300, 140, v, n)
	endif
	TkLifetimeBox(460, 500, 360, 164, c, "Lifetime in " + cityName[c])
EndFunction

; a worth chart with gold guides at its low and high
Function TkWorthChart(float x, float y, float w, float h, float[] v, int n)
	float lo = v[0]
	float hi = v[0]
	int i = 1
	while i < n
		if v[i] < lo
			lo = v[i]
		endif
		if v[i] > hi
			hi = v[i]
		endif
		i += 1
	endwhile
	TkChart(x, y, w, h, v, n, TkCream, hi, Round(hi) + "g", lo, Round(lo) + "g")
EndFunction

; the holdings table; most valuable first, up to maxRows (then "and N more"); allHolds adds a Hold column
Function TkTable(float x, float y, int only, int maxRows, bool allHolds)
	float cn = x
	float co = x + 156
	float cv = x + 200
	float ct = x + 262
	float cg = x + 324
	if allHolds
		cn = x + 104
		co = x + 294
		cv = x + 364
		ct = x + 444
		cg = x + 524
		TkT(x, y, 100, 14, TkDim, "Hold")
	endif
	TkT(cn, y, 150, 14, TkDim, "Business")
	TkT(co, y, 50, 14, TkDim, "Own")
	TkT(cv, y, 70, 14, TkDim, "Value")
	TkT(ct, y, 70, 14, TkDim, "Today")
	TkT(cg, y, 80, 14, TkDim, "Gain")
	float ry = y + 24
	int total = 0
	int gain = 0
	float wsum = 0.0
	float wold = 0.0
	int r = 0
	while r < tkRows
		int id = tkRowId[r]
		int val = TkValue(id)
		int g = TkGain(id)
		float td = TkToday(id)
		total += val
		gain += g
		wsum += val
		if td > -100.0
			wold += val / (1.0 + td / 100.0)
		endif
		if r < maxRows
			int own = 0
			if id >= 54
				own = cityOwned[id - 54]
			else
				own = owned[id]
			endif
			if allHolds
				TkT(x, ry, 100, 16, TkDim, cityName[TkHoldOf(id)])
			endif
			TkT(cn, ry + 1, 190, 15, TkTxt, TkRowName(id))
			TkT(co + 8, ry, 50, 16, TkTxt, own + "")
			TkT(cv, ry, 80, 16, TkTxt, TkCommas(val) + "g")
			TkT(ct, ry, 70, 16, TkColorOf(td), FormatPct(td))
			TkT(cg, ry, 90, 16, TkColorOf(g), TkSigned(g))
			ry += 28
		endif
		r += 1
	endwhile
	if tkRows > maxRows
		TkT(cn, ry, 300, 14, TkDim, "and " + (tkRows - maxRows) + " more")
		ry += 22
	endif
	TkRuleAt(x, ry + 2, cg + 90, TkRule)
	TkT(x, ry + 8, 100, 16, TkCream, "Total")
	float tdAll = 0.0
	if wold > 0.0
		tdAll = PctChange(wold, wsum)
	endif
	TkT(cv, ry + 8, 80, 16, TkCream, TkCommas(total) + "g")
	TkT(ct, ry + 8, 70, 16, TkColorOf(tdAll), FormatPct(tdAll))
	TkT(cg, ry + 8, 90, 16, TkColorOf(gain), TkSigned(gain))
EndFunction

Function TkLifetimeBox(float x, float y, float w, float h, int only, string title)
	TkBox(x, y, w, h, 0x262626, 0, TkRule, 1)
	TkT(x + 20, y + 12, w - 40, 16, TkTxt, title)
	int taken = TkTaken(only)
	int held = TkHeldGain(only)
	int profit = taken + held
	TkT(x + 20, y + 38, 220, 40, TkColorOf(profit), TkSigned(profit))
	int cost = TkCostIn(only)
	if cost > 0
		TkT(x + 210, y + 50, 140, 26, TkColorOf(profit), FormatPct(profit * 100.0 / cost))
	endif
	TkT(x + 20, y + 96, w - 40, 14, TkDim, "Profit taken (sales, dividends): " + TkSigned(taken))
	TkT(x + 20, y + 116, w - 40, 14, TkDim, "On the shares you still hold: " + TkSigned(held))
	if cost > 0
		TkT(x + 20, y + 136, w - 40, 14, TkDim, "Percent of the " + TkCommas(cost) + "g you have put in.")
	endif
EndFunction

Function TkAllPanel()
	TkPanel(12, 40, 620, 650, "Your shares in every hold")
	TkCollect(-1)
	if tkRows == 0
		TkT(36, 100, 560, 16, TkTxt, "You own no shares yet.")
		return
	endif
	TkTable(36, 84, -1, 8, true)
	int n = TkDays()
	float[] v = Utility.CreateFloatArray(n)
	int i = 0
	while i < n
		float sum = 0.0
		int r = 0
		while r < tkRows
			sum += TkWorthAt(tkRowId[r], n - 1 - i)
			r += 1
		endwhile
		v[i] = sum
		i += 1
	endwhile
	TkT(36, 400, 560, 15, TkDim, "Worth of all your shares, " + (n - 1) + " days")
	TkWorthChart(100, 430, 500, 230, v, n)
EndFunction

Function TkLifetimeAll()
	TkPanel(656, 40, 612, 196, "Lifetime, every hold")
	int taken = TkTaken(-1)
	int held = TkHeldGain(-1)
	int profit = taken + held
	TkT(680, 72, 300, 50, TkColorOf(profit), TkSigned(profit))
	int cost = TkCostIn(-1)
	if cost > 0
		TkT(960, 88, 280, 30, TkColorOf(profit), FormatPct(profit * 100.0 / cost))
	endif
	TkT(680, 138, 560, 15, TkDim, "Profit taken (sales, dividends): " + TkSigned(taken) + ".  On shares you hold: " + TkSigned(held) + ".")
	int best = -1
	int worst = -1
	int bp = 0
	int wp = 0
	int c = 0
	while c < 9
		if TkCostIn(c) > 0
			int p = TkTaken(c) + TkHeldGain(c)
			if best < 0 || p > bp
				best = c
				bp = p
			endif
			if worst < 0 || p < wp
				worst = c
				wp = p
			endif
		endif
		c += 1
	endwhile
	if best >= 0 && worst != best
		TkT(680, 172, 560, 16, TkTxt, "Best hold: " + cityName[best] + " " + TkSigned(bp) + ".  Worst: " + cityName[worst] + " " + TkSigned(wp) + ".")
	elseif best >= 0
		TkT(680, 172, 560, 16, TkTxt, "All of it in " + cityName[best] + ".")
	endif
EndFunction

; k4l: every city's stock today, three to a row; a gold dot where the player holds shares
Function TkCitiesPanel()
	TkPanel(656, 250, 612, 170, "Every city today")
	int c = 0
	while c < 9
		float x = 680 + (c % 3) * 196
		float y = 296 + (c / 3) * 38
		if CityHoldings(c) > 0
			TkBox(x - 12, y + 8, 6, 6, TkAmber, 100, TkAmber, 0)
		endif
		float now = CityStockPrice(c)
		float d1 = PctChange(TkCityAt(c, 1), now)
		int vc = TkTxt
		if now < 90.0
			vc = TkAmber
		endif
		TkT(x, y, 52, 17, TkCream, Ticker(c))
		TkT(x + 52, y, 60, 17, vc, TkOneDec(now))
		TkT(x + 108, y, 80, 17, TkColorOf(d1), FormatPct(d1))
		c += 1
	endwhile
EndFunction

; the latest story on each business you own (newest first), up to most
Function TkNewsPanel(int only, float x, float y, float w, float h, int most, int chars)
	TkPanel(x, y, w, h, "News on your shares")
	int[] ids = new int[54]
	int n = 0
	int b = 0
	while b < 54
		if owned[b] > 0 && (only < 0 || b / 6 == only) && bzNews[b] != ""
			ids[n] = b
			n += 1
		endif
		b += 1
	endwhile
	int i = 0
	while i < n - 1                                    ; newest first
		int best = i
		int j = i + 1
		while j < n
			if bzNewsDay[ids[j]] > bzNewsDay[ids[best]]
				best = j
			endif
			j += 1
		endwhile
		int t = ids[i]
		ids[i] = ids[best]
		ids[best] = t
		i += 1
	endwhile
	float ty = y + 48
	if n == 0
		TkT(x + 24, ty, w - 48, 15, TkTxt, "No stories yet about the businesses you own.")
	endif
	int bodySize = 15
	if only < 0
		bodySize = 14
	endif
	i = 0
	while i < n && i < most && ty < y + h - 60
		int id = ids[i]
		string t = bzNews[id]
		int bar = StringUtil.Find(t, "|")
		string head = t
		string body = ""
		if bar >= 0
			head = StringUtil.Substring(t, 0, bar)
			body = StringUtil.Substring(t, bar + 1)
		endif
		int mv = bzNewsMove[id]
		int nc = TkColorOf(mv)
		string lab = NameOf(id) + "  -  " + TkAgo(bzNewsDay[id])
		if mv != 0
			lab += "   " + TkMoveText(mv)
		endif
		TkT(x + 24, ty, w - 48, 13, nc, lab)
		ty += 19
		TkT(x + 24, ty, w - 48, 17, nc, head)
		ty += 23
		if only < 0 && StringUtil.GetLength(body) > chars
			body = StringUtil.Substring(body, 0, chars - 3) + "..."          ; k4l: one line each outside a city
		endif
		int lines = StringUtil.GetLength(body) / chars + 1
		float bh = lines * (bodySize + 5) + 6
		TkT(x + 24, ty, w - 48, bodySize, TkTxt, body, bh)
		ty += bh + 10
		i += 1
	endwhile
	if only >= 0
		TkT(x + 24, y + h - 42, w - 48, 14, TkDim, "All other news: Exchange power, Market News.")
	endif
EndFunction
