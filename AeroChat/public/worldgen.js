// AeroWorld: the Legacy planet generator, shared by the server (civ.js, for sites and the landing spot) and the page
// (civ-ui.js, to paint the World map). Ported from AERO_TOOLKIT/legacy-worldmap.html (Joey, art session); the world
// math is unchanged, the DOM, the tribes' history and the territory painting were left out (the game draws claims itself).
// generate(seed, width) -> { W, H, isLand, biome, elev, flow, sites:[{u,v,q,biome}], landing:{u,v}, caps:[{t,u,v}], paint(rgba) }
// u/v are 0..1 across the map, so a site means the same place at any resolution.
(function (root) {
'use strict';
function generate(seed, Wd) {
var W = Wd || 1024, H = W >> 1, N = W * H, D = null;
var elev=new Float32Array(N), temp=new Float32Array(N), wet=new Float32Array(N),
    biome=new Uint8Array(N), region=new Int8Array(N), flow=new Float32Array(N),
    shade=new Float32Array(N), tex=new Float32Array(N), isLand=new Uint8Array(N),
    caps=[], towns=[], landing=null, SEED=0, LANDPCT=0;
var HIST=[], DAY=0, POW=[], LORD=[], jit14=null;
var SC=W/1024;
var B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function dith(x,y){return (B[y&3][x&3]+0.5)/16;}
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function ramp(a){return a.map(hex);}
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};}
function noise(seed){var p=new Float32Array(65536),r=mul(seed),i;
 for(i=0;i<65536;i++)p[i]=r();
 return function(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,
  u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),
  g=function(a,b){return p[(a&255)+(b&255)*256];},
  a=g(xi,yi),b2=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1),
  t1=a+(b2-a)*u,t2=c+(d-c)*u;return t1+(t2-t1)*v;};}
function fbm(n,x,y,o){var s=0,a=.5,f=1,t=0;for(var i=0;i<o;i++){s+=a*n(x*f,y*f);t+=a;a*=.5;f*=2;}return s/t;}
function fbmW(n,x,y,o,P){x=((x%P)+P)%P;var t=x/P; /* wrap first: callers add offsets (x+1.7), which broke the blend at the dateline */return fbm(n,x,y,o)*(1-t)+fbm(n,x-P,y,o)*t;}
function ridgeW(n,x,y,o,P){var v=fbmW(n,x,y,o,P);v=1-Math.abs(v*2-1);return v*v;}
function cl(v,a,b){return v<a?a:v>b?b:v;}
function sm(e0,e1,x){x=cl((x-e0)/(e1-e0),0,1);return x*x*(3-2*x);}
function lerpC(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
/* feature-count coordinates: P features across the whole map, square aspect */
function CU(x,P){return x/W*P;}
function CV(y,P){return y/H*(P/2);}

/* ---- the palette. rust land, jade sea, bone desert, no purple anywhere ---- */
var PAL={
 abyss : ramp(['#04202a','#062a36','#083340','#0a3b47']),
 deep  : ramp(['#083340','#0b4350','#0e535d','#11636a']),
 shelf : ramp(['#11636a','#177c7a','#1f9289','#28a89a']),
 shoal : ramp(['#1f8f87','#2ba396','#44b7a6','#69cbb8']),
 strand: ramp(['#79cdbb','#c3d0b6','#d6ccab','#e4d9b4']),
 salt  : ramp(['#d6d0ba','#e2dcc6','#ece6d2','#f5f1e1']),
 bone  : ramp(['#a3956f','#b3a580','#c2b490','#cec29f','#dacfaf']),
 scrub : ramp(['#6f5228','#875f30','#9e7139','#b48344','#c89c5c']),
 steppe: ramp(['#5f3f1c','#774e24','#8e5f2a','#a67436','#bf9049']),
 rust  : ramp(['#43170e','#571f11','#702a15','#8e3b1b','#a85424','#c17432']),
 deepw : ramp(['#280d07','#3c140b','#52200f','#6b2c15','#85401e']),
 taiga : ramp(['#24241a','#333120','#434029','#555239','#676349']),
 tundra: ramp(['#585c50','#676b5c','#777b6b','#888b7b','#999c8c']),
 rock  : ramp(['#4f4a45','#645e57','#79736a','#8e877c','#a39a8e']),
 peak  : ramp(['#b3aea2','#c7c2b4','#d9d4c4','#eae7d6','#f4f1e8']),
 ice   : ramp(['#b7ccd4','#cadce1','#dbeaec','#ecf5f7','#ffffff']),
 seaice: ramp(['#88aab6','#a0bdc6','#bad0d7','#d4e4e9','#ecf4f6']),
 glass : ramp(['#69798a','#85949f','#9faeb8','#b9c7d2','#dde6ec']),
 /* full bloom. A terraformed world here is NOT an Earth meadow: four different
    chemistries took hold in four parts of the planet, so the finished map reads
    gold, coral, jade and oxide-red at once. No purple (START_HERE rule 6). */
 bl0   : ramp(['#4e3310','#6d4a16','#8e6a1e','#b18f2b','#d4b544','#efd778']),
 bl1   : ramp(['#44121d','#631c27','#873031','#ab4a3e','#c96b53','#e49478']),
 bl2   : ramp(['#0a2f26','#104534','#176347','#20845a','#2ea670','#54c693']),
 bl3   : ramp(['#2a1206','#43200c','#5e3312','#7d4a1a','#9e6826','#c08f3c'])
};
var BIO=['abyss','deep','shelf','shoal','strand','salt','bone','scrub','steppe','rust','deepw','taiga','tundra','rock','peak','ice','seaice','glass','bl0','bl1','bl2','bl3'];
var BID={}; BIO.forEach(function(k,i){BID[k]=i;});
/* Terraforming walks a district up this ladder. It is the same ladder the climate
   model already uses - wetter and more alive - so a reclaimed waste ends up looking
   like land that was always good, not like a painted-on patch. Glass is the special
   case: vitrified ground comes back as bare bone first, never straight to forest. */
var LADDER={salt:'bone',bone:'scrub',scrub:'steppe',steppe:'rust',rust:'deepw',
            deepw:'bloom',strand:'scrub',glass:'bone',tundra:'taiga',taiga:'rust',
            ice:'tundra',seaice:'shoal',rock:'rock',peak:'peak',
            bl0:'bl0',bl1:'bl1',bl2:'bl2',bl3:'bl3'};
var vfield=null;
var terra=null;

/* ---- the twelve. lon/lat is a wish; gen() snaps each to habitable land ---- */
var TRIBES=[
 {n:'Vaneth Accord',  s:'merchant league',    lon:-28, lat:  14, c:'#d8c48a'},
 {n:'The Ninth Kiln', s:'furnace cities',     lon:  4, lat:  -4, c:'#c8632e'},
 {n:'Suul-Rhan',      s:'desert theocracy',   lon: 28, lat:  20, c:'#e2d7b0'},
 {n:'Drell Marches',  s:'plains riders',      lon:-54, lat:  -6, c:'#b7913f'},
 {n:'Tem Oru',        s:'rust-forest clans',  lon:-38, lat: -30, c:'#8d3a1c'},
 {n:'Hesh Collective',s:'delta communes',     lon: 46, lat: -14, c:'#6fae8e'},
 {n:'Vorr Dominion',  s:'war remnant',        lon: 98, lat:  34, c:'#9aa7b4'},
 {n:'Kor Halvet',     s:'ice salvagers',      lon:138, lat:  50, c:'#cfe0e4'},
 {n:'Sal-Aketh',      s:'archipelago fleets', lon: 76, lat: -24, c:'#56c3bb'},
 {n:'The Pale Choir', s:'glass pilgrims',     lon:-98, lat: -20, c:'#b9c7d2'},
 {n:'The Undermarch', s:'ruin-dwellers',      lon:-158, lat: 18, c:'#8d7f96'},
 {n:'Ashkeepers',     s:'cap wardens',        lon:118, lat: -46, c:'#e0a35e'}
];

/* starting age and growth rate per tribe, same order as TRIBES. This is a toy
   curve for the concept map, NOT the game's economy - it exists to show that the
   twelve develop alongside you rather than sitting at a fixed tech level. */
var SIMC=[
 {a0:3,g:.34},{a0:3,g:.40},{a0:2,g:.28},{a0:2,g:.22},{a0:1,g:.10},{a0:2,g:.26},
 {a0:4,g:.30},{a0:4,g:.24},{a0:3,g:.30},{a0:2,g:.16},{a0:3,g:.20},{a0:1,g:.18}];
var PLAYERG=.62;
var TIERS=['Camp','Town','City','Nation','Empire'];
var AGES=['Stone','Settlement','Forge','Engine','Grid','Atomic','Orbital'];
function tierOf(p){return p<1.2?0:p<4?1:p<14?2:p<48?3:4;}
function ageOf(p){return Math.max(0,Math.min(6,Math.round(Math.log(Math.max(p,.08))/Math.log(1.9))));}
var HIST=[], DAY=0, POW=[], LORD=[], jit14=null;

var elev=new Float32Array(N), temp=new Float32Array(N), wet=new Float32Array(N),
    biome=new Uint8Array(N), region=new Int8Array(N), flow=new Float32Array(N),
    shade=new Float32Array(N), tex=new Float32Array(N), isLand=new Uint8Array(N),
    caps=[], towns=[], landing=null, SEED=0, LANDPCT=0, GENMS=0;
function lonTo(l){return (l+180)/360*W;}
function latTo(l){return (90-l)/180*H;}
function dxw(a,b){var d=Math.abs(a-b);return d>W/2?W-d:d;}

/* ============================ generation ============================ */
function gen(seed){
 SEED=seed;
 var nW=noise(seed*7+1), nD=noise(seed*13+5), nM=noise(seed*17+9),
     nT=noise(seed*23+3), nR=noise(seed*31+11), nG=noise(seed*41+19), r=mul(seed*101+7);
 var x,y,i;

 /* ---- 1. continental mass ----------------------------------------------
    Hand-placed blobs set the composition; a domain warp makes the coast
    organic; two octave bands add islands and inlets. Six features across the
    world for the big noise, twenty-two for the coastal fray. */
 var blobs=[];
 function blob(lon,lat,rx,ry,w){blobs.push([lonTo(lon),latTo(lat),rx/360*W,ry/180*H,w]);}
 /* the equatorial supercontinent: one mass, not an island chain */
 blob(-56, 12, 34, 26, 1.10); blob(-28, -2, 32, 24, 1.06); blob(  4, 10, 29, 21, 1.02);
 blob( 30,-12, 27, 23, .96);  blob(-44,-26, 24, 19, .92); blob(-12, 26, 21, 15, .82);
 blob( 14,-26, 20, 16, .80);  blob(-70,-10, 20, 17, .84);
 blob(-20,  4,  8, 24,-.72);                                   /* the Rift Sea, inside it */
 /* the northern mass and the isthmus that joins it */
 blob(118, 42, 38, 23, 1.08); blob( 84, 54, 28, 17, .96); blob(158, 34, 23, 16, .88);
 blob( 62, 28, 15, 12, .78);
 /* the western mass, across the dateline */
 blob(-150, 20, 30, 21, 1.02); blob(-174, -2, 23, 17, .90); blob(172, 8, 21, 15, .84);
 /* the southern island continent */
 blob(104,-42, 25, 16, .96);  blob(136,-50, 18, 12, .80);
 /* polar land, north ring and a southern continent, so the caps have a shape */
 blob(-120, 78, 46, 13, .92); blob(  6, 81, 50, 12, .88); blob(124, 76, 42, 13, .88);
 blob(-62,-78, 60, 15, 1.00); blob( 62,-80, 60, 14, 1.00); blob(178,-75, 50, 13, .92);
 /* the sickle archipelago */
 for(i=0;i<9;i++){var tt=i/8; blob(40+56*tt, -30+22*Math.sin(tt*2.3), 6.5-2*tt, 5-1.4*tt, .70-.05*i);}
 var RSx=lonTo(-96), RSy=latTo(-18), RSr=23/360*W;

 var mass=new Float32Array(N);
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   var wx=x+(fbmW(nW,CU(x,4),CV(y,4),4,4)-.5)*170*SC,
       wy=y+(fbmW(nD,CU(x,4)+1.7,CV(y,4)+1.7,4,4)-.5)*120*SC;
   var m=0;
   for(var k=0;k<blobs.length;k++){
     var bb=blobs[k], ddx=dxw(wx,bb[0])/bb[2], ddy=(wy-bb[1])/bb[3];
     m+=bb[4]*Math.exp(-(ddx*ddx+ddy*ddy)*1.15);
   }
   var rd=Math.sqrt(Math.pow(dxw(wx,RSx),2)+Math.pow((wy-RSy)*1.9,2))/RSr
          *(1+.40*(fbmW(nD,CU(x,9)+4,CV(y,9)+4,3,9)-.5)*2);
   var ra=Math.atan2((wy-RSy),(wx-RSx));               /* the Ring Sea rim, broken */
   m+= (1.05+.55*Math.sin(ra*2.0+1.1)+.30*Math.sin(ra*5.0))
       *Math.exp(-Math.pow((rd-1.06)/.17,2));
   m-= 1.30*Math.exp(-Math.pow(rd/.80,2));             /* the basin itself */
   m+= .36*fbmW(nW,CU(x,6),CV(y,6),5,6)-.18;
   m+= .13*fbmW(nD,CU(x,22),CV(y,22),4,22)-.065;
   m-= sm(.70,1.0,Math.abs(y-H/2)/(H/2))*.10;
   mass[i]=m;
 }

 /* ---- 2. elevation. ranges ride a ridged field clustered by an orogeny mask ---- */
 var land=0;
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   var m=mass[i];
   if(m<=.50){ elev[i]=-cl((.50-m)/.90,0,1); isLand[i]=0; continue; }
   isLand[i]=1; land++;
   var base=cl((m-.50)/.50,0,1);
   var oro=sm(.44,.74,fbmW(nR,CU(x,7)+1,CV(y,7)+1,3,7));
   var rg=ridgeW(nR,CU(x,30),CV(y,30),5,30);
   elev[i]=cl(base*.46 + oro*rg*.70*sm(.02,.26,base) + (fbmW(nD,CU(x,46),CV(y,46),3,46)-.5)*.10, 0,1);
 }
 LANDPCT=land/N;

 /* ---- 3. climate ---- */
 for(y=0;y<H;y++){
   var lat=90-180*y/H, al=Math.abs(lat);
   var tb=1-Math.pow(al/90,1.45)*1.45;
   var band=.66-.34*Math.cos(al/90*Math.PI*2.0);
   for(x=0;x<W;x++){
     i=y*W+x;
     temp[i]= tb - Math.max(0,elev[i])*.85 + (fbmW(nT,CU(x,6),CV(y,6),4,6)-.5)*.20;
     var w=band + (fbmW(nM,CU(x,7)+3,CV(y,7)+3,5,7)-.5)*.80;
     if(!isLand[i]) w+=.25;
     wet[i]=cl(w,0,1);
     /* clumped grain, quantised so it reads as texture and not as static */
     tex[i]=Math.floor(fbmW(nG,CU(x,150),CV(y,150),3,150)*6)/6;
   }
 }
 var prox=new Float32Array(N);
 for(i=0;i<N;i++) prox[i]=isLand[i]?0:1;
 for(var pass=0;pass<3;pass++)
   for(y=1;y<H-1;y++)for(x=0;x<W;x++){
     i=y*W+x; var xm=(x-1+W)%W, xp=(x+1)%W;
     prox[i]=Math.max(prox[i],(prox[y*W+xm]+prox[y*W+xp]+prox[i-W]+prox[i+W])*.235);
   }
 for(i=0;i<N;i++) if(isLand[i]) wet[i]=cl(wet[i]*.84+prox[i]*.32,0,1);

 /* ---- 4. rivers: rain on every land pixel, hand it to the lowest neighbour ---- */
 flow.fill(0);
 var order=[];
 for(i=0;i<N;i++) if(isLand[i]){ flow[i]=.35+wet[i]; order.push(i); }
 order.sort(function(a,b){return elev[b]-elev[a];});
 var lakes=[];
 for(var oi=0;oi<order.length;oi++){
   i=order[oi]; y=(i/W)|0; x=i-y*W;
   var best=-1,bv=elev[i];
   for(var dy=-1;dy<=1;dy++){
     var yy=y+dy; if(yy<0||yy>=H) continue;
     for(var dx=-1;dx<=1;dx++){
       if(!dx&&!dy) continue;
       var j=yy*W+((x+dx+W)%W), ev=isLand[j]?elev[j]:-99;
       if(ev<bv){bv=ev;best=j;}
     }
   }
   if(best<0){ if(flow[i]>30) lakes.push(i); continue; }
   if(isLand[best]) flow[best]+=flow[i];
 }

 /* ---- 5. biome. thresholds on smooth fields, with a low-frequency jitter so
      the boundaries fray without turning into confetti. ---- */
 var GS=[[-100,-16,30],[12,22,20],[130,40,16],[-56,-34,13]].map(function(g){
   return [lonTo(g[0]),latTo(g[1]),g[2]*SC];});
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   var jit=(fbmW(nG,CU(x,26)+9,CV(y,26)+9,3,26)-.5)*.14;
   var t=temp[i]+jit, w=wet[i]+jit, e=elev[i], b;
   if(!isLand[i]){
     var d=-elev[i];
     b = d>.52?'abyss': d>.26?'deep': d>.085?'shelf':'shoal';
     if(t<-.12) b='seaice';
   } else {
     var gl=0;
     for(var g=0;g<GS.length;g++){
       var gd=Math.sqrt(Math.pow(dxw(x,GS[g][0]),2)+Math.pow((y-GS[g][1])*1.7,2))/GS[g][2];
       gl=Math.max(gl,1-gd+jit*4);
     }
     if(gl>.30&&e<.52) b='glass';
     else if(t<-.32) b='ice';
     else if(e>.78) b='peak';
     else if(e>.60) b='rock';
     else if(t<-.08) b= w>.54?'taiga':'tundra';
     else if(w<.26) b= t>.44?'salt':'bone';
     else if(w<.42) b= t>.32?'bone':'steppe';
     else if(w<.60) b= t>.56?'scrub':'steppe';
     else if(w<.80) b= t>.32?'rust':'taiga';
     else b= t>.36?'deepw':'taiga';
     if(e<.04&&prox[i]>.80&&t>-.1&&b!=='glass') b='strand';
   }
   biome[i]=BID[b];
 }
 /* caps: one smooth edge per hemisphere, four features across the world, and
    deliberately not the same size north and south */
 for(y=0;y<H;y++){
   var lat2=90-180*y/H;
   for(x=0;x<W;x++){
     i=y*W+x;
     var eN=71+11*(fbmW(nG,CU(x,7),.5,3,7)-.5)*2,
         eS=-(64+13*(fbmW(nG,CU(x,7),9.5,3,7)-.5)*2);
     var over = lat2>0 ? lat2-eN : eS-lat2;
     if(over>0) biome[i]= isLand[i]?BID.ice:BID.seaice;
     else if(over>-9 && tex[i]>.52+Math.abs(over)/18) biome[i]= isLand[i]?BID.ice:BID.seaice;
   }
 }
 for(var li=0;li<lakes.length;li++) biome[lakes[li]]=BID.shoal;

 /* ---- 6. relief shading, light from the north-west ---- */
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   var xm=(x-1+W)%W, xp=(x+1)%W, ym=Math.max(0,y-1), yp=Math.min(H-1,y+1);
   shade[i]=cl(.5+((elev[y*W+xp]-elev[y*W+xm])*-1+(elev[yp*W+x]-elev[ym*W+x])*-1)*5.0,0,1);
 }

 /* ---- 7. capitals, territories, settlements, landing site ---- */
 caps=[];
 TRIBES.forEach(function(T,ti){
   var bx=Math.round(lonTo(T.lon)), by=Math.round(latTo(T.lat)), found=null;
   function ok(px,py){ if(py<6||py>H-7) return false; var j=py*W+px;
     return isLand[j]&&biome[j]!==BID.ice&&biome[j]!==BID.peak&&elev[j]<.60; }
   if(ok(bx,by)) found=[bx,by];
   for(var rr=4;rr<170&&!found;rr+=4)
     for(var a=0;a<36&&!found;a++){
       var ang=a/36*Math.PI*2, px2=(((Math.round(bx+Math.cos(ang)*rr))%W)+W)%W,
           py2=Math.round(by+Math.sin(ang)*rr*.72);
       if(ok(px2,py2)) found=[px2,py2];
     }
   if(found) caps.push({t:ti,x:found[0],y:found[1],col:hex(T.c)});
 });
 /* a border is not a circle: a coarse field pushes the frontier about */
 jit14=new Float32Array(N); vfield=new Uint8Array(N);
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   jit14[i]=fbmW(nG,CU(x,14)+6,CV(y,14)+6,3,14);
   /* which chemistry takes hold where - nine broad provinces across the world,
      nudged by climate so the jade one favours wet ground and gold the dry */
   var vf=fbmW(nM,CU(x,9)+21,CV(y,9)+21,3,9)*3.1+(wet[i]-.5)*1.1+(temp[i]-.4)*.7;
   vfield[i]=Math.max(0,Math.min(3,Math.floor(vf)));
 }
 /* candidate settlement sites, scored. They are founded over the week by whoever
    reaches them, which is what a settler expedition looks like from orbit. */
 towns=[];
 var tries=0;
 while(towns.length<260&&tries<90000){
   tries++;
   var tx=(r()*W)|0, ty=(10+r()*(H-20))|0, j2=ty*W+tx;
   if(!isLand[j2]||biome[j2]===BID.ice||biome[j2]===BID.peak||elev[j2]>.64) continue;
   var q2=wet[j2]*.45+cl(temp[j2],0,1)*.45+cl(flow[j2]/120,0,.4);
   if(r()>q2) continue;
   towns.push({x:tx,y:ty,q:q2,o:-1,on:false});
 }
 var bestS=-1; landing=null;
 for(var s=0;s<8000;s++){
   var lx=(r()*W)|0, ly=(50+r()*(H-100))|0, j3=ly*W+lx;
   if(!isLand[j3]||elev[j3]>.40||temp[j3]<.30) continue;
   var bb3=BIO[biome[j3]];
   if(bb3==='ice'||bb3==='tundra'||bb3==='taiga'||bb3==='peak'||bb3==='glass') continue;
   var near=1e9;
   for(var c2=0;c2<caps.length;c2++) near=Math.min(near,Math.pow(dxw(lx,caps[c2].x),2)+Math.pow((ly-caps[c2].y)*1.3,2));
   /* habitable first, quiet second: a crate of food does not care about politics */
   var sc=Math.min(Math.sqrt(near),190)+prox[j3]*70+cl(temp[j3],0,1)*90+wet[j3]*60;
   if(sc>bestS){bestS=sc;landing=[lx,ly];}
 }
 if(landing) caps.push({t:-1,x:landing[0],y:landing[1],col:hex('#ffd79a')});
}


function px(i,c){D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];}
function mixi(i,c,k){if(k<=0)return;if(k>1)k=1;var o=i*4;
 D[o]+=(c[0]-D[o])*k;D[o+1]+=(c[1]-D[o+1])*k;D[o+2]+=(c[2]-D[o+2])*k;}
function pick(r,t,x,y){t=cl(t,0,1);var f=t*(r.length-1),i=Math.floor(f);
 if(f-i>dith(x,y))i=Math.min(i+1,r.length-1);return r[i];}

function paint(out){
 D=out; var x,y,i;
 var relief=true, rivers=true, ice=true, terraOn=false;
 for(y=0;y<H;y++)for(x=0;x<W;x++){
   i=y*W+x;
   var bn=BIO[biome[i]];
   if(!ice&&(bn==='ice'||bn==='seaice')) bn=isLand[i]?'tundra':'shelf';
   if(terraOn&&terra&&terra[i]>0&&isLand[i]){
     /* dithered threshold, so the reclaimed edge frays instead of ringing */
     var tq=terra[i]*4.35+(tex[i]-.5)*.62, steps=Math.floor(tq);
     if(tq-steps>dith(x,y)) steps++;
     for(var sIdx=0;sIdx<steps;sIdx++){
       bn=LADDER[bn]||bn;
       if(bn==='bloom') bn='bl'+vfield[i];
     }
   }
   var tv;
   if(!isLand[i]){
     var d=-elev[i], lo=bn==='abyss'?.52:bn==='deep'?.26:bn==='shelf'?.085:0;
     tv=1-cl((d-lo)/.24,0,1);
     tv=.12+tv*.80+(tex[i]-.5)*.14;
   } else {
     tv=.40+(tex[i]-.5)*.30+(elev[i]-.34)*.40;
     if(bn==='ice') tv=.46+(tex[i]-.5)*.46+elev[i]*.55;
     if(relief) tv+=(shade[i]-.5)*(bn==='ice'?1.05:.80);
   }
   px(i,pick(PAL[bn],tv,x,y));
   if(terraOn&&terra&&terra[i]>.80&&isLand[i]&&bn.charAt(0)==='b'&&bn.charAt(1)==='l'){
     var fk=tex[i];                                    /* flowering, drawn as flecks */
     if(fk>.90) mixi(i,PAL['bl'+((vfield[i]+2)&3)][5],.70);
     else if(fk<.08) mixi(i,[246,238,214],.45);
   }
   if(bn==='glass'){                                   /* vitrified ground: one hard sheen */
     if(tex[i]>.82) mixi(i,[244,250,252],.75);
     else if(tex[i]<.20) mixi(i,[32,44,54],.40);
   }
   var pl=Math.abs(y-H/2)/(H/2);                /* aerial haze toward the poles */
   if(pl>.86) mixi(i,[210,226,232],(pl-.86)/.14*.16);
 }
 if(rivers){
   var RV=ramp(['#14646b','#1f8080','#2f9e94','#4fbca8']);
   for(i=0;i<N;i++){
     if(!isLand[i]||flow[i]<40||biome[i]===BID.ice) continue;
     y=(i/W)|0; x=i-y*W;
     var f=Math.log(flow[i]/40+1)/2.6;
     mixi(i,pick(RV,cl(.22+f,0,1),x,y),cl(.50+f*.9,0,.96));
     if(f>.60) mixi(y*W+((x+1)%W),RV[2],cl(f-.55,0,.8));
     if(f>1.00) mixi(Math.min(H-1,y+1)*W+x,RV[1],cl(f-.95,0,.7));
   }
 }
 if(D) return D;
}
gen(seed);
return {
  W: W, H: H, isLand: isLand, biome: biome, elev: elev, flow: flow, BIO: BIO, landPct: LANDPCT,
  sites: towns.map(function (t) { return { u: t.x / W, v: t.y / H, q: Math.round(t.q * 100) / 100, biome: BIO[biome[t.y * W + t.x]] }; }),
  landing: landing ? { u: landing[0] / W, v: landing[1] / H } : null,
  caps: caps.filter(function (c) { return c.t >= 0; }).map(function (c) { return { t: c.t, u: c.x / W, v: c.y / H, name: TRIBES[c.t].n, col: TRIBES[c.t].c }; }),
  paint: paint,
};
}
var api = { generate: generate, reach: function (p) { return 11 * Math.pow(Math.max(p, 0.05), 0.52) / 1024; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AeroWorld = api;
})(typeof window !== 'undefined' ? window : this);
