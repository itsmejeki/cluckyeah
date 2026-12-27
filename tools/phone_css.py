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
a(f"{P} #home .date-tape{{left:{m(39)};top:{m(113)};font-size:{m(17)};padding:{m(7)} {m(16)};height:auto}}")
a(f"{P} #home .clock{{left:{m(52)};top:{m(140)};font-size:{m(132)};letter-spacing:{m(-3)};align-items:flex-end}}")
a(f"{P} #home .clock.long{{font-size:{m(104)};top:{m(156)}}}")
a(f"{P} #home .clock .sec{{font-size:.46em}}")
a(f"{P} #home .clock .c.sec{{font-size:.46em}}")
a(f"{P} #home .clock .ampm{{position:absolute;right:{m(6)};top:{m(18)};margin:0;font-size:{m(26)};padding:{m(1)} {m(10)}}}")
a(f"{P} #home .wx-line{{left:{m(57)};top:{m(276)};font-size:{m(20)};padding:{m(1)} {m(10)}}}")
a(f"{H} #sticky{{left:{m(62)};top:{m(358)};width:{m(298)};height:{md(307,1)};transform:rotate(-1.5deg)}}")
a(f"{H} #sticky::before{{width:{m(121)};height:{m(34)};top:{m(-13)};margin-left:{m(-60)}}}")
a(f"{H} .bubble{{left:{m(84)};top:{m(377)};width:{m(254)};min-height:{m(80)};font-size:{m(20)};padding:{m(10)} {m(16)};border-radius:{m(18)}}}")
a(f"{H} .bubble .tail{{left:50%;margin-left:{m(-10)};top:auto;bottom:{m(-14)};width:{m(22)};height:{m(16)};transform:none}}")
# chick: 180 mock at full height, smaller when the screen is shorter
a(f"{H} #chickBtn{{left:calc({116*f:.1f}px - var(--d) * {-0.4*f:.3f}px);top:{m(470)};transform-origin:0 0;transform:scale(calc((180 + var(--d) * .85) * {f/330:.5f}))}}")
a(f"{P} #home .modes{{left:{m(40)};top:auto;bottom:{m(-5)};width:{m(336)};height:{m(148)};display:grid;grid-template-columns:1fr 1fr;gap:{m(12)};flex-wrap:wrap}}")
a(f"{P} #home .modes{{position:absolute;top:calc(var(--sh) - {m(171)})}}")
a(f"{P} #home .mode{{height:{m(64)};font-size:{m(24)};border-radius:{m(22)};border-width:3px}}")
a(f"{P} #home .mode svg{{width:{m(26)};height:{m(26)}}}")
a(f"{P} #home .mode.primary{{grid-column:1 / 3;height:{m(72)};font-size:{m(28)}}}")
a(f"{P} #home .mode.primary svg{{width:{m(30)};height:{m(30)}}}")
# ---- Other screens: small chick on a note top-left, bubble to his right
a(f"{O} #sticky{{left:{m(30)};top:{m(96)};width:{m(140)};height:{m(131)};transform:rotate(-2deg)}}")
a(f"{O} #sticky::before{{width:{m(71)};height:{m(26)};top:{m(-10)};margin-left:{m(-35)}}}")
a(f"{O} #chickBtn{{left:{m(40)};top:{m(102)};transform-origin:0 0;transform:scale({120*f/330:.4f})}}")
a(f"{P}[data-screen=study]:not(.srrun) #desk{{left:{m(40)};top:{m(150)};transform-origin:0 0;transform:scale({120*f/330:.4f})}}")
a(f"{O} .bubble{{left:{m(173)};top:{m(108)};width:{m(200)};min-height:{m(47)};font-size:{m(17)};padding:{m(10)} {m(14)};border-radius:{m(18)}}}")
a(f"{O} .bubble .tail{{left:{m(-15)};top:50%;bottom:auto;margin:0;width:{m(22)};height:{m(16)};transform:translateY(-50%) rotate(90deg)}}")
# Cards: the app's card at zoom so its chips, labels and buttons come out the mockup's size
Z = 1.45
def card(sel, x, y, w):
    a(f"{P} {sel}{{zoom:{Z};left:{x*f/Z:.1f}px;top:{y*f/Z:.1f}px;width:{w*f/Z:.1f}px;right:auto;bottom:auto;transform:none;max-height:none;height:auto}}")
card("#studySetup", 36, 238, 340); card("#studyRun", 36, 248, 340); card("#studyDone", 36, 248, 340)
card("#breatheSetup", 36, 238, 340); card("#breatheRun", 36, 248, 340)
card("#stretchSetup", 36, 247, 340); card("#stretchDone", 36, 248, 340)
a(f"{P} .main-card .big{{min-height:{52*f/Z:.1f}px;font-size:{18*f/Z:.1f}px}}")
a(f"{P} .main-card h1{{font-size:{32*f/Z:.1f}px}}")
a(f"{P} #stCount{{font-size:{96*f/Z:.1f}px}}")
# Stretch setup reaches down to the bottom, the routine list takes the room
a(f"{P} #stretchSetup{{display:flex;flex-direction:column;bottom:{24*f/Z:.1f}px;height:auto}}")
a(f"{P} #stretchSetup #routineBox{{flex:1 1 auto;overflow:auto;min-height:0;max-height:none}}")
a(f"{P}[data-screen=stretch] #sioPromo{{display:none}}")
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
card("#ocCard", 36, 238, 340)
a(f"{P} #ocCard{{bottom:{24*f/Z:.1f}px;max-height:none;overflow-y:auto;gap:{6}px}}")
a(f"{P} #ocCard .oc-stage{{display:none}}")
# Settings sheet: wide and readable like the mockup, scrolls if it needs to
a("body.portrait .sheet{transform:none;zoom:calc(var(--pz) * .72);width:calc(94vw / (var(--pz) * .72));max-height:calc(90vh / (var(--pz) * .72));overflow-y:auto;margin-bottom:calc(3vw / (var(--pz) * .72));background:var(--card)}")
a("body.portrait .sheet>.pp,body.portrait .sheet>.ps{display:none}")
a("body.portrait .sheet>*{flex-shrink:0}")
# Little messages at the bottom fit the phone
a("body.portrait .toast{white-space:normal;max-width:90vw;text-align:center;font-size:calc(15px * var(--pz));padding:calc(8px * var(--pz)) calc(16px * var(--pz));bottom:calc(16px * var(--pz))}")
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
open('/home/claude/cluckyeah/css/phone.css','w').write("\n".join(css)+"\n")
print(len(css))
