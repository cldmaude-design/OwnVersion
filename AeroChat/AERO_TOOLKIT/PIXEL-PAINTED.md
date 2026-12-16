# Pixel-painted art direction (Legacy Journey)

Written 2026-12-16 ~03:15 ET from Joey's reference images, in a session that ran out of usage before
the panels were finished. **Pick up here tomorrow.** Nothing in this file is in the build.

## 1. What Joey asked for

He sent five reference images and said: *"These are examples of pixel painted style — use these as ref
and rebuild the two requested static panels."* Then: *"Generate 4 different sets of the 2 panels for me
to choose from based on the refs."*

The two panels are the ones from the earlier concept artifact: **the new galaxy map** and **landfall**.

## 2. What the references actually have (the rules)

The refs were: an isometric night ramen stall, a river valley with cumulus, a green hill path, a sunset
field with two figures, and a cherry tree over a meadow. What they share, and what our old flat sprite
look was missing:

1. **Dithered gradients, not flat fills.** Every sky, hillside and water body is two ramp steps mixed
   with an ordered (Bayer) dither. This is the single biggest difference from what we had.
2. **High colour count inside one object.** A hillside runs 5–7 greens, not 2. Shadow sides go *cooler*
   and slightly blue, not just darker.
3. **Clustered texture, not noise.** Grass and foliage are clumps of 3–6 px, placed by smooth noise,
   with a darker outline under each clump. Random single pixels read as dirt and look wrong.
4. **Aerial perspective.** Distant ridges lose contrast and shift toward the sky colour. Three depth
   bands minimum: far haze, mid, near.
5. **Painted clouds.** Cumulus are built by thresholding smooth noise, with a bright top edge and a
   cooler flat underside. Never circles.
6. **One specular highlight per solid object**, 1 px wide, on the surface facing the light. Matches the
   toolkit's "one glossy thing" rule by accident, so keep it.
7. **Depth cues in the foreground**: blades, flowers and stones along the bottom edge at larger pixel
   scale than the midground. The refs all do this.
8. **Resolution.** The refs are roughly 320–500 px wide, displayed big. Draw small, scale up with
   `image-rendering: pixelated`. Do not draw at full size.

Still binding: `AERO_TOOLKIT/START_HERE.md` wins on chrome (panels, buttons, labels stay Vista/white,
words not emoji), and **no purple** anywhere. LEGACY-PLAN §3 palette: bone white `#f4f1e8`, black glass
`#0d0f14`, pale gold `#ffd79a`, mirror blue-grey `#b9c7d2`, aqua/teal for the new galaxy.

## 3. The technique that works

Drawn from code into an `ImageData` buffer, same way `tools/pixel-*.js` draws the game's PNGs, so this
ports straight into the build. The three pieces:

- `dith(x,y)` — 4×4 Bayer threshold.
- `pick(ramp, t, x, y)` — sample a colour ramp at `t` (0–1), choosing the next step up when the
  fractional part beats the dither threshold. **This one function produces the painted look.**
- `fbm(noise, x, y, octaves)` — smooth value noise for clouds, nebulae, grass clumps and hill tops.

Everything else is composition: layer back to front, each layer a `t` built from a gradient plus fbm.

## 4. The four sets to generate tomorrow

One pass each, same two panels, so Joey can pick. Differences are in palette and light, not in subject.

| Set | Galaxy map | Landfall | The idea |
|---|---|---|---|
| A — **Cold dawn** | deep teal arm, white-hot star field | pale blue sky, low sun, long shadows | Closest to the river-valley ref. Safe default. |
| B — **Golden hour** | warm gold core fading to teal edges | sunset field, orange cloud underlights | Closest to the sunset-field ref. Most hopeful; risks looking like the old build. |
| C — **High noon, lush** | bright aqua, dense star field | strong greens, deep cloud shadows on the hills | Closest to the hill-path and cherry-tree refs. Best for "this world is worth it". |
| D — **Night landfall** | near-black with one bright arm | night, two moons, hulk windows and crate lamp as the only light | Closest to the ramen-stall ref. Best continuity from the glassing, hardest to read. |

Each set: galaxy 512×288, landfall 512×288, drawn with the same renderer, only ramps and light direction
swapped. Budget roughly one tool step per set plus one publish.

## 5. Where the work got to

A working renderer with both panels in cold-dawn (set A) colours was written and **not published** —
Joey called the stop first. The full source is below; it runs as a standalone HTML page. Paste it into a
file, open it, and the two panels draw on load. Tomorrow: lift the two ramp blocks out into a `SETS`
object, run it four times, publish one page with all eight panels.

Known rough edges in the code below, worth fixing before showing it:
- Grass clumps are still per-pixel, not clustered (rule 3 above) — the one rule the draft breaks.
- The Glass Reach beads need their labels; labels belong in the HTML chrome, not drawn as pixels.
- The hulk reads as a ship but its silhouette is generic; it needs one memorable shape.

## 5b. Done 2026-12-16 10:50 — all four sets built

`AERO_TOOLKIT/legacy-panels.html` in this folder is the finished page: all four sets, both panels,
eight canvases, drawn on load. Open it in a browser. The `SETS` object at the top holds every palette
and the light direction, so a fifth set is one more entry there and nothing else.

Fixed against the draft in §6, which is kept below only as the record:
- Grass and tree lines are clumped (quantised fbm) with a dark outline under each clump, per rule 3.
- The hulk is a blunt cryo-ark: nose dug into a soil mound, dorsal fin, three lit cryo blisters, tail
  mast and a ramp. It has a silhouette now.
- Labels live in the HTML chrome, not drawn in pixels.
- Three bugs found by looking at it rather than reading it: the mid hills shaded to near-black downward
  and left a flat dark mass; set D's hill ramp was too dark to read; and a strip between the far ridge
  and the mid hills was never painted at all, so it rendered pure black wherever the crest dipped low.
  All three are fixed. Lesson worth keeping: in this renderer every band must overdraw the one behind
  it, because an unpainted pixel is black, not sky.

Still open: Joey picks a set. Then the chosen palette goes into `tools/pixel-*.js` and the panels become
real screens for stage 2 (the cinematic) and stage 3 (the galaxy map).

## 5c. Joey 2026-12-16 11:06 — the sets become a day cycle, not a choice

Joey's call: the four sets are four times of day, so the scene follows the real clock instead of being
picked once. `AERO_TOOLKIT/legacy-daycycle.html` is the demo — one scene, a slider over 24 hours, Play
to run it.

It costs almost nothing because every set already uses the same ramp structure (same number of stops,
same role per stop), so a time of day is a lerp between two keyframes, not separate art. Keyframes:
night holds to 04:15, dawn 06:30, noon 13:00, golden hour 18:30, night 21:30, with a smoothstep between.
`night` is a 0–1 value, not a flag: the cryo ports, the crate lamp and the moons all ride it, so nothing
pops on.

**Decided:**
- **Noon is more vibrant** than set C was — deeper blue zenith, grass greens instead of olive, brighter
  water. The new ramps are the 13:00 keyframe in the demo.
- **Skies are no longer sold.** Joey 11:06. The sky belongs to the clock, so selling one makes no sense.
  Open question for whoever builds it: the live build sells three skies for Bubbles and gives the rest
  as habitability-tier rewards, so anyone who already bought one needs their Bubbles back when this
  lands. Nothing has been changed in the live build or in `aerochat`.
- **Server clock, not browser clock**, so two players in the same colony see the same sky. The game's
  day already runs on the host clock (`settle()`, raids, the pet's 21:00–08:00 sleep).
- **Time of day drives light only, never production.** Solar output dimming at night would change every
  balance number and would quietly punish whoever's play hours fall in the dark. Expansion 2 material,
  with the biomass clock.
- **Landfall does not cycle.** The first arrival is a story beat: script it at dawn, then hand over to
  the live clock once the player takes their first action. The glassing cinematic stays fixed-time.

Asset cost stays low because only the backdrop bands plus one global light pass vary. The 166 sprites in
`tools/pixel-civ.js` are not redrawn per time of day.

## 5d. Joey 2026-12-16 11:13 — the planet gets bigger, and gets biomes

**The reference images are in `AERO_TOOLKIT/refs/`** (Joey holds a licence to them; style only, never
copy their pixels, never ship them). `refs/01-valley-hills-CHOSEN.jpg` is the one to match.

**The chosen reference** for the landfall/colony panel is the green valley picture (overlapping hills
receding into haze, a winding dirt path, a wildflower meadow in front). Style only, never its pixels.
What to take from it: every hill lit along its sun-facing slope and dark at its base, layers that
**overlap** rather than sitting side by side, and a path that leads the eye from front to back. The
current panel's three bands barely overlap, which is why it reads flatter than the reference.

**Agreed direction, not yet built:**

1. **Flat ground, everything else backdrop.** The colony scene's curved `lineAt(x)` is why the planet
   reads tiny — you see a whole small globe. A flat ground band with a hazy horizon reads as a world too
   big to see the end of. Same pixels, opposite sense of scale. It also fixes the clipping bug for free
   (`drop = 0` + a foundation strip; no steep edge curve burying buildings unevenly).
2. **One playable plane, four or five scenery layers.** Buildings, citizens and roads live on the flat
   band and nothing else does. Far ridges / mid hills / near treeline / foreground fringe sit behind and
   in front, each scrolling slower than the one before it when the colony pans sideways. Backdrop is
   never clickable, so it can be as busy as the reference.
3. **Biomes are regions, not planets.** A planet becomes 3–6 sites, each with its own backdrop stack and
   ground ramp: temperate valley, highland, coast, ash flats, ice, jungle, and glass for Harrow-touched
   worlds. A colony sits in one region. Catalog entries, not code, per the Level 2 headroom rule. This
   also gives "bigger planet" a mechanical meaning: somewhere to expand across, not one lot grid.
4. **Cost control.** Each backdrop layer is drawn once per region per time-of-day into an offscreen
   canvas and then translated, never redrawn per frame. The 166 sprites in `tools/pixel-civ.js` do not
   change; only the backdrop bands and the ground ramp vary, by biome exactly as they already vary by
   hour.
5. **Consequence to accept:** with flat ground you never see curvature up close, so the globe lives only
   on the star map and the planet card. Zoomed out it is a world; zoomed in you are standing on it.

**Next task, agreed and not started:** draw ONE region in the valley style — flat build strip with
buildings actually sitting on it, overlapping backdrop layers behind — to check the scale reads before
any of this becomes a spec. Start from `legacy-daycycle.html`: keep its renderer and its clock, replace
the three terrain bands with the layered-overlap approach.

## 5e. Joey 2026-12-16 12:12 — third region built; a biome is data *plus one switch*

`AERO_TOOLKIT/legacy-region.html` now carries three regions on one renderer: temperate valley,
highland and **ash flats**. Ash flats was built to answer the question §5d point 3 left open — does the
structural-switch library stay small, or does every biome drag new code in with it? The answer, with the
bill shown rather than asserted:

- **Data, no code:** six crest functions, eight ramp tints, five numbers, one colour list, three vent
  positions. That is the bulk of the region.
- **Code, four small generalisations of things that already existed (6 lines total):** sky and cloud
  became tintable like every other ramp (ash needs a dusty sky and the clock alone cannot give it one);
  crops got their own ramp role, so the ground can be ash while the farm plot stays green; haze became a
  per-region multiplier; the meadow and foreground passes take a region colour list, which turns flowers
  into drifting ash flecks with no second pass.
- **Code, one genuinely new structure (~22 lines): fumaroles.** A vented ground — dark fissure mouth,
  ember lip that rides the `night` value, plume on the hulk's smoke trick. Neither of the first two
  regions had any version of it. Written region-neutral so ice can use it for steam.

**Tally: three regions, three structural switches** — back edge (trees *or* boulders), pale crest cap,
vented ground. One per region, none of them free. So the Level 2 headroom rule still holds, but the
honest form of it is *data plus one switch*, not data alone. Budget the library; don't assume it stops
growing.

**Checked, not assumed:** valley and highland render pixel-identical before and after the refactor
(same renders diffed), so adding a region does not disturb the ones already signed off.

**What to budget for the rest of the §5d catalog.** Coast and ice need standing water or ice — a surface
this renderer has no version of at all. Jungle needs a canopy *in front of* the build strip; layer 7 is
flowers only today, and anything in front of the colony must not hide it. Glass, for Harrow-touched
worlds, needs a mirror pass that reflects the sky band. Those three are the expensive ones. Plan on
**four to six more switches in total**, written once, after which biomes really are catalog entries.

**Art note.** Ash flats reads as the cheap world — the one the survey said was unclaimed, not good.
Crests go low and long so the eye runs to the horizon with nothing to stop it; the silhouette is carried
by two cinder cones (clamped ridge functions with notched summits, not gaussian lobes — a volcano wants
straight flanks) and the flats themselves are logistic terraces, flat-topped with one hard step, which is
what a cooled flow field does and what a rounded valley lobe cannot fake. The farm plot is the only green
thing in frame, which is §7's opening in one image: everything alive here, you brought.

**Open, for the owner:** nothing new. The §9 questions and the landfall dead-end are still where they
were — recommendations on record, not approved.

## 5f. Joey 2026-12-16 12:55 — the map was too small, and it was a layout problem

Owner's note, with a fullscreen reference: the world map *feels small*. It was, and almost none of
it was the art.

**What was actually wrong.** A 1024 x 512 canvas inside an 1180px page, with a title, a note, a
button bar, a legend and two paragraphs around it. That frames the planet as a figure in a
document. The reference is a basemap filling a 1600-wide window with nothing on it but a pause
chip, and the difference in felt scale is almost entirely the chrome, not the pixels.

**Three changes, in order of how much they bought:**

1. **App view** (`#app`, or the button). Body class that drops the page entirely: the canvas goes
   edge to edge at `100vw`, the ledger becomes a translucent panel pinned top-right at `z-index 8`,
   the day slider floats at the bottom. This is how it ships, so the page should default to looking
   like the product. Esc leaves; it also requests real fullscreen where the browser allows.
2. **Resolution is a control, not a constant.** 1024 / 1536 / 2048 / 3072, default **1536** (near
   1:1 on a 1600-wide desktop). `setRes()` re-allocates every map-sized array, the ImageData and
   the canvas, then redraws the same seed. Because every noise field is measured in
   features-per-map (`fbmW`'s P), **the world is identical at every resolution** — more pixels, not
   more planet. Verified by eye across 1024 and 1536: same coastlines, same capitals.
3. **Markers ride the resolution.** `SC = W/1024` now scales capital radii, town dots and road
   width. Without it, 3072 gives you a beautiful planet with invisible settlements — the markers
   were the one thing written in raw pixels.

**One real bug found by looking at it rather than reading it.** Harrow attention read **72 on day
0** and 56 on day 7, i.e. backwards and already maxed before the week started. The cause: it was
an absolute log of total power, and twelve surviving nations are *already* a big number. It is now
measured against **day 0 of that same world** (`G0`, cached in `buildHistory`), so every seed opens
at 14 and climbs; the terraform term is weighted to outrun the growth term late. Current curve on
seed 4821: **day 0 = 15, day 4 = 42 (surveying), day 7 = 67 (raiding)**. That is the shape
WORLD-PLAN 2.5 and 9 describe — the harvest is called by the world getting beautiful, and now the
slider actually shows it.

**Also added:** deep links `#app&day=7&res=2048`, which is how the stills were shot and is handy
for anyone wanting to open straight into one state.

**Still open, art, not blocking:** at day 7 the bloom reads mostly gold-and-oxide. The four
chemistries are in the data (`bl0..bl3`) but jade and coral are under-represented at the terraform
values a week produces, so a finished world is less polychrome than WORLD-PLAN 2.5 promises. Worth
one pass on the `vfield` province weighting and the `terra` curve — the owner should see a properly
four-coloured day 7 before this is signed off.

## 5g. Joey 2026-12-16 13:05 — the system view, and what a globe needs that a map does not

`AERO_TOOLKIT/legacy-system.html`. Five worlds, a belt, moons and a star, on the day slider, with
survey fog: the whole system starts dark and resolves as you reach the space age (WORLD-PLAN 2.7a).

**The one real technique note.** A globe is not a map with a circle mask. Sampling a flat noise
field by lat/lon pinches every feature into the poles, so each surface point is turned into a
**direction** `(x,y,z)` on the unit sphere and sampled with two 2D fields plus one detail field.
Seamless at the dateline, sane at the caps, and it reuses the map's noise toolkit unchanged.

**Three bugs found by looking at it, all of them palette, none of them lighting:**
- **Every ocean was bright shelf-teal**, so Anneth read as a glass marble. Cause: fbm piles up
  around 0.5, so a raw sea-level threshold puts almost all water within a hair of the shore. Fixed
  by stretching elevation (`sm(0.30,0.70,e)`) before thresholding — the same sea number then means
  what it says, and you get deep ocean, real continents and a shore band instead of mush.
- **Cold worlds used the bone ramp**, so Selvareth read as a cream ring with a dark bite out of it.
  Cold land is now taiga into a new grey-green `tundra` ramp. Never cream.
- **Caps covered a third of each globe** (`1 - ice*0.42` put the cap edge at the tropics). Now
  `1 - ice*0.30` with a noise-ragged edge, so a cap looks like a cap.

Also calmed: the atmosphere rim was glazing whole globes teal (exponent 3.4 to 5.0, strength .62 to
.34), and night-side city lights were sprinkled uniformly like glitter — they now sit on a
low-frequency cluster field, so lights gather where a civilisation would actually be. Lights only
read at the larger planet sizes; below about 20 px radius they are not worth drawing.

**Composition, learned the hard way.** First pass put the star at 0.165 W with orbits scaled to
0.47 W, which crammed the system into the left third and pushed orbit 4 off-canvas entirely. The
star is now centred, `AMAX` is derived from **both** axes (`min(W*0.445, H*0.44/0.34)`) so the
outermost orbit always fits, and planet radii are set against orbit spacing rather than picked by
eye. Labels flip above or below the globe depending on which side of the star they are on.

**Survey fog is the best thing on the page.** Day 1 is your own world and four unresolved points of
light with catalogue numbers; no orbits drawn for worlds you have not surveyed, no belt, no probe
lines. Day 6 is the whole system plus a blue ring around the world that is answering. The two
stills side by side are the clearest statement of the week-1 arc we have.

**Open, art:** at some day/phase combinations two planets overlap and their labels collide (orbit 3
and 4 especially), and Kesh's label can land on the star's. Cheap fix is a label-collision pass;
not blocking.

## 6. The renderer (set A, as written)

```html
<script>
(function(){
var W=512,H=288;
var B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function dith(x,y){return (B[y&3][x&3]+0.5)/16;}
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function ramp(a){return a.map(hex);}
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise(seed){var p=new Float32Array(65536),r=mul(seed),i;
 for(i=0;i<65536;i++)p[i]=r();
 return function(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,
  u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),
  g=function(a,b){return p[((a&255))+((b&255))*256]},
  a=g(xi,yi),b2=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1),
  t1=a+(b2-a)*u,t2=c+(d-c)*u;return t1+(t2-t1)*v;};}
function fbm(n,x,y,o){var s=0,a=.5,f=1,t=0;for(var i=0;i<o;i++){s+=a*n(x*f,y*f);t+=a;a*=.5;f*=2;}return s/t;}

function Buf(id){var cv=document.getElementById(id),cx=cv.getContext('2d'),im=cx.createImageData(W,H);
 var d=im.data;for(var i=3;i<d.length;i+=4)d[i]=255;
 return {cx:cx,im:im,d:d,
  px:function(x,y,c){if(x<0||y<0||x>=W||y>=H)return;var i=((y|0)*W+(x|0))*4;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2];},
  pick:function(r,t,x,y){t=t<0?0:t>1?1:t;var f=t*(r.length-1),i=Math.floor(f);
    if(f-i>dith(x,y))i=Math.min(i+1,r.length-1);return r[i];},
  put:function(x,y,r,t){this.px(x,y,this.pick(r,t,x,y));},
  mix:function(x,y,c,k){if(x<0||y<0||x>=W||y>=H)return;var i=((y|0)*W+(x|0))*4;
    this.d[i]+= (c[0]-this.d[i])*k; this.d[i+1]+=(c[1]-this.d[i+1])*k; this.d[i+2]+=(c[2]-this.d[i+2])*k;},
  done:function(){this.cx.putImageData(this.im,0,0);}};
}

/* ---------------- panel 1: the new galaxy ---------------- */
function galaxy(){
 var b=Buf('gx'),n=noise(7),n2=noise(23),r=mul(99);
 var SPACE=ramp(['#060910','#0a1018','#0e1824','#132231','#18303f','#1e3f4e']);
 var NEB=ramp(['#16303a','#1b4851','#226a66','#2e8f83','#55b6a4','#92dcc6','#d2f2e6']);
 var GLASS=ramp(['#171d23','#2a343d','#414e58','#5c6b78','#8496a4','#b9c7d2','#e6edf2']);
 var x,y;
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   var g=fbm(n,x/64,y/64,4), g2=fbm(n2,x/22,y/22,3);
   var yc=146+58*Math.sin(x/W*2.4+.55);
   var wid=74+30*Math.sin(x/96+1.1);
   var arm=1-Math.abs(y-yc)/wid; if(arm<0)arm=0;
   var v=arm*arm*(.42+.95*g)+.14*g2*arm;
   var cx=x-300,cy=y-140,halo=Math.max(0,1-Math.sqrt(cx*cx*.9+cy*cy*2.1)/230);
   v+=halo*.18*(.5+g);
   if(v>.07) b.put(x,y,NEB,Math.min(1,v*.92));
   else b.put(x,y,SPACE,.16+.5*g+.18*g2);
 }
 /* far stars, then near stars */
 var i;
 for(i=0;i<620;i++){var sx=(r()*W)|0, sy=(r()*H)|0, k=.25+r()*.45;
   b.mix(sx,sy,[210,228,236],k);}
 for(i=0;i<110;i++){var sx2=(r()*W)|0, sy2=(r()*H)|0;
   b.mix(sx2,sy2,[244,248,250],.95);
   b.mix(sx2+1,sy2,[230,240,246],.35); b.mix(sx2-1,sy2,[230,240,246],.35);
   b.mix(sx2,sy2+1,[230,240,246],.35); b.mix(sx2,sy2-1,[230,240,246],.35);}

 /* the Glass Reach: old galaxy, drained of colour */
 for(y=176;y<H;y++)for(x=0;x<190;x++){
   var dx=(x-54)/118, dy=(y-252)/74, dd=Math.sqrt(dx*dx+dy*dy);
   if(dd>1) continue;
   var fade=Math.min(1,(1-dd)*2.4);
   var gg=fbm(n,x/40,y/40,3);
   var i2=((y|0)*W+(x|0))*4, lum=(b.d[i2]*.3+b.d[i2+1]*.5+b.d[i2+2]*.2)/255;
   var c=b.pick(GLASS,.10+lum*.5+gg*.22,x,y);
   b.mix(x,y,c,fade*.86);
 }
 var beads=[[40,246],[66,268],[92,240],[58,222],[112,262],[86,284],[130,236],[36,272],[108,216]];
 for(i=0;i<beads.length;i++){
   var bx=beads[i][0],by=beads[i][1],rad=i%3===0?4:3;
   for(y=-rad-1;y<=rad+1;y++)for(x=-rad-1;x<=rad+1;x++){
     var dd2=Math.sqrt(x*x+y*y);
     if(dd2<=rad){ var t=.42+ (-(x+y))/(rad*3.2); b.px(bx+x,by+y,b.pick(GLASS,t,bx+x,by+y)); }
     else if(dd2<=rad+1) b.mix(bx+x,by+y,[13,15,20],.6);
   }
   b.px(bx-1,by-1,[244,248,250]); b.mix(bx,by-1,[214,228,236],.7);
 }

 /* 24 systems in three bands */
 var nodes=[],rr=mul(4242);
 function band(cx2,cy2,rx,ry,count,kind,inner){
   for(var k=0;k<count;k++){
     var a=(k/count)*Math.PI*2+rr()*.6;
     var rad=inner+(1-inner)*Math.sqrt(.25+rr()*.75);
     nodes.push({x:Math.round(cx2+Math.cos(a)*rx*rad), y:Math.round(cy2+Math.sin(a)*ry*rad), k:kind});
   }
 }
 band(196,160,46,38,6,0,.25);
 band(306,146,104,78,10,1,.55);
 band(418,78,78,52,8,2,.3);
 var KC=[hex('#8fd0c4'),hex('#6fb6cf'),hex('#b9c7d2')];
 var LANE=hex('#cdf0e2');

 /* lanes: each node to its two nearest */
 function line(a,c,k){
   var dx=c.x-a.x,dy=c.y-a.y,st=Math.max(Math.abs(dx),Math.abs(dy));
   for(var s=0;s<=st;s++){var t=s/st,lx=Math.round(a.x+dx*t),ly=Math.round(a.y+dy*t);
     b.mix(lx,ly,LANE,k*(.30+.45*Math.sin(t*Math.PI)));}
 }
 for(i=0;i<nodes.length;i++){
   var ds=[];
   for(var j=0;j<nodes.length;j++){if(i===j)continue;
     var dx3=nodes[i].x-nodes[j].x,dy3=nodes[i].y-nodes[j].y;
     ds.push({j:j,d:dx3*dx3+dy3*dy3});}
   ds.sort(function(p,q){return p.d-q.d});
   for(var m=0;m<2;m++) line(nodes[i],nodes[ds[m].j],nodes[i].k===2?.5:.85);
 }
 /* a glint travelling on one lane of each band, drawn as a bright pixel pair */
 for(i=0;i<nodes.length;i+=5){ b.mix(nodes[i].x+6,nodes[i].y-4,[232,252,246],.85); }

 for(i=0;i<nodes.length;i++){
   var nd=nodes[i], rad2=nd.k===2?3:4, col=KC[nd.k];
   for(y=-rad2-2;y<=rad2+2;y++)for(x=-rad2-2;x<=rad2+2;x++){
     var dd3=Math.sqrt(x*x+y*y);
     if(dd3<=rad2){
       var sh=Math.max(0,Math.min(1,.55+(-(x*.8+y))/(rad2*2.6)));
       b.px(nd.x+x,nd.y+y,[col[0]*(.45+sh*.72),col[1]*(.45+sh*.72),col[2]*(.45+sh*.72)]);
     } else if(dd3<=rad2+1){ b.mix(nd.x+x,nd.y+y,[13,15,20],.72);
     } else if(dd3<=rad2+2){ b.mix(nd.x+x,nd.y+y,col,.16); }
   }
   b.px(nd.x-1,nd.y-2,[248,252,252]); b.mix(nd.x,nd.y-2,[236,248,248],.6); b.mix(nd.x-2,nd.y-1,[236,248,248],.6);
 }

 /* the Harrow, very far off in the Deep */
 var hx=472,hy=34;
 for(var a2=0;a2<Math.PI*2;a2+=.012){
   var ex=Math.round(hx+Math.cos(a2)*26), ey=Math.round(hy+Math.sin(a2)*8);
   b.mix(ex,ey,[13,15,20],.9); b.mix(ex,ey+1,[255,215,154],.30);
 }
 b.done();
}

/* ---------------- panel 2: landfall ---------------- */
function landfall(){
 var b=Buf('lf'),n=noise(11),n2=noise(31),n3=noise(53),r=mul(1234);
 var SKY=ramp(['#2d6f96','#3e8cb0','#5cabc9','#86c8de','#b2dfea','#d6f0f2','#eefaf7']);
 var CLOUD=ramp(['#93b6cb','#b7d5e4','#dcecf4','#f2fafc','#ffffff']);
 var FAR=ramp(['#55788e','#6b8fa3','#80a3b5','#97b8c6']);
 var MID=ramp(['#1d4038','#28574a','#33705d','#428b6e']);
 var GRASS=ramp(['#14301d','#1b4526','#265f2e','#357f38','#4b9f44','#6fc054','#a3da72']);
 var WATER=ramp(['#1d5d78','#2b7f9c','#45a3bd','#74ccdf','#bdeef3']);
 var METAL=ramp(['#161b2b','#242d44','#3a4760','#55657e','#7a8aa0','#a8b7c7','#d6e2ec']);
 var x,y,i;
 var hor=150;

 for(y=0;y<hor;y++)for(x=0;x<W;x++){
   var w=fbm(n,x/90,y/50,3);
   b.put(x,y,SKY,y/hor*.98+ (w-.5)*.13);
 }
 /* cumulus banks */
 for(y=4;y<128;y++)for(x=0;x<W;x++){
   var band2=Math.exp(-Math.pow((y-54)/34,2))*1.0 + Math.exp(-Math.pow((y-100)/20,2))*.62;
   var c=fbm(n2,x/46,y/26,4);
   var v=c*band2*1.62-.58;
   if(v>0){
     var lift=Math.max(0,Math.min(1,v*2.1 + (54-y)/90));
     b.put(x,y,CLOUD,.18+lift*.95);
   }
 }
 /* two moons */
 function disc(cx2,cy2,rad,pal,sh){
   for(var yy=-rad-1;yy<=rad+1;yy++)for(var xx=-rad-1;xx<=rad+1;xx++){
     var dd=Math.sqrt(xx*xx+yy*yy);
     if(dd<=rad){var t=.5+(-(xx+yy*.8))/(rad*2.6)+sh;
       var g=fbm(n3,(cx2+xx)/7,(cy2+yy)/7,2);
       b.put(cx2+xx,cy2+yy,pal,t*.8+g*.22);}
     else if(dd<=rad+1) b.mix(cx2+xx,cy2+yy,[255,255,255],.10);
   }
 }
 disc(404,42,10,ramp(['#8a7a5e','#b9a47c','#dcc79a','#ffd79a','#fff0d2']),.05);
 disc(443,66,4,ramp(['#5e6c78','#8496a4','#b9c7d2','#e6edf2']),.02);

 /* far ridge */
 for(x=0;x<W;x++){
   var top=Math.round(126+11*Math.sin(x/74)+7*Math.sin(x/23+2)+9*fbm(n,x/40,3,2));
   for(y=top;y<hor+12;y++){
     var hz=Math.min(1,(y-top)/26);
     b.put(x,y,FAR,.75-hz*.55+ (fbm(n2,x/16,y/9,2)-.5)*.2);
   }
 }
 /* mid hills with tree clusters */
 for(x=0;x<W;x++){
   var top2=Math.round(148+15*Math.sin(x/52+1.2)+8*Math.sin(x/17)+10*fbm(n2,x/30,9,2));
   for(y=top2;y<190;y++){
     var tex=fbm(n3,x/11,y/7,3);
     b.put(x,y,MID,.28+tex*.78-(y-top2)/90);
   }
   for(y=top2-5;y<top2+3;y++){
     if(fbm(n3,x/5,y/4,2)>.56) b.put(x,y,MID,.12+fbm(n,x/3,y/3,2)*.5);
   }
 }
 /* near valley */
 for(x=0;x<W;x++){
   var top3=Math.round(172+11*Math.sin(x/88+2.1)+5*fbm(n,x/26,17,2));
   for(y=top3;y<H;y++){
     var dpt=(y-top3)/(H-top3);
     var tex2=fbm(n2,x/(5+dpt*9),y/(3.5+dpt*6),4);
     b.put(x,y,GRASS,.22+dpt*.42+tex2*.72);
   }
 }
 /* stream */
 for(y=196;y<H;y++){
   var dpt2=(y-196)/(H-196);
   var cxs=352+66*Math.sin((y-196)/44)-dpt2*46;
   var half=5+dpt2*18;
   for(x=Math.round(cxs-half);x<=Math.round(cxs+half);x++){
     var e=1-Math.abs(x-cxs)/half;
     var rip=fbm(n3,x/9,y/4,3);
     b.put(x,y,WATER,.22+e*.55+rip*.5);
     if(e<.22) b.mix(x,y,[20,48,30],.45);
   }
 }
 /* landing scar */
 for(y=206;y<262;y++)for(x=96;x<274;x++){
   var dx4=(x-182)/88,dy4=(y-234)/26,dd4=Math.sqrt(dx4*dx4+dy4*dy4);
   if(dd4>1)continue;
   var k=Math.min(1,(1-dd4)*2.0)*.8;
   var sg=fbm(n,x/13,y/8,3);
   b.mix(x,y,[Math.round(40+sg*40),Math.round(34+sg*30),Math.round(28+sg*22)],k);
 }
 /* the Landing Hulk */
 var hx=118,hy=196,hw=136,hh=42;
 for(y=hy;y<hy+hh;y++)for(x=hx;x<hx+hw;x++){
   var px2=(x-hx)/hw, py=(y-hy)/hh;
   var topEdge=.20+.30*Math.pow(px2,1.7)-.10*Math.sin(px2*3.1);
   var botEdge=.96-.22*Math.pow(1-px2,2.2);
   if(py<topEdge||py>botEdge)continue;
   var inner=(py-topEdge)/(botEdge-topEdge);
   var sh2=1-inner;
   var pl=fbm(n3,x/15,y/10,3);
   var t=.18+sh2*.62+pl*.26;
   if(inner<.09) t=.96;                     /* the one gloss highlight */
   if(inner>.78) t*=.5;
   b.put(x,y,METAL,t);
   if(py<topEdge+.03) b.mix(x,y,[214,226,236],.35);
 }
 /* hull seams, lit doorway, struts, antenna */
 for(x=hx+22;x<hx+hw-10;x+=23)for(y=hy+10;y<hy+hh-6;y++) b.mix(x,y,[12,16,26],.45);
 for(y=hy+16;y<hy+32;y++)for(x=hx+96;x<hx+110;x++){
   var dv=(x-hx-96)/14;
   b.put(x,y,ramp(['#6b5a34','#ad8f4e','#e4c07c','#ffd79a','#fff1d6']),.3+dv*.5+(y-hy-16)/40);
 }
 for(y=hy+20;y<hy+30;y++) b.mix(hx+95,y,[12,16,26],.8);
 var struts=[[hx+24,10],[hx+66,13],[hx+112,11]];
 for(i=0;i<struts.length;i++){
   for(y=hy+hh-4;y<hy+hh-4+struts[i][1];y++){
     b.px(struts[i][0],y,METAL[2]); b.px(struts[i][0]+1,y,METAL[3]);
   }
   for(x=struts[i][0]-3;x<=struts[i][0]+4;x++) b.px(x,hy+hh-4+struts[i][1],METAL[1]);
 }
 for(y=hy-16;y<hy+6;y++) b.px(hx+34,y,METAL[4]);
 b.px(hx+34,hy-17,[255,215,154]);
 /* ramp down from the doorway */
 for(i=0;i<22;i++){
   var rx=hx+110+i, ry=hy+30+Math.round(i*.55);
   for(x=rx;x<rx+2;x++)for(y=ry;y<ry+2;y++) b.put(x,y,METAL,.52-i*.012);
 }
 /* smoke */
 for(i=0;i<260;i++){
   var t2=r(), sy=hy-6-t2*78, sx=hx+32+Math.sin(t2*5.0)*13*t2+r()*7-3;
   b.mix(sx,sy,[226,236,240],(1-t2)*.42);
 }
 /* supply crate */
 for(y=238;y<250;y++)for(x=272;x<290;x++){
   var cv=(y-238)/12;
   b.put(x,y,ramp(['#5c4a28','#8a6f3c','#b89a58','#e4c07c','#ffd79a']),.78-cv*.5);
 }
 for(x=272;x<290;x++){b.mix(x,238,[255,241,214],.6);b.mix(x,249,[26,22,14],.6);}
 for(y=238;y<250;y++){b.mix(272,y,[26,22,14],.5);b.mix(289,y,[26,22,14],.5);}
 for(x=275;x<287;x++) b.mix(x,243,[90,72,40],.7);
 /* four colonists */
 var crew=[[258,236],[266,241],[296,240],[306,235]];
 var SUIT=[hex('#d8e4ec'),hex('#9fb4c6'),hex('#cdf0e2'),hex('#b9c7d2')];
 for(i=0;i<crew.length;i++){
   var cx3=crew[i][0],cy3=crew[i][1],s=SUIT[i];
   b.px(cx3,cy3-7,[232,206,176]); b.px(cx3+1,cy3-7,[214,186,154]);
   b.px(cx3,cy3-8,[60,52,44]); b.px(cx3+1,cy3-8,[60,52,44]);
   for(y=cy3-6;y<cy3-1;y++){b.px(cx3,y,s);b.px(cx3+1,y,[s[0]*.72,s[1]*.72,s[2]*.72]);}
   b.px(cx3,cy3-1,[40,46,58]); b.px(cx3+1,cy3-1,[40,46,58]);
   b.mix(cx3-1,cy3,[16,34,22],.5); b.mix(cx3+2,cy3,[16,34,22],.4);
 }
 /* foreground blades and flowers */
 for(i=0;i<1700;i++){
   var gx2=r()*W, gy2=H-1-r()*r()*44, len=2+r()*5;
   var dark=fbm(n,gx2/9,gy2/5,2);
   for(y=0;y<len;y++) b.put(gx2, gy2-y, GRASS, .10+dark*.5+y*.045);
 }
 for(i=0;i<190;i++){
   var fx=r()*W, fy=H-1-r()*r()*52;
   var pal=r()<.62?[255,215,154]:[232,246,250];
   b.mix(fx,fy,pal,.9); b.mix(fx+1,fy,pal,.4); b.mix(fx,fy-1,pal,.4);
 }
 b.done();
}
galaxy(); landfall();
})();
</script>
```
