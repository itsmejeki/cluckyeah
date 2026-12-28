# Builds css/phone.css from the board's phone mockup numbers (412 x 887 mock px, below the status bar).
f = 800/412
def m(v): return f"{v*f:.1f}px"
def md(v, k):  # mock value plus k * (screen height - 887 mock)
    return f"calc({v*f:.1f}px + var(--d) * {k*f:.3f}px)"
P = "html body.tall.portrait.portrait.portrait.portrait"
O = P + ":not([data-screen=home]):not([data-screen=game]):not(.srrun)"
css = []
a = css.append
a("/* Phone portrait, built 1:1 from the design board's S24 phone mockups (412 wide). Scales to the phone's width. */")
# ---- top bar
a(f"{P} .topbar{{left:0;top:0;width:800px;height:{m(72)};transform:none;padding:0}}")
a(f"{P} .brand{{position:absolute;left:{m(16)};top:{m(13)};gap:{m(8)};font-size:{m(26)};letter-spacing:-.5px}}")
a(f"{P} .brand img{{width:{m(44)};height:{m(44)}}}")
a(f"{P} .top-right{{position:absolute;right:{m(16)};top:{m(9)};gap:0}}")
a(f"{P} .top-right>.iconbtn{{display:none}}")
a(f"{P} .top-right>#menuBtn{{display:flex;width:{m(52)};height:{m(52)};border-radius:{m(14)}}}")
a(f"{P} #menuBtn svg{{width:{m(26)};height:{m(26)}}}")
a("#menuBtn,#topMenu{display:none}")
a(f"{P} #topMenu:not([hidden]){{display:flex;flex-direction:column;position:absolute;right:{m(16)};top:{m(68)};width:{m(220)};padding:{m(8)};gap:{m(4)};z-index:20}}")
a(f"{P} #topMenu button{{position:relative;text-align:left;font-family:var(--fd);font-weight:600;font-size:{m(18)};padding:{m(12)} {m(14)};border-radius:{m(10)};color:var(--ink);background:none}}")
a(f"{P} #topMenu button:active{{background:var(--note)}}")
# ---- Home
H = P + "[data-screen=home]"
a(f"{P} #home .week,{P} #home .row.center,{P} #home .grow,{P} #home .summary{{display:none}}")
a(f"{P} #home .date-tape{{left:{m(39)};top:{m(91)};font-size:{m(17)};padding:{m(7)} {m(16)};height:auto}}")
a(f"{P} #home .clock{{left:{m(52)};top:{m(118)};font-size:{m(124)};letter-spacing:{m(-3)};align-items:flex-end;background:none;padding:0;line-height:.92}}")
a(f"{P} #home .clock.long{{font-size:{m(110)};top:{m(130)};left:{m(34)}}}")
a(f"{P} #home .clock.long .sec,{P} #home .clock.long .c.sec{{font-size:.38em}}")
a(f"{P} #home .clock .sec{{font-size:.46em}}")
a(f"{P} #home .clock .c.sec{{font-size:.46em}}")
a(f"{P} #home .clock .ampm{{position:absolute;right:{m(6)};top:{m(18)};margin:0;font-size:{m(26)};padding:{m(1)} {m(10)}}}")
a(f"{P} #home .wx-line{{left:{m(57)};top:{m(232)};font-size:{m(20)};padding:{m(1)} {m(10)}}}")
# Home note, bubble and chick share the room left between the weather line and the buttons (works for any phone height)
# Home note, bubble and chick share the room between the weather line and the buttons (any phone height)
a(f"{H} #sticky{{left:{m(58)};top:{md(297,.25)};width:{m(306)};height:{md(373,.5)};transform:rotate(-1.5deg)}}")
a(f"{H} #sticky::before{{width:{m(121)};height:{m(34)};top:{m(-13)};margin-left:{m(-60)}}}")
a(f"{H} .bubble{{box-sizing:border-box;left:{m(80)};top:{md(319,.25)};width:{m(262)};min-height:{m(80)};font-size:{m(20)};line-height:1.25;padding:{m(12)} {m(18)}}}")
# chick box (fits the rooster too) scales with the note, kept centered on it
a(f"{H} #chickBtn{{left:calc({211*f:.1f}px - (205 + var(--d) * .5) * {f/2:.4f}px);top:{md(448,.25)};transform-origin:0 0;transform:scale(calc((205 + var(--d) * .5) * {f/330:.5f}))}}")
# Speech bubble drawn like the board: thick outline, round corners, offset shadow, solid triangle tail
a(f"{P} .bubble>.pp{{border-width:{m(3)};border-radius:{m(26)};box-shadow:{m(3)} {m(4)} 0 rgba(30,34,48,.18)}}")
a(f"{P} .bubble .tail{{display:none}}")
a(f"{P} .bubble::before,{P} .bubble::after{{content:'';position:absolute;z-index:1;clip-path:polygon(0 0,100% 0,50% 100%)}}")
a(f"{P} .bubble::before{{left:calc(50% - {m(13)});top:100%;width:{m(26)};height:{m(19)};background:var(--ink)}}")
a(f"{P} .bubble::after{{left:calc(50% - {m(12)});top:calc(100% - {m(4)});width:{m(24)};height:{m(17.5)};background:var(--bub)}}")
a(f"{O} .bubble::before,{O} .bubble::after{{clip-path:polygon(100% 0,100% 100%,0 50%)}}")
a(f"{O} .bubble::before{{left:{m(-15)};top:calc(50% - {m(13)});width:{m(19)};height:{m(26)}}}")
a(f"{O} .bubble::after{{left:{m(-10)};top:calc(50% - {m(12)});width:{m(17.5)};height:{m(24)}}}")
a(f"{P} #bubbleText{{position:relative;z-index:2;font-weight:600}}")
a(f"{P} #home .modes{{left:{m(40)};top:auto;bottom:{m(-5)};width:{m(336)};height:{m(148)};display:grid;grid-template-columns:1fr 1fr;gap:{m(12)};flex-wrap:wrap}}")
a(f"{P} #home .modes{{position:absolute;top:calc(var(--sh) - {m(171)})}}")
a(f"{P} #home .mode{{height:{m(64)};font-size:{m(24)};border-radius:{m(22)};border-width:3px}}")
a(f"{P} #home .mode svg{{width:{m(26)};height:{m(26)}}}")
a(f"{P} #home .mode.primary{{grid-column:1 / 3;height:{m(72)};font-size:{m(28)}}}")
a(f"{P} #home .mode.primary svg{{width:{m(30)};height:{m(30)}}}")
# ---- Other screens: small chick on a note top-left, bubble to his right
a(f"{O} #sticky{{left:{m(30)};top:{m(85)};width:{m(140)};height:{m(131)};transform:rotate(-2deg)}}")
a(f"{O} #sticky::before{{width:{m(71)};height:{m(26)};top:{m(-10)};margin-left:{m(-35)}}}")
a(f"{O} #chickBtn{{left:{m(40)};top:{m(91)};transform-origin:0 0;transform:scale({120*f/330:.4f})}}")
a(f"{P}[data-screen=study]:not(.srrun) #desk{{left:{m(40)};top:{m(139)};transform-origin:0 0;transform:scale({120*f/330:.4f})}}")
a(f"{O} .bubble{{box-sizing:border-box;left:{m(176)};top:{m(108)};width:{m(214)};min-height:{m(47)};font-size:{m(17)};padding:{m(10)} {m(14)};border-radius:{m(18)}}}")
# Cards: the app's card at zoom so its chips, labels and buttons come out the mockup's size
Z = 1.45
def card(sel, x, y, w):
    a(f"{P} {sel}{{zoom:{Z};left:{x*f/Z:.1f}px;top:{y*f/Z:.1f}px;width:{w*f/Z:.1f}px;right:auto;bottom:auto;transform:none;max-height:none;height:auto}}")
card("#studySetup", 36, 227, 340); card("#studyRun", 36, 237, 340); card("#studyDone", 36, 237, 340)
card("#breatheSetup", 36, 227, 340); card("#breatheRun", 36, 237, 340)
card("#stretchSetup", 36, 236, 340); card("#stretchDone", 36, 237, 340)
a(f"{P} .main-card .big{{min-height:{52*f/Z:.1f}px;font-size:{18*f/Z:.1f}px}}")
a(f"{P} .main-card h1{{font-size:{32*f/Z:.1f}px}}")
a(f"{P} #stCount{{font-size:{96*f/Z:.1f}px}}")
# Stretch setup reaches down to the bottom, the routine list takes the room
a(f"{P} #stretchSetup{{display:flex;flex-direction:column;bottom:{24*f/Z:.1f}px;height:auto}}")
a(f"{P} #stretchSetup #routineBox{{flex:1 1 auto;overflow:auto;min-height:0;max-height:none}}")
a(f"{P}[data-screen=stretch] #sioPromo{{display:none}}")
# Breathe setup reaches down near the bottom too; buttons and note sit at its foot
for _c in ["#breatheSetup","#breatheRun","#studySetup","#studyRun","#studyDone","#stretchDone"]:
    a(f"{P} {_c}{{display:flex;flex-direction:column;bottom:{24*f/Z:.1f}px;height:auto}}")
    a(f"{P} {_c} .row.btns{{margin-top:auto}}")
a(f"{P} [hidden].main-card{{display:none!important}}")
a(f"{P}[data-screen=breathe] #sioPromo,{P}[data-screen=study] #sioPromo{{display:none!important}}")
# Siopao promo at the bottom (hidden on short screens, where the card needs the room)
a(f"{P}[data-screen=study] #sioPromo,{P}[data-screen=breathe] #sioPromo{{display:flex;left:{m(54)};right:auto;top:auto;bottom:{m(16)};width:{m(328)};gap:0;align-items:flex-end}}")
a(f"{P} #sioPromo .sio-bub{{width:{m(212)};font-size:{m(15)};padding:{m(12)} {m(14)};border-radius:{m(16)}}}")
a(f"{P} #sioPromo img{{width:{m(130)};height:auto;margin-left:{m(-14)}}}")
a(f"{P}.mshort #sioPromo{{display:none!important}}")
# ---- Stretch running: figure card on top, info card below
R = P + ".srrun"
a(f"{R} #srFigBox{{left:{m(36)};top:{m(108)};width:{m(340)};height:{md(306,.55)}}}")
a(f"{R} #stretchRun>.pp{{left:{m(36)};top:{md(440,.55)};width:{m(340)};min-height:0;height:{md(396,.45)}}}")
a(f"{R} #stretchRun .head-row{{left:{m(54)};top:{md(456,.55)};zoom:1}}")
a(f"{R} #srTitle{{font-size:{m(13)}}}")
a(f"{R} #srName{{left:{m(54)};top:{md(489,.55)};font-size:{m(32)};max-width:{m(300)}}}")
a(f"{R} .run-right .tip{{left:{m(54)};top:{md(529,.55)};width:{m(304)};font-size:{m(15)}}}")
a(f"{R} #srCount{{left:{m(50)};top:{md(556,.6)};font-size:{m(92)}}}")
a(f"{R} #srDots{{left:{m(54)};top:{md(656,.7)}}}")
a(f"{R} #srDots i{{width:{m(42)}}}")
a(f"{R} #stretchRun .btns{{left:{m(54)};top:{md(678,.75)};width:{m(304)}}}")
a(f"{R} #stretchRun .btns .big{{min-height:{m(54)};font-size:{m(20)}}}")
a(f"{R} #stretchRun .next{{left:{m(61)};right:auto;top:{md(746,.8)};width:{m(290)};transform:none;display:flex;align-items:center;gap:{m(20)};font-size:{m(17)}}}")
a(f"{R} #srNextFig{{width:{m(83)};height:{m(62)}}}")
a(f"{P} .main-card .row{{flex-wrap:wrap}}")
a(f"{P} .main-card .chip{{white-space:nowrap}}")
a(f"{P} #breatheRun .head-row,{P} #studyRun .head-row{{flex-wrap:wrap}}")
a(f"{P} #brName{{white-space:nowrap}}")
a(f"{R} #srName{{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}")
a(f"{R} #srName.long{{font-size:{m(22)};top:{md(494,.55)}}}")
a(f"{R} #stretchRun .next{{background:none;border:0;padding:0;flex-direction:row;text-align:left;min-height:0;height:auto}}")
a(f"{R} #stretchRun .next{{top:auto;bottom:calc(var(--sh) - ({md(836,1)}) + {m(14)})}}")
# Our chick: chick on the note at the top, the card below like the mockup
card("#ocCard", 36, 227, 340)
a(f"{P} #ocCard{{bottom:{24*f/Z:.1f}px;max-height:none;overflow:visible;display:flex;flex-direction:column;gap:{6}px}}")
a(f"{P} #ocCard .oc-scroll{{display:flex;flex-direction:column;gap:{6}px;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}}")
a(f"{P} #ocCard>.row.btns{{flex:0 0 auto;margin-top:{4}px}}")
a(f"{P} #ocCard>.badges{{flex:0 0 auto;margin-top:{4}px}}")
a(f"{P} #ocCard>.oc-head,{P} #ocCard>.stats{{flex:0 0 auto}}")
a(f"{P} #ocCard .stats>div{{justify-content:center;text-align:center;gap:{3*f/Z:.1f}px;padding:{8*f/Z:.1f}px {4*f/Z:.1f}px}}")
a(f"{P} #ocCard .stats span{{font-size:{12.5*f/Z:.1f}px;line-height:1.15;white-space:nowrap}}")
# Our chick: the next-outfit note moves up beside the sticky note, under the bubble
OC = f"{P}[data-screen=ourchick]"
a(f"{P} #ocCard #ocOutfit{{position:absolute;z-index:2;left:{(188-36)*f/Z:.1f}px;top:{(153+5-227)*f/Z:.1f}px;width:{190*f/Z:.1f}px;box-sizing:border-box;padding:{6*f/Z:.1f}px {9*f/Z:.1f}px;gap:{8*f/Z:.1f}px;border:{2*f/Z:.1f}px solid var(--ink);border-radius:{12*f/Z:.1f}px;box-shadow:{2*f/Z:.1f}px {3*f/Z:.1f}px 0 var(--ink)}}")
a(f"{P} #ocCard #ocOutfit .no-icon{{width:{36*f/Z:.1f}px;height:{36*f/Z:.1f}px;border-width:{2*f/Z:.1f}px;border-radius:{9*f/Z:.1f}px}}")
a(f"{P} #ocCard #ocOutfit .no-icon svg{{width:{28*f/Z:.1f}px;height:{28*f/Z:.1f}px}}")
a(f"{P} #ocCard #ocOutfit .no-text{{gap:0;min-width:0}}")
a(f"{P} #ocCard #ocOutfit .no-text b{{font-size:{14*f/Z:.1f}px;line-height:1.15}}")
a(f"{P} #ocCard #ocOutfit .no-text span{{font-size:{11.5*f/Z:.1f}px}}")
a(f"{P} #ocCard #ocOutfit .no-dots{{margin:{3*f/Z:.1f}px 0 0}}")
a(f"{P} #ocCard #ocOutfit .no-dots i{{height:{6*f/Z:.1f}px}}")
a(f"{P} #ocCard #ocOutfit .no-text small{{display:none}}")
# Banner style: a green ribbon with notched ends
a(f"{P} #ocCard #ocOutfit{{background:#9ED9B0;border:0;border-radius:0;box-shadow:none;padding-left:{15*f/Z:.1f}px;padding-right:{14*f/Z:.1f}px;gap:{6*f/Z:.1f}px;clip-path:polygon(0 0,100% 0,calc(100% - {9*f/Z:.1f}px) 50%,100% 100%,0 100%,{9*f/Z:.1f}px 50%);filter:none}}")
a(f"{P} #ocCard #ocOutfit .no-dots i{{background:rgba(30,34,48,.18)}}")
a(f"{P} #ocCard #ocOutfit .no-dots i.on{{background:var(--ink)}}")
a(f"{P} #ocCard #ocOutfit .no-icon{{background:#fff}}")
a(f"{P} #ocCard #ocOutfit .no-text b{{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:{13.5*f/Z:.1f}px}}")
a(f"{P} #ocCard .oc-stage{{display:none}}")
# Settings sheet: wide and readable like the mockup, scrolls if it needs to
a("body.portrait .sheet{transform:none;zoom:calc(var(--pz) * .72);width:calc(94vw / (var(--pz) * .72));max-height:calc(90vh / (var(--pz) * .72));overflow-y:auto;margin-bottom:calc(3vw / (var(--pz) * .72));background:var(--card)}")
a("body.portrait .sheet>.pp,body.portrait .sheet>.ps{display:none}")
a("body.portrait .sheet>*{flex-shrink:0}")
# Little messages at the bottom fit the phone
a("body.portrait .toast{white-space:normal;max-width:90vw;text-align:center;font-size:calc(15px * var(--pz));padding:calc(8px * var(--pz)) calc(16px * var(--pz));bottom:calc(16px * var(--pz))}")
a(f"{P} #breatheRun .wind{{display:none}}")
a(f"{P} #breatheRun .pacer{{display:flex}}")
a(f"{P} #stCount{{line-height:1}}")
a(f"{P} .sub-note{{font-size:{15*f/Z:.1f}px}}")
a(f"{P} .main-card .lbl{{font-size:{16*f/Z:.1f}px}}")
a(f"{P} .main-card .chip{{font-size:{16*f/Z:.1f}px;min-height:{32*f/Z:.1f}px;padding:0 {14*f/Z:.1f}px}}")
a(f"{P} .inner.quote{{font-size:{15*f/Z:.1f}px}}")
a(f"{P} .tag-tape{{font-size:{14*f/Z:.1f}px}}")
a(f"{P} #stTitle{{font-size:{22*f/Z:.1f}px}}")
a(f"{P} .count-row .left-word{{font-size:{20*f/Z:.1f}px}}")
a(f"{P} .inner.tip-y .cnt{{font-size:{18*f/Z:.1f}px}}")
a(f"{P} .inner.tip-y .what{{font-size:{15*f/Z:.1f}px}}")
a(f"{P} .counts-red{{font-size:{16*f/Z:.1f}px}}")
a(f"{P} #brName{{font-size:{26*f/Z:.1f}px}}")
a(f"{P} .pacer{{width:{150*f/Z:.1f}px;height:{150*f/Z:.1f}px}}")
a(f"{P} .pacer-in{{width:{120*f/Z:.1f}px;height:{120*f/Z:.1f}px}}")
a(f"{P} .pacer-in b{{font-size:{22*f/Z:.1f}px}}")
a(f"{P} .pacer-in span{{font-size:{46*f/Z:.1f}px}}")
a(f"{P} .br-left{{font-size:{16*f/Z:.1f}px}}")
a(f"{P} #stretchSetup .chip{{font-size:{14.5*f/Z:.1f}px;min-height:{30*f/Z:.1f}px}}")
a(f"{P} #stretchSetup h1{{font-size:{30*f/Z:.1f}px}}")
a(f"{P} #stretchSetup .head-row .note{{font-size:{13*f/Z:.1f}px}}")
a(f"{P} #stretchSetup .head-row{{align-items:baseline;justify-content:space-between}}")
# Long chick lines get smaller type so the bubble keeps its size
a(f"{H} .bubble.len-m{{font-size:{17*f:.1f}px}}")
a(f"{H} .bubble.len-l{{font-size:{15*f:.1f}px;line-height:1.12}}")
a(f"{O} .bubble.len-m{{font-size:{14*f:.1f}px;line-height:1.15}}")
a(f"{O} .bubble.len-l{{font-size:{12.5*f:.1f}px;line-height:1.12}}")
a(f"{O} #bubbleText{{max-height:none;overflow:visible}}")
# Short phones: Siopao still shows on the running screens, where there's room
# Home extras from the board: short weather, sparkles, "N today!" note
a(f"{P} #home .wx-full{{display:none}}")
a(f"{P} #home .wx-short{{display:inline}}")
a(f"{P} #home .home-deco{{display:block;position:absolute;inset:0;pointer-events:none;z-index:2}}")
a(f"{P} #home .spark{{position:absolute;fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}}")
a(f"{P} #home .spark.s1{{left:{m(350)};top:{m(88)};width:{m(24)};height:{m(24)}}}")
a(f"{P} #home .spark.s2{{left:{m(30)};top:{md(640,.75)};width:{m(20)};height:{m(20)}}}")
a(f"{P} #home .today-n{{position:absolute;left:{m(250)};top:{md(662,.75)};font-family:'Patrick Hand',var(--fd);font-size:{m(19)};color:var(--ink);transform:rotate(-4deg)}}")
# ---- Overlays (About, tour) fit the phone and scroll
a(f"body.portrait .about-card,body.portrait .tour-card{{width:calc(92vw / var(--pz) * 1px * var(--pz));max-height:88vh;overflow-y:auto;-webkit-overflow-scrolling:touch}}")
a(f"body.portrait .about-card{{width:92vw;font-size:calc(15px * var(--pz));padding:calc(18px * var(--pz));gap:calc(10px * var(--pz))}}")
a(f"body.portrait .about-card h1{{font-size:calc(28px * var(--pz))}}")
a(f"body.portrait .about-card h2,body.portrait .about-card h3{{font-size:calc(18px * var(--pz))}}")
a(f"body.portrait .about-card .big{{font-size:calc(16px * var(--pz));min-height:calc(40px * var(--pz));padding:0 calc(18px * var(--pz))}}")
a(f"body.portrait .about-card .chip{{font-size:calc(14px * var(--pz))}}")
a("body.portrait .about-card,body.portrait .tour-card{background:var(--card);border-radius:calc(14px * var(--pz))}")
a("body.portrait .about-card>.pp,body.portrait .about-card>.ps,body.portrait .tour-card>.pp,body.portrait .tour-card>.ps{display:none}")
a("body.portrait .about-card>*,body.portrait .tour-card>*{flex-shrink:0}")
# Breathe run: the circle fills the free room, spaced evenly above and below
a(f"{P} #breatheRun .pacer{{width:var(--ps,{200*f/Z:.1f}px);height:var(--ps,{200*f/Z:.1f}px);margin:auto 0 {6*f/Z:.1f}px;flex:none}}")
a(f"{P} #breatheRun .pacer-in{{width:80%;height:80%}}")
a(f"{P} #breatheRun .pacer-in b{{font-size:calc(var(--ps,{200*f/Z:.1f}px) * .11)}}")
a(f"{P} #breatheRun .pacer-in span{{font-size:calc(var(--ps,{200*f/Z:.1f}px) * .24)}}")
a(f"{P} #breatheRun .br-left{{margin-bottom:auto}}")
a(f"{P} #breatheRun .row.btns{{margin-top:0}}")
# Card titles move up beside the chick as a green ribbon banner (like Our chick)
# Bubble and banner sit as a pair around the chick note's middle (161 mock): bubble grows up from 5 above it, banner starts 5 below
MID=153; GAP=10
a(f"{O}[data-screen=stretch] .bubble,{O}[data-screen=study] .bubble,{O}[data-screen=breathe] .bubble,{O}[data-screen=ourchick] .bubble{{top:{m(MID-GAP/2)};transform:translateY(-100%)}}")
BT=MID+GAP/2
for _c,_t in [("#stretchSetup",236),("#stretchDone",237),("#studySetup",227),("#studyRun",237),("#studyDone",237),("#breatheSetup",227),("#breatheRun",237)]:
    a(f"{P} {_c}>.ttl{{position:absolute;z-index:2;left:{(188-36)*f/Z:.1f}px;top:{(BT-_t)*f/Z:.1f}px;width:{190*f/Z:.1f}px;box-sizing:border-box;margin:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:{1*f/Z:.1f}px;min-height:{50*f/Z:.1f}px;background:#9ED9B0;padding:{6*f/Z:.1f}px {16*f/Z:.1f}px;clip-path:polygon(0 0,100% 0,calc(100% - {9*f/Z:.1f}px) 50%,100% 100%,0 100%,{9*f/Z:.1f}px 50%)}}")
T=f"{P} .main-card>.ttl"
a(f"{T} .head-row{{display:flex;flex-direction:column;align-items:flex-start;gap:{1*f/Z:.1f}px;margin:0;padding:0;flex-wrap:nowrap}}")
a(f"{T} h1,{T} .tag-tape{{font-family:var(--fd);font-weight:700;font-size:{19*f/Z:.1f}px;line-height:1.05;margin:0;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}}")
a(f"{T} .tag-tape{{background:none;padding:0;transform:none;letter-spacing:0;text-transform:none;box-shadow:none;position:static}}")
a(f"{T} .sub-note,{T} .note,{T} h2{{font-family:inherit;font-size:{11.5*f/Z:.1f}px;color:var(--ink);font-weight:700;margin:0;line-height:1.2;white-space:normal}}")
a(f"{T}::before,{T}::after{{display:none}}")
a(f"{P} #stretchSetup>.ttl h1,{P} #stretchDone>.ttl h1{{font-size:{19*f/Z:.1f}px}}")
a(f"{P} #stretchDone>.ttl h1,{P} #studyDone>.ttl h1{{white-space:normal;font-size:{16*f/Z:.1f}px;line-height:1.1}}")
a(f"{T} #brName,{T} #stTag{{font-size:{19*f/Z:.1f}px;white-space:nowrap}}")
a(f"{T} #stTitle,{T} #brRound{{font-size:{11.5*f/Z:.1f}px;font-family:inherit}}")
# Breathe setup: How long? sits just above Start / Back to clock
a(f"{P} #breatheSetup>.lbl{{margin-top:auto}}")
a(f"{P} #breatheSetup>.row.btns{{margin-top:{14*f/Z:.1f}px}}")
# Study timer and study setup: the card drops to the bottom, and the chick, his note, bubble and banner grow in the room it frees,
# with a little Brew's Cool Siopao walking beside the note
def mdz(v, k):  # md() inside the zoomed card
    return f"calc(({v}px + var(--d) * {k}px) * {f/Z:.4f})"
def big_note(card, CT, STH, CW, tagsel=None, scr="study", desk=True, SPW=84):
    SR = f"{P}[data-screen={scr}]:has({card}:not([hidden]))"
    STT, STW = 86, 196          # note top and width; the note's height moves 1:1 with the screen height
    a(f"{P} {card}{{top:{mdz(CT,1)}}}")
    STH = STH + 26               # the note reaches up near the top menu; its bottom stays put
    a(f"{SR} #sticky{{left:{m(20)};top:{m(STT)};width:{m(STW)};height:{md(STH,1)}}}")
    CS = CW/330
    CY = STT + STH - 35 - CW*1.0   # chick top: low on the note, his desk near the note's bottom
    a(f"{SR} #chickBtn{{left:{m(20+(STW-CW)/2)};top:{md(CY,1)};transform:scale({CS*f:.4f})}}")
    if not desk:
        CY = STT + STH - 2 - CW*1.15
        a(f"{SR} #chickBtn{{left:{m(20+(STW-CW)/2)};top:{md(CY,1)};transform:scale({CS*f:.4f})}}")
    if desk: a(f"{SR} #desk{{left:{m(20+(STW-CW)/2)};top:{md(CY+48*CW/120,1)};transform:scale({CS*f:.4f})}}")
    if desk: a(f"{SR} #desk::after{{content:'';position:absolute;z-index:-1;left:4%;width:92%;bottom:-14px;height:26px;border-radius:50%;background:rgba(30,34,48,.16)}}")
    SMID = STT + 75              # bubble and banner sit up by the top of the note
    a(f"{SR} .bubble{{left:{m(226)};width:{m(172)};top:{m(SMID-5)}}}")
    a(f"{P} {card}>.ttl{{left:{(230-36)*f/Z:.1f}px;width:{164*f/Z:.1f}px;top:{mdz(SMID+5-CT,-1)}}}")
    if tagsel: a(f"{P} {card}>.ttl {tagsel}{{font-size:{16*f/Z:.1f}px}}")
    # Siopao walks along the bottom of the note, right of it
    a(f"{SR} #sioPal{{display:block;width:{m(SPW)};top:{md(STT+STH-SPW*292/320,1)};left:calc({m(230)} + var(--sx,.5) * {(398-SPW-230)*f:.1f}px);font-size:{m(20)};transition:left 2.2s ease-in-out}}")
big_note("#studyRun", 543, 400, 180, "#stTag")
big_note("#studySetup", 445, 302, 160)
big_note("#breatheSetup", 397, 263, 130, scr="breathe", desk=False, SPW=64)
big_note("#stretchDone", 571, 437, 180, scr="stretch", desk=False, SPW=72)
a(f"{P} #stretchDone .row.btns{{flex-wrap:wrap}}")
a(f"{P} #stretchDone #sdMark{{flex:1 1 100%}}")
# Peck the seeds (design board "NbPhoneGame"): a dashed field full of seeds, the chick pecking at its bottom, a compact card below
G = f"{P}[data-screen=game]"
a(f"{G} #gameField{{display:block;position:absolute;left:{m(34)};top:{m(84)};width:{m(364)};height:{md(551,1)};border:{m(3)} dashed #C9C2B2;border-radius:{m(18)};background:rgba(255,255,255,.4);box-sizing:border-box}}")
a(f"{G} #sticky,{G} .bubble,{G} #sioPal{{display:none!important}}")
a(f"{G} #chickBtn{{left:{m(160)};top:{md(500,1)};transform-origin:0 0;scale:{110*f/330:.4f};transition:transform .25s ease}}")
a(f"{G} .seed{{width:{m(34)};height:{m(30)};margin:{m(-8)} 0 0 {m(-8)}}}")
a(f"{G} .seed svg{{display:none}}")
a(f"{G} .seed::before{{content:'';width:{m(16)};height:{m(11)};border-radius:50%;background:#8A5A2B;border:{m(2)} solid #5C3A1A;transform:rotate(var(--r,20deg));box-sizing:content-box}}")
a(f"{G} .seed.gold::before{{width:{m(22)};height:{m(15)};background:#F5C542;border-color:#B8860B}}")
card("#gameCard", 46, 589, 340)
a(f"{P} #gameCard{{top:auto;bottom:{24*f/Z:.1f}px;padding:{18*f/Z:.1f}px;gap:{8*f/Z:.1f}px}}")
a(f"{P} #gameCard .g-head{{display:flex;align-items:center;justify-content:space-between;gap:{8*f/Z:.1f}px}}")
a(f"{P} #gameCard h1{{font-size:{26*f/Z:.1f}px;margin:0}}")
a(f"{P} #gameCard .gold-note{{display:inline;font-size:{14*f/Z:.1f}px}}")
a(f"{P} #gameCard #gameHelp{{display:none}}")
a(f"{P} #gameCard .stats{{gap:{8*f/Z:.1f}px}}")
a(f"{P} #gameCard .stats>div{{padding:{8*f/Z:.1f}px {4*f/Z:.1f}px;border-radius:{12*f/Z:.1f}px}}")
a(f"{P} #gameCard .stats b{{font-size:{26*f/Z:.1f}px}}")
a(f"{P} #gameCard .stats span{{font-size:{13*f/Z:.1f}px}}")
a(f"{P} #gameCard .row.btns{{margin-top:{6*f/Z:.1f}px}}")
a(f"{P} #gameCard .big{{min-height:{50*f/Z:.1f}px;font-size:{18*f/Z:.1f}px}}")
a(f"{P} #gameCard #gTime .sec{{font-size:inherit!important}}")
a('/* Changes made from the preview page */')
a('html body.tall.portrait.portrait.portrait.portrait .topbar{background:var(--paper);box-shadow:inset 0 -3px 0 var(--sky)}')
a('html body.tall.portrait.portrait.portrait.portrait #home .clock,html body.tall.portrait.portrait.portrait.portrait #home .clock.long{left:409.7px;right:auto;width:max-content;white-space:nowrap;transform:translateX(-50%)}')
open('/home/claude/cluckyeah/css/phone.css','w').write("\n".join(css)+"\n")
print(len(css))

