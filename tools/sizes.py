"""All-sizes check: opens every page at every size in claude/screen-sizes.md and reports anything cut off.
Use: python3 -m http.server 8130 (in the repo), then python3 tools/sizes.py http://localhost:8130/ outfolder"""
import asyncio,sys,io,json,datetime
from playwright.async_api import async_playwright
from PIL import Image
U,OUT=sys.argv[1],sys.argv[2]
ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
P=[(384,754),(384,832),(412,915),(360,640)];T=[(1024,768),(1280,800),(1180,820),(1133,744),(1366,1024),(1440,900),(1920,1200)]
SZ=P+[(784,354),(832,384),(915,412),(640,360)]+T+[(h,w) for w,h in T]
PG=['home','stretch','routine','study','breathe','chick','settings','about','run','studyrun','breathrun','game','end']
PG=ONLY or PG
LOG=[(datetime.date.today()-datetime.timedelta(days=i)).isoformat() for i in range(1,31)][::-1]
SAVE={'log':LOG,'toured':True,'themeAuto':False,'theme':'honey','studyDone':7,'breatheDone':6,'seeds':25,'lastWx':{'code':0,'isDay':1,'temp':44,'at':9e12}}
BAD="""()=>{const pg=[...document.querySelectorAll('.page')].pop(),W=innerWidth,H=innerHeight,o=[];
if(document.documentElement.scrollWidth>W+1)o.push('page wider than screen');
const sc=e=>{for(let p=e.parentElement;p;p=p.parentElement)if(/auto|scroll/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight+1)return true;return false};
for(const b of document.querySelectorAll('.page:last-of-type button,.page:last-of-type select,.page:last-of-type input,.rail button,.page:last-of-type h1,.page:last-of-type h2')){if(!b.offsetWidth||b.closest('[hidden]')||b.type==='file')continue;const r=b.getBoundingClientRect();
 if(r.left<-3||r.right>W+3||(!sc(b)&&(r.bottom>H+3||r.top<-3)))o.push('off screen: '+(b.textContent.trim()||b.getAttribute('aria-label')||b.id).slice(0,24)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
 if(b.matches('button:not(.it):not(.kp)')&&b.scrollWidth>b.clientWidth+3&&getComputedStyle(b).overflowX!=='visible')o.push('text cut: '+b.textContent.trim().slice(0,24))}
return o.slice(0,4)}"""
async def go():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');n=0
        for w,h in SZ:
            c=await b.new_context(viewport={'width':w,'height':h},service_workers='block');g=await c.new_page();g.on('pageerror',lambda e:print('ERROR',w,h,e))
            await g.add_init_script("if(!localStorage.getItem('cluckyeah.v1'))localStorage.setItem('cluckyeah.v1',%s)"%json.dumps(json.dumps(SAVE)))
            ims=[]
            for k in PG:
                await g.goto(U+'index.html?still=1');await g.wait_for_timeout(120)
                T=lambda go:"(()=>{const b=document.createElement('button');b.dataset.go='%s';document.querySelector('.app').append(b);b.click();b.remove()})()"%go
                js={'routine':T('pick:mine'),'run':"CY.C.stretch.start([{n:'Neck rolls',s:60},{n:'Cat-cow',s:60},{n:'Ankle circles',s:60}],0,true)",'studyrun':"CY.C.study.start()",'breathrun':"CY.C.breathe.start()",'game':T('game')}.get(k)
                try:
                    if k=='end':
                        await g.evaluate("CY.C.stretch.start([{n:'Neck rolls',s:1}],0,true)");await g.wait_for_timeout(5200)
                    else:await g.evaluate(js or f"CY.show('{k}',true)")
                except Exception as e:print('FAIL',k,str(e)[:150])
                await g.wait_for_timeout(450);r=await g.evaluate(BAD);n+=1
                if r:print(w,h,k,r)
                ims.append(Image.open(io.BytesIO(await g.screenshot())).convert('RGB'))
            tw=300;th=int(tw*h/w);s=Image.new('RGB',(7*(tw+6),2*(th+6)),'#888')
            for i,m in enumerate(ims):s.paste(m.resize((tw,th)),(i%7*(tw+6),i//7*(th+6)))
            s.save(f'{OUT}/{w}x{h}.png');await c.close()
        print('checked',n,'screens at',len(SZ),'sizes');await b.close()
asyncio.run(go())
