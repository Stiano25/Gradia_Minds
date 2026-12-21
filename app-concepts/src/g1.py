from v5 import *
import re as _re

CSSG = CSS5 + """
.anote{font:500 18px/1.35 'Shantell Sans' !important;padding-left:32px}
.anote svg{top:-20px}
.tabs{display:flex;justify-content:space-around;padding:10px 26px 30px;border-top:1px solid rgba(255,255,255,.06);font-size:12px;color:#8b889b;margin-top:auto}
.tabs span{display:flex;flex-direction:column;align-items:center;gap:6px}
.tabs span.on{color:#fff}
.tabs span svg{display:block}
.gsw{display:flex;gap:6px;justify-content:center;margin-top:4px}
.gsw b{height:36px;padding:0 16px;border-radius:18px;display:grid;place-items:center;font:500 14px/1 Lexend;color:#9a97aa;box-shadow:inset 0 0 0 1.5px #34303f}
.gsw b.on{background:#fff;color:#14111F;box-shadow:none;font-weight:600}
.fam{font:600 18px/1.2 'Encode Sans';color:#fff;letter-spacing:-.01em}
.famsub{font-size:13px;color:#8b889b;margin-top:4px}
.lv{display:flex;gap:3px;justify-content:center;margin-top:7px}
.lv i{width:12px;height:4px;border-radius:2px;background:#3a3648}
.lv i.on{background:#05BE55}
.ttl{font-size:13px;line-height:1.3;color:#E8E6EF;margin-top:8px;text-wrap:balance}
.ttl.dim{color:#8b889b}
.skel{background:linear-gradient(90deg,#24212F 0%,#2E2B3A 50%,#24212F 100%);border-radius:10px}
"""

def curl(c='#FFC81E', flip=False):  # points UP at the thing above the note
    return f'<svg width="26" height="30" viewBox="0 0 26 30" fill="none"><path d="M20 27C9 26 5 18 7 4" stroke="{c}" stroke-width="2.4" stroke-linecap="round"/><path d="M2.5 9L7 3l4.5 6" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def clean(t):  # drop the bracketed part of a node name for small labels
    return _re.sub(r'\s*\(.*?\)', '', t)

# ---- icons for the tab bar (same stroke style as the close / back icons) ----
I_HOME = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M3.5 9.5 11 3.5l7.5 6V18a1 1 0 0 1-1 1h-4v-5h-5v5h-4a1 1 0 0 1-1-1z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
I_LES = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3.5" y="4" width="15" height="4" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="10.5" width="15" height="4" rx="1.5" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 18h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
I_CARD = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="6.5" y="3.5" width="11" height="15" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M4 6.5v10a3 3 0 0 0 3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'

def tabs(on, items):
    ic = {'Home': I_HOME, 'Lessons': I_LES, 'Cards': I_CARD, 'Lessons and cards': I_CARD}
    return '<div class="tabs">' + ''.join(f'<span class="{"on" if t==on else ""}">{ic[t]}{t}</span>' for t in items) + '</div>'

NAV3 = ['Home', 'Lessons', 'Cards']

# ---- one drawing per family (the existing card drawings) ----
def pic(fam, w, h, state='colour'):
    if state == 'ink': state = 'sketch'
    if fam == 'RATIO':
        s = counters_svg(w, h)
    elif fam == 'INT':
        s = numline_svg(w, h)
    elif fam == 'DEC':
        s = numline_svg(w, h, 0, 10, dec=True)
    elif fam == 'POW':
        return tiles_svg(3, w, h, state)
    elif fam == 'FRAC':
        return chapati_svg(4, 3, w, h, state)
    if state == 'sketch':
        s = s.replace('<svg ', '<svg style="opacity:.32;filter:grayscale(1)" ', 1)
    return s
PCLS = {'RATIO': '', 'INT': 'yel', 'DEC': '', 'POW': 'yel', 'FRAC': 'warm'}

def top_home(count=12):
    return f'''<div class="top" style="padding:0 20px"><span style="display:flex;align-items:center;gap:10px">{av('coder-f',34)}<span style="font:600 16px/1 Encode Sans">Amani</span></span><span style="display:flex;align-items:center;gap:8px;font-size:14px;color:#cfcdd9"><span style="width:16px;height:21px;border-radius:4px;background:#fff;box-shadow:3px -2px 0 #6b6879"></span>{count}</span></div>'''

def route(items):
    # items: (label, fam, state, opacity)
    out = []
    for i, (t, f, st, o) in enumerate(items):
        out.append(f'<div style="text-align:center;opacity:{o}">{card("","",pic(f,60,50,st),"sk" if st=="sketch" else PCLS[f],"",0,64,"","padding:3px 3px 0")}<div style="font-size:11px;line-height:1.25;color:#8b889b;margin-top:6px;width:84px">{t}</div></div>')
        if i < len(items) - 1:
            out.append('<svg width="18" height="10" viewBox="0 0 18 10" style="margin-top:26px;flex:none"><path d="M1 5h14M11 1l4 4-4 4" stroke="#5a5669" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')
    return f'<div class="route" style="padding-bottom:14px;align-items:flex-start">{"".join(out)}</div>'

def home(id, label, title, meta, fam, state, on, note, ncol, btn, fw, rt, extra=''):
    return scr(id, label, f'''{status('#fff')}{top_home()}
<div class="pad cen" style="margin-top:14px"><h1>Up next for you</h1></div>
<div style="display:grid;place-items:center;margin-top:20px">{card(title, meta, pic(fam,170,130,state), "sk" if state=="sketch" else PCLS[fam], "", on, 220)}</div>
<div class="anote" style="color:{ncol};margin:16px auto 0;width:270px">{curl(ncol)}{note}</div>
<div class="act" style="padding-bottom:12px">{go(btn, fw)}{extra}</div>
{route(rt)}
{tabs('Home', NAV3)}''')

H = []
H.append(home('h1', 'Home 1 · First lesson', 'Identify integers in real situations', 'Grade 8 · Maths', 'INT', 'sketch', 0,
    'Grade 8 starts here', '#FFC81E', 'Start my first lesson', True,
    [('Integers in real situations','INT','sketch',1),('Order integers','INT','sketch',.7),('Add integers','INT','sketch',.5)]))
H.append(home('h2', 'Home 2 · Carry on (reason: continue)', 'Express a ratio in simplest form', 'Grade 8 · Maths', 'RATIO', 'ink', 2,
    'You stopped at step 6', '#FFC81E', 'Carry on', True,
    [('Ratio in simplest form','RATIO','ink',1),('Fraction as a ratio','RATIO','sketch',.7),('Compare ratios','RATIO','sketch',.5)],
    '<div class="btn ghost" style="height:26px;margin:-2px 0 4px">Start again</div>'))
H.append(home('h3', 'Home 3 · Next lesson (reason: next_new)', 'Compare ratios', 'Grade 8 · Maths', 'RATIO', 'sketch', 0,
    'You learned the two lessons before it', '#FFC81E', 'Start lesson', True,
    [('Fraction as a ratio','RATIO','colour',1),('Compare ratios','RATIO','sketch',1),('Work out rates','RATIO','sketch',.5)]))
H.append(home('h4', 'Home 4 · New topic (first lesson of a family)', 'Express a ratio in simplest form', 'Grade 8 · Maths', 'RATIO', 'sketch', 0,
    'A new topic: ratio and rates', '#FFC81E', 'Start lesson', True,
    [('Square roots by calculator','POW','colour',1),('Ratio in simplest form','RATIO','sketch',1),('Fraction as a ratio','RATIO','sketch',.5)]))
H.append(home('h5', 'Home 5 · Fix a gap (reason: fix_gap). Needs one new field: the lesson it helps', 'Compare fractions', 'Grade 7 · Maths', 'FRAC', 'sketch', 0,
    'This one makes Compare ratios easier', '#FFC81E', 'Start lesson', True,
    [('Compare fractions','FRAC','sketch',1),('Compare ratios','RATIO','ink',.7)]))
H.append(home('h6', 'Home 6 · Go again (reason: refresh)', 'Add integers on a number line', 'Grade 8 · Maths', 'INT', 'colour', 3,
    'You learned this before. One more go keeps it.', '#5BEA9A', 'Start lesson', True,
    [('Order integers','INT','colour',.6),('Add integers','INT','colour',1),('Subtract integers','INT','colour',.6)]))

fan = ''.join(f'<div style="position:absolute;left:50%;top:0;transform:translateX(-50%) rotate({r}deg) translateX({x}px);transform-origin:50% 130%">{card("","",pic(f,110,90),PCLS[f],"",0,128,"","padding:5px 5px 0")}</div>' for r,x,f in [(-14,-36,'FRAC'),(-4,-10,'INT'),(7,20,'POW'),(16,44,'RATIO')])
H.append(scr('h7', 'Home 7 · Nothing next (reason: none)', f'''{status('#fff')}{top_home(25)}
<div class="pad cen" style="margin-top:14px"><h1>You've done every lesson for now</h1></div>
<div style="position:relative;height:150px;margin-top:40px">{fan}</div>
<div class="anote" style="color:#FFC81E;margin:26px auto 0;width:250px">{curl('#FFC81E')}25 cards so far. New lessons are on the way.</div>
<div class="act">{go('See your cards')}</div>
{tabs('Home', NAV3)}'''))
H.append(scr('h8', 'Home 8 · Loading: the card outline, nothing else moves', f'''{status('#fff')}{top_home()}
<div class="pad cen" style="margin-top:14px"><h1>Up next for you</h1></div>
<div style="display:grid;place-items:center;margin-top:20px"><div class="card ghost" style="width:220px;height:292px;padding:8px"><div class="skel" style="height:164px"></div><div class="skel" style="height:20px;width:70%;margin:18px 8px 0"></div><div class="skel" style="height:12px;width:45%;margin:10px 8px 0"></div></div></div>
<div class="act">{go('Start lesson').replace('btn go fw','btn off fw').replace('#05BE55','#77748a')}</div>
{tabs('Home', NAV3)}'''))
H.append(scr('h9', 'Home 9 · Did not load', f'''{status('#fff')}{top_home()}
<div class="pad cen" style="margin-top:14px"><h1>Up next for you</h1></div>
<div style="display:grid;place-items:center;margin-top:20px"><div class="card ghost" style="width:220px;height:292px;display:grid;place-items:center;text-align:center;padding:20px"><div><div style="font:600 19px/1.25 Encode Sans;color:#fff;text-wrap:balance">Your lesson didn't load</div><div style="font-size:15px;line-height:1.45;color:#B9B6C6;margin-top:10px">It's not you. Let's try again.</div></div></div></div>
<div class="act">{go('Try again', False)}</div>
{tabs('Home', NAV3)}'''))

# ---------------- LESSONS LIST ----------------
G8 = [
 ('INT','Integers',[('Identify integers in real situations','m'),('Represent and order integers on a number line','l3'),('Add integers on a number line','l2'),('Subtract integers on a number line','l1')]),
 ('FRAC','Fractions',[('Reciprocals of whole numbers and mixed numbers','l1'),('Combined operations on fractions without brackets','s'),('Combined operations on fractions with brackets','n')]),
 ('DEC','Decimals',[('Change a fraction to a terminating decimal','n'),('Change a fraction to a recurring decimal','n'),('Change a recurring decimal to a fraction','n'),('Round to a given number of decimal places','n'),('Round to a given number of significant figures','n'),('Write numbers in standard form','n'),('Combined operations on decimals','n')]),
 ('POW','Powers and roots',[('Squares and square roots from tables','l2'),('Squares and square roots by calculator','l1')]),
 ('RATIO','Ratio, rates, proportion, percentages',[('Express a ratio in simplest form','l2'),('Express a fraction as a ratio and a ratio as a fraction','l1'),('Compare ratios','r'),('Identify and work out rates','n'),('Divide a quantity in a given ratio','n'),('Increase or decrease a quantity in a given ratio','n')]),
]
LV = {'m':5,'l3':3,'l2':2,'l1':1,'s':0,'n':0,'r':0}
def st_of(k): return 'colour' if LV[k]>=1 else ('ink' if k=='s' else 'sketch')
def done(ls): return sum(1 for _,k in ls if LV[k]>=1)
def lv(n): return '<div class="lv">' + ''.join(f'<i class="{"on" if i<n else ""}"></i>' for i in range(5)) + '</div>'
GSW = '<div class="gsw"><b>Grade 7</b><b class="on">Grade 8</b><b>Grade 9</b></div>'
def lhead2(t): return f'<div class="top" style="justify-content:center"><span style="font:600 16px/1 Encode Sans">{t}</span></div>'

def mini(fam, t, k, w=112):
    st = st_of(k)
    ring = 'box-shadow:0 0 0 3px #FFC81E,0 20px 40px -16px rgba(0,0,0,.8);' if k=='r' else ''
    c = card('', '', pic(fam, w-12, round((w-12)*.78), st), 'sk' if st=='sketch' else PCLS[fam], '', 0, w, '', f'padding:5px 5px 0;{ring}{"opacity:.55;" if st=="sketch" and k!="r" else ""}')
    return f'<div style="flex:none;width:{w}px;text-align:center">{c}{lv(LV[k]) if LV[k]>=1 else "<div style=height:11px></div>"}<div class="ttl {"dim" if st=="sketch" and k!="r" else ""}">{clean(t)}</div></div>'

# A: shelves, the lessons list and the cards in one place
def shelf(fam, name, ls, note=None):
    row = ''.join(mini(fam, t, k) for t, k in ls)
    return f'''<div style="margin-top:22px"><div style="padding:0 20px"><div class="fam">{name}</div><div class="famsub">{done(ls)} of {len(ls)} learned</div></div>
<div style="display:flex;gap:12px;padding:12px 20px 0;overflow:hidden">{row}</div>{note or ''}</div>'''
A1 = scr('a1', 'A1 · Lessons and cards are one tab: each family is a shelf you swipe', f'''{status('#fff')}{lhead2('Lessons and cards')}{GSW}
<div style="flex:1;overflow:hidden">{shelf('RATIO', G8[4][1], G8[4][2])}
{shelf('INT', G8[0][1], G8[0][2])}{shelf('FRAC', G8[1][1], G8[1][2])}</div>
{tabs('Lessons and cards', ['Home','Lessons and cards'])}''')

def sheet_prereq(bg_inner, nav):
    return f'''{bg_inner}<div style="position:absolute;inset:0;background:rgba(8,7,12,.62);z-index:7"></div>
<div class="tray5" style="position:absolute;left:0;right:0;bottom:0;z-index:8;padding-bottom:34px"><div class="grab"></div>
<div style="text-align:center;font:600 22px/1.25 Encode Sans;color:#fff;padding:4px 10px 0">A lesson that may help first</div>
<div style="display:flex;gap:16px;align-items:center;justify-content:center;margin:22px 0 6px">{card("","",pic("FRAC",100,78,"sketch"),"sk","",0,112,"","padding:5px 5px 0")}
<div style="width:150px"><div style="font:600 17px/1.25 Encode Sans;color:#fff">Compare fractions</div><div style="font-size:13px;color:#8b889b;margin-top:4px">Grade 7 · Maths</div></div></div>
<div class="exp" style="color:#FFC81E;font-size:19px;padding-top:14px">Compare ratios uses it. It's quicker with this one done.</div>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">{go('Do that first')}<div class="btn ghost">Start anyway</div></div></div>'''

A2 = scr('a2', 'A2 · Tap Compare ratios: the help-first sheet (real copy and buttons, round 5 sheet style)', sheet_prereq(f'''{status('#fff')}{lhead2('Lessons and cards')}{GSW}<div style="flex:1;overflow:hidden">{shelf('RATIO', G8[4][1], G8[4][2])}{shelf('INT', G8[0][1], G8[0][2])}</div>{tabs('Lessons and cards', ['Home','Lessons and cards'])}''', None))

# B: one family at a time, lessons as the route from home, standing up
def famchip(fam, name, ls, on=False):
    st = 'colour' if done(ls) else 'sketch'
    b = 'box-shadow:0 0 0 2.5px #fff,0 16px 30px -14px rgba(0,0,0,.8);' if on else 'opacity:.6;'
    return f'<div style="flex:none;width:84px;text-align:center">{card("","",pic(fam,70,56,st),"sk" if st=="sketch" else PCLS[fam],"",0,80,"",f"padding:4px 4px 0;margin:0 auto;{b}")}<div style="font-size:12px;line-height:1.25;margin-top:7px;color:{"#fff" if on else "#8b889b"}">{name.split(",")[0]}</div></div>'

def bstep(i, t, k, last=False):
    l = LV[k]
    if l >= 1:
        dot = f'<span style="width:30px;height:30px;border-radius:50%;background:#05BE55;display:grid;place-items:center;font:600 14px/1 Encode Sans;color:#14111F">{i}</span>'
        sub = f'{["","Learned","Remembering","Holding","Strong","Mastered"][l]}'
        col = '#fff'
    elif k == 'r':
        dot = f'<span style="width:30px;height:30px;border-radius:50%;background:#FFC81E;display:grid;place-items:center;font:600 14px/1 Encode Sans;color:#14111F">{i}</span>'
        sub = ''; col = '#fff'
    else:
        dot = f'<span style="width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #4a4659;display:grid;place-items:center;font:600 14px/1 Encode Sans;color:#8b889b">{i}</span>'
        sub = ''; col = '#9a97aa'
    line = '' if last else f'<span style="position:absolute;left:14px;top:34px;bottom:-14px;width:2px;background:{"#05BE55" if l>=1 else "#34303f"}"></span>'
    big = k == 'r'
    body = f'<div style="font:{"600 19px/1.25 Encode Sans" if big else "400 16px/1.35 Lexend"};color:{col}">{clean(t)}</div>' + (f'<div style="font-size:13px;color:#5BEA9A;margin-top:3px">{sub}</div>' if sub else '')
    if big:
        body += f'<div style="margin-top:12px">{go("Start lesson")}</div>'
    return f'<div style="position:relative;display:flex;gap:14px;padding:0 0 {22 if not big else 26}px">{dot}{line}<div style="flex:1;padding-top:4px">{body}</div></div>'

fams = ''.join(famchip(f, n, ls, f=='RATIO') for f, n, ls in [G8[4], G8[0], G8[1], G8[3], G8[2]])
B1 = scr('b1', 'B1 · One family at a time: pick the family by its drawing, the lessons run down as the route', f'''{status('#fff')}{lhead2('Lessons')}{GSW}
<div style="display:flex;gap:6px;padding:18px 16px 0;overflow:hidden">{fams}</div>
<div style="padding:22px 24px 0;flex:1;overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px"><span class="fam">Ratio, rates, proportion, percentages</span></div>
{''.join(bstep(i+1, t, k, i==5) for i,(t,k) in enumerate(G8[4][2]))}</div>
{tabs('Lessons', NAV3)}''')
B2 = scr('b2', 'B2 · Start Compare ratios: the same help-first sheet', sheet_prereq(f'''{status('#fff')}{lhead2('Lessons')}{GSW}<div style="display:flex;gap:6px;padding:18px 16px 0;overflow:hidden">{fams}</div><div style="padding:22px 24px 0;flex:1;overflow:hidden">{''.join(bstep(i+1, t, k, i==5) for i,(t,k) in enumerate(G8[4][2]))}</div>{tabs('Lessons', NAV3)}''', None))

# C: decks. Each family is a stack of its cards; the top card is the family's next lesson. Tap a deck, its lessons open in the sheet.
def deck(fam, name, ls, w=150, hl=False):
    n = len(ls); d = done(ls)
    nxt = next(((t,k) for t,k in ls if LV[k]<1), ls[-1])
    st = 'colour' if d == n else ('ink' if d else 'sketch')
    under = ''.join(f'<div style="position:absolute;inset:0;transform:translate({(j+1)*5}px,{-(j+1)*5}px);border-radius:20px;background:{["#E9E7EF","#D3D0DC","#B9B6C6"][j]};box-shadow:0 10px 20px -10px rgba(0,0,0,.6)"></div>' for j in reversed(range(min(3,n-1))))
    ring = 'box-shadow:0 0 0 3px #FFC81E,0 26px 40px -16px rgba(0,0,0,.8);' if hl else ''
    top = card('', '', pic(fam, w-14, round((w-14)*.72), 'colour' if d else 'sketch'), PCLS[fam] if d else 'sk', '', 0, w, '', f'padding:6px 6px 0;position:relative;{ring}')
    return f'''<div style="width:{w}px;text-align:left"><div style="position:relative;width:{w}px">{under}{top}</div>
<div style="font:600 15px/1.25 Encode Sans;color:#fff;margin-top:12px">{name.split(",")[0]}</div><div style="font-size:13px;color:#8b889b;margin-top:3px">{d} of {n} learned{"" if d==n else " · next: "+clean(nxt[0]).split(" on ")[0]}</div></div>'''
C1 = scr('c1', 'C1 · Decks: each family is a stack of its cards, the yellow ring is up next', f'''{status('#fff')}{lhead2('Lessons')}{GSW}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px 22px;padding:26px 30px 0;flex:1;overflow:hidden;align-content:start">
{deck('RATIO', G8[4][1], G8[4][2], hl=True)}{deck('INT', G8[0][1], G8[0][2])}{deck('FRAC', G8[1][1], G8[1][2])}{deck('POW', G8[3][1], G8[3][2])}{deck('DEC', G8[2][1], G8[2][2])}</div>
{tabs('Lessons', NAV3)}''')
rows = ''.join(f'''<div style="display:flex;gap:14px;align-items:center;padding:10px 0;{"" if i==0 else "border-top:1px solid #2E2B3A"}">{card("","",pic("RATIO",44,34,st_of(k)),"sk" if st_of(k)=="sketch" else "","",0,52,"","padding:3px 3px 0;flex:none;"+("box-shadow:0 0 0 2.5px #FFC81E" if k=="r" else ""))}
<div style="flex:1"><div style="font:{"600 16px/1.3 Encode Sans" if k=="r" else "400 15px/1.35 Lexend"};color:{"#fff" if LV[k]>=1 or k=="r" else "#9a97aa"}">{clean(t)}</div>{f'<div style="font-size:12px;color:#5BEA9A;margin-top:3px">{["","Learned","Remembering","Holding","Strong","Mastered"][LV[k]]}</div>' if LV[k]>=1 else ""}</div></div>''' for i,(t,k) in enumerate(G8[4][2]))
C2 = scr('c2', 'C2 · Tap the Ratio deck: its lessons open in the sheet, the next one ready to start', f'''{status('#fff')}{lhead2('Lessons')}{GSW}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px 22px;padding:26px 30px 0;flex:1;overflow:hidden;align-content:start">{deck('RATIO', G8[4][1], G8[4][2], hl=True)}{deck('INT', G8[0][1], G8[0][2])}</div>
<div style="position:absolute;inset:0;background:rgba(8,7,12,.62);z-index:7"></div>
<div class="tray5" style="position:absolute;left:0;right:0;bottom:0;z-index:8;padding-bottom:34px"><div class="grab"></div>
<div style="text-align:center;font:600 20px/1.25 Encode Sans;color:#fff">Ratio, rates, proportion, percentages</div><div style="text-align:center;font-size:13px;color:#8b889b;margin:4px 0 8px">2 of 6 learned</div>
{rows}<div style="margin-top:12px">{go('Start Compare ratios')}</div></div>''')

ALL = H + [A1, A2, B1, B2, C1, C2]
open('/tmp/gc/g1.html', 'w').write(page(CSSG, ''.join(ALL), 'Group 1'))
print(len(ALL))
