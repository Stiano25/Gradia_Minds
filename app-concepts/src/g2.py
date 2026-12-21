from g1 import *

CSS2 = CSSG + """
.kp6{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:10px}
.kp6 b{height:44px;border-radius:10px;background:#2E2B3A;display:grid;place-items:center;font:500 18px/1 Lexend;color:#fff}
.fld{height:60px;border-radius:16px;background:#14111F;box-shadow:inset 0 0 0 2px #05BE55;display:flex;align-items:center;justify-content:center;font:600 26px/1 'Encode Sans';color:#fff;gap:10px}
.cur{width:2px;height:26px;background:#05BE55}
.mk{background:linear-gradient(transparent 58%,#FFE07A 58%);border-radius:2px}
"""

def lh(title, d, n=4):
    segs = ''.join(f'<i class="{"d" if i < d else ("n" if i == d else "")}"></i>' for i in range(n))
    return f'<div class="top">{CLOSE}<span style="font-size:14px;color:#cfcdd9">{title}</span><span style="width:40px"></span></div><div class="thin">{segs}</div>'

def G(title, meta, cardhtml, tray, d=1, n=4, cardstyle=''):
    return f'''{status('#fff')}{lh(title, d, n)}
<div class="qcard" style="{cardstyle}"><div class="meta">{meta}</div>{cardhtml}</div>
<div class="tray5"><div class="grab"></div>{tray}</div>'''

def keys(ks): return '<div class="kp6">' + ''.join(f'<b>{k}</b>' for k in ks.split()) + '</div>'
KEYS_AND = '1 2 3 4 5 6 7 8 9 0 and ⌫'
KEYS_DEC = '1 2 3 4 5 6 7 8 9 0 . ⌫'
T = 'Ratio in simplest form'
QB = lambda t, s=30: f'<div style="font:600 {s}px/1.28 Encode Sans;letter-spacing:-.02em">{t}</div>'
STEPS = ['Write both quantities in the same unit (skip if they already are)', 'Find the GCD of the two numbers', 'Divide both numbers by the GCD, keeping the order of the question', 'Check that the two new numbers share no common factor']
opts = lambda cs, pick=None, ok=0: '<div style="display:flex;flex-direction:column;gap:8px">' + ''.join(f'<div class="opt5 {("ok" if i==ok else "cl") if pick==i else ""}">{c}</div>' for i, c in enumerate(cs)) + '</div>'

S = []
# 1 intro
steps = ''.join(f'<div style="display:flex;gap:14px;align-items:flex-start;text-align:left;padding:9px 0"><span style="flex:none;width:28px;height:28px;border-radius:50%;background:#14111F;color:#fff;display:grid;place-items:center;font:600 14px/1 Encode Sans">{i+1}</span><span style="font-size:16px;line-height:1.4;color:#2a2733">{t}</span></div>' for i, t in enumerate(STEPS))
S.append(scr('l1', '1 · Lesson start: the four real steps on the card, Start in the sheet', G(T, 'Grade 8 · Maths', f'''{QB('Express a ratio in simplest form', 28)}<div style="font-size:14px;color:#6b6879;margin:18px 0 6px">In this lesson</div>{steps}''',
  f'{go("Start")}', 0, 4, 'justify-content:flex-start;padding-top:30px')))
# 2 look
S.append(scr('l2', '2 · Look first: the question on the card, the instruction and teacher line in the sheet', G(T, 'I do · step 1', QB('Write 600 g : 2 kg as a ratio in simplest form.', 34),
  f'<div class="ins5" style="font-size:17px;color:#fff;line-height:1.4">Here is today\'s question. Don\'t solve it yet. Just look.</div><div class="exp" style="color:#cfcdd9;font-size:20px;padding:6px 0 4px">What are the two amounts being compared?</div><div style="margin-top:14px">{go("Next")}</div>', 1)))
# 3 rule
S.append(scr('l3', '3 · The rule: one big statement on the card, the teacher line anchored to it', G(T, 'The rule', f'''<div style="font:600 27px/1.32 Encode Sans;letter-spacing:-.02em">Simplify a ratio:<br><span style="color:#6b6879">same unit first,</span><br>then <span class="mk">divide both parts by their GCD</span>.<br><span style="color:#6b6879">Keep the question order.</span></div>
''',
  f'{go("Next")}', 2, 4, 'justify-content:center')))
# 4 spot the mistake
S.append(scr('l4', '4 · Spot the mistake: the learner\'s working on the card, choices in the sheet', G(T, 'Spot the mistake', f'''<div style="font-size:16px;color:#6b6879">A learner wrote</div><div style="font:500 36px/1.3 'Shantell Sans';margin-top:14px;color:#14111F">12 − 6 : 18 − 6<br>= 6 : 12</div>''',
  f'<div class="ins5" style="font-size:16px;color:#fff">What went wrong?</div>{opts(["Subtracted instead of dividing","Found no GCD at all","6 : 12 is the right answer"])}', 2)))
S.append(scr('l5', '5 · Spot the mistake, right: the slip is marked yellow on the card (never red), explainer replaces the options', G(T, 'Spot the mistake', f'''<div style="font-size:16px;color:#6b6879">A learner wrote</div><div style="font:500 36px/1.3 'Shantell Sans';margin-top:14px;color:#14111F">12 <span style="background:#FFC81E;border-radius:8px;padding:0 6px">−</span> 6 : 18 <span style="background:#FFC81E;border-radius:8px;padding:0 6px">−</span> 6<br>= 6 : 12</div><div style="font:600 24px/1.3 Encode Sans;color:#027A3B;margin-top:18px">12 ÷ 6 : 18 ÷ 6 = 2 : 3</div>''',
  f'<div class="opt5 ok">Subtracted instead of dividing</div><div class="exp" style="color:#5BEA9A">6 : 12 is 1 : 2, but 12 : 18 is 2 : 3. Divide both by 6.</div><div style="margin-top:12px">{go("Next")}</div>', 3)))
# 6 stage done recap
def tag(t, c): return f'<span style="display:block;font:500 17px/1.2 \'Shantell Sans\';color:{c}">{t}</span>'
up = lambda c: f'<svg width="16" height="22" viewBox="0 0 16 22" fill="none"><path d="M8 20V4M3 8.5 8 3l5 5.5" stroke="{c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
dn = lambda c: f'<svg width="16" height="22" viewBox="0 0 16 22" fill="none"><path d="M8 2v16M3 13.5 8 19l5-5.5" stroke="{c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def tgt(t, note, c, below, sh='-50%'):
    ar = f'<span style="position:absolute;left:50%;transform:translateX(-50%);{"top:100%;padding-top:2px" if below else "bottom:100%;padding-bottom:2px"};line-height:0">{(up if below else dn)(c)}</span>'
    tx = f'<span style="position:absolute;left:50%;transform:translateX({sh});{"top:calc(100% + 26px)" if below else "bottom:calc(100% + 26px)"};white-space:nowrap;text-align:center;line-height:1.2">{tag(note, c)}</span>'
    return f'<span style="position:relative;display:inline-block">{t}{ar}{tx}</span>'
L = 'font:600 27px/1.2 Encode Sans;letter-spacing:-.02em;white-space:nowrap'
recap = f'''<div style="{L};margin-top:56px">600 g : 2 kg = {tgt('<span style="color:#027A3B">600 : 2000</span>','same unit first','#B88900',False)}</div>
<div style="{L};margin:70px 0 80px">600 : 2000 ÷ {tgt('<span style="box-shadow:inset 0 -3px 0 #05BE55">200</span>','divide both<br>by the GCD','#027A3B',True)} = {tgt('<span style="color:#027A3B">3 : 10</span>','check they share no factor','#B88900',False,'-72%')}</div>'''
S.append(scr('l6', '6 · Stage done: the working stays, the three real recap notes point at their parts', G(T, 'Stage done', recap,
  f'<div class="ins5" style="font-size:17px;color:#fff">Here is what you found.</div><div style="margin-top:6px">{go("Next")}</div>', 4, 4)))
# 7/8 you do
S.append(scr('l7', '7 · On my own (You do): same layout as We do, no help on the card', G(T, 'On my own', QB('Write 600 g : 2 kg as a ratio in simplest form.', 32) + '<div style="font-size:15px;color:#6b6879;margin-top:18px">Type the two numbers with "and"</div>',
  f'<div class="fld">3 and 10<span class="cur"></span></div>{keys(KEYS_AND)}<div style="margin-top:10px">{go("Check", False)}</div>', 3)))
S.append(scr('l8', '8 · On my own, right: the card shows the answer in the question\'s own form', G(T, 'On my own', QB('Write 600 g : 2 kg as a ratio in simplest form.', 32) + '<div style="font:600 34px/1 Encode Sans;margin-top:30px;letter-spacing:-.02em;white-space:nowrap">600 g : 2 kg = <span style="color:#027A3B">3 : 10</span></div>',
  f'<div class="fld" style="background:#05BE55;color:#14111F;box-shadow:none">3 and 10</div><div class="exp" style="color:#5BEA9A">Same unit, then divide both by 200.</div><div style="margin-top:12px">{go("Next")}</div>', 4)))
# 9 so close
S.append(scr('l9', '9 · So close (a slip the marker knows: sign, point, rounding, places). Lesson: Round to decimal places', G('Round to decimal places', 'We do', QB('Round 0.0996<br>to 2 d.p', 34) + '<div style="font:500 22px/1 Encode Sans;margin-top:26px;color:#6b6879">0.09<span style="color:#14111F;background:#FFE07A;border-radius:6px;padding:0 3px">9</span>6</div>',
  f'<div class="fld" style="background:#FFC81E;color:#14111F;box-shadow:none">0.0<span style="box-shadow:0 0 0 2.5px #14111F;border-radius:50%;padding:2px 7px;margin-left:1px">9</span></div><div class="exp" style="color:#FFC81E">So close. Look at the next digit. Does it round up?</div><div style="margin-top:12px">{go("Try again")}</div>', 2)))
# 10 money
S.append(scr('l10', '10 · Money answer: KSh sits in the field, the learner types the number. Lesson: Rates', G('Work out rates', 'We do', QB('Imagine 12 eggs cost KSh 360. What is the price of one egg?', 28),
  f'<div class="fld"><span style="font:500 18px/1 Lexend;color:#8b889b">KSh</span>30<span class="cur"></span></div>{keys(KEYS_DEC)}<div style="margin-top:10px">{go("Check", False)}</div>', 2)))
# 11 fraction
frac = '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 4px"><span style="padding:0 6px">{}</span><span style="height:2.5px;align-self:stretch;background:currentColor"></span><span style="padding:0 6px">{}</span></span>'
S.append(scr('l11', '11 · Fraction answer: a stacked slot, the "a/b" key moves to the bottom number. Lesson: Multiply a fraction by a fraction', G('Multiply a fraction by a fraction', 'We do', f'<div style="font:600 46px/1 Encode Sans;letter-spacing:-.02em">{frac.format(2,5)} × {frac.format(5,6)}</div>',
  f'''<div class="fld" style="height:96px;font-size:28px">{frac.format('1','<span style="display:inline-block;width:2px;height:24px;background:#05BE55;vertical-align:middle"></span>')}</div>{keys('1 2 3 4 5 6 7 8 9 0 a/b ⌫')}<div style="margin-top:10px">{go("Check", False)}</div>''', 2)))
# 12 long word problem
S.append(scr('l12', '12 · Long word question: same card, type steps down to 24px so it fits without scrolling. Lesson: Operations on large whole numbers', G('Large whole numbers in real life', 'We do', QB('Imagine a matatu earns KSh 14,500 a day for 26 days and then spends KSh 120,000 on fuel and repairs. How much is left?', 24) + '<div style="font-size:15px;color:#6b6879;margin-top:16px">Type the number only</div>',
  f'<div class="fld"><span style="font:500 18px/1 Lexend;color:#8b889b">KSh</span>257000<span class="cur"></span></div>{keys(KEYS_DEC)}<div style="margin-top:10px">{go("Check", False)}</div>', 2)))
# 13 build
tile = lambda on: f'<span style="width:74px;height:74px;border-radius:16px;display:grid;place-items:center;font:600 34px/1 Encode Sans;{"background:#05BE55;color:#14111F;box-shadow:inset 0 -4px 0 #027A3B" if on else "box-shadow:inset 0 0 0 2px #cfcdd9;border:0;color:transparent"}">6</span>'
S.append(scr('l13', '13 · Build (16 lessons): the slots fill on the card, the tile to tap is in the sheet. Lesson: Square a whole number', G('Square a whole number', 'I do · step 2', f'''<div style="font:600 64px/1 Encode Sans;position:relative;display:inline-block;margin:0 auto">6<sup style="font-size:34px;background:#FFE07A;border-radius:6px;padding:0 4px">2</sup><span style="position:absolute;left:100%;top:-2px;display:flex;align-items:center;gap:4px;white-space:nowrap;padding-left:6px"><svg width="24" height="16" viewBox="0 0 24 16" fill="none"><path d="M22 8H4M9 3 3.5 8 9 13" stroke="#027A3B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="font:500 18px/1 'Shantell Sans';color:#027A3B">two 6s</span></span></div>
<div style="display:flex;gap:14px;justify-content:center;align-items:center;margin-top:30px">{tile(True)}<span style="font:600 28px/1 Encode Sans;color:#6b6879">×</span>{tile(False)}</div>
''',
  f'<div class="ins5" style="font-size:16px;color:#fff">Build 6². Tap the 6 tile.</div><div class="ins5">1 of 2</div><div style="display:grid;place-items:center;margin:6px 0 14px"><span style="width:74px;height:74px;border-radius:18px;background:#fff;color:#14111F;display:grid;place-items:center;font:600 34px/1 Encode Sans;box-shadow:inset 0 -4px 0 #cfcdd9">6</span></div>{go("Next").replace("btn go","btn off")}', 1)))
# 14 counters
ctr = lambda on: f'<span style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font:600 20px/1 Encode Sans;{"background:radial-gradient(circle at 35% 30%,#FFF0A8,#FFC81E 60%,#C79300);color:#14111F;box-shadow:0 6px 10px -4px rgba(20,17,31,.35),inset 0 0 0 1.5px #14111F" if on else "box-shadow:inset 0 0 0 2px #cfcdd9"}">{"−1" if on else ""}</span>'
S.append(scr('l14', '14 · Counters (7 lessons): counters land on the card. Lesson: Add and subtract integers', G('Add and subtract integers', 'I do · step 3', f'''<div style="font:600 56px/1 Encode Sans">−3</div><div style="display:flex;gap:14px;justify-content:center;margin-top:30px">{ctr(True)}{ctr(True)}{ctr(False)}</div>
<div class="anote" style="color:#14111F;margin:20px auto 0;width:230px;text-align:left">{curl('#14111F')}each one is −1, like owing 1</div>''',
  f'<div class="ins5" style="font-size:16px;color:#fff">Make −3. Tap the −1 counter.</div><div class="ins5">2 of 3</div><div style="display:grid;place-items:center;margin:6px 0 14px">{ctr(True).replace("width:56px;height:56px","width:70px;height:70px")}</div>{go("Next").replace("btn go","btn off")}', 1)))
# 15 leave
S.append(scr('l15', '15 · Leave this lesson? Real copy and buttons, in the same sheet', G(T, 'Quick check', QB('Before dividing, what must you do to 600 g and 2 kg?') + '<div style="font:600 52px/1 Encode Sans;margin-top:34px;letter-spacing:-.02em">600 g : 2 kg</div>',
  '<div style="height:320px"></div>', 2) + f'''<div style="position:absolute;inset:0;background:rgba(8,7,12,.66);z-index:7"></div>
<div class="tray5" style="position:absolute;left:0;right:0;bottom:0;z-index:8;padding-bottom:34px;text-align:center"><div class="grab"></div>
<div style="display:grid;place-items:center;margin-top:6px">{av('coder-f',64)}</div>
<div style="font:600 24px/1.2 Encode Sans;color:#fff;margin-top:16px">Leave this lesson?</div><div style="font-size:15px;color:#B9B6C6;margin-top:8px">Your answers so far are saved.</div>
<div class="thin" style="padding:18px 60px 0"><i class="d"></i><i class="d"></i><i class="n"></i><i></i></div>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:22px">{go("Keep going", False)}<div class="btn ghost">Leave</div></div></div>'''))

open('/tmp/gc/g2.html', 'w').write(page(CSS2, ''.join(S), 'Group 2'))
print(len(S))
