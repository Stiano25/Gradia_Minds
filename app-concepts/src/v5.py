from v4 import *

CSS5 = CSS4 + """
.qcard{margin:14px 14px 0;border-radius:26px;background:linear-gradient(180deg,#FFFFFF,#F7F6F2);color:#14111F;padding:22px 22px;flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;
 box-shadow:0 1px 0 #fff inset,0 30px 60px -20px rgba(0,0,0,.8)}
.qcard .meta{font-size:13px;color:#6b6879;margin-bottom:14px}
.tray5{margin-top:14px;background:linear-gradient(180deg,#24212F,#1B1924);border-radius:28px 28px 0 0;padding:12px 18px 34px;box-shadow:0 -1px 0 rgba(255,255,255,.06),0 -20px 40px -24px rgba(0,0,0,.9)}
.tray5 .grab{width:40px;height:5px;border-radius:3px;background:#3a3648;margin:0 auto 14px}
.tray5 .ins5{text-align:center;font-size:14px;color:#9a97aa;margin-bottom:12px}
.opt5{min-height:58px;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px 16px;font:500 16px/1.35 Lexend;background:#2E2B3A;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.opt5.ok{background:#05BE55;color:#14111F}
.opt5.cl{background:#FFC81E;color:#14111F}
.exp{text-wrap:balance;font:500 22px/1.4 'Shantell Sans';text-align:center;padding:18px 0 6px}
"""

def screen5(meta, question, tray, d):
    return f'''{status('#fff')}{lhead('Ratio in simplest form', d)}
<div class="qcard"><div class="meta">{meta}</div>{question}</div>
<div class="tray5"><div class="grab"></div>{tray}</div>'''

QBIG = lambda t: f'<div style="font:600 30px/1.28 Encode Sans;letter-spacing:-.02em">{t}</div>'
QOK = f'{QBIG(Q)}<div style="font:600 44px/1 Encode Sans;margin-top:34px;color:#14111F;letter-spacing:-.02em;white-space:nowrap">600 g : <span style="color:#027A3B">2000 g</span></div>'
QBOX = f'{QBIG(Q)}<div style="font:600 52px/1 Encode Sans;margin-top:34px;color:#14111F;letter-spacing:-.02em">600 g : 2 kg</div>'

S = []
S.append(scr('v5-a', '1 · Tap screen: the question on the card, the instruction below', screen5('I do · step 2', f'<div style="font:600 34px/1.35 Encode Sans">{big_tap("light")}</div>',
    f'<div class="ins5" style="font-size:16px;color:#fff">Tap the two amounts in the ratio</div><div class="ins5">1 of 2 tapped</div>{go("Next").replace("btn go","btn off")}', 1)))
S.append(scr('v5-b', '2 · Quick check: answers in the sheet', screen5('Quick check', QBOX,
    '<div class="ins5">Tap your answer</div><div style="display:flex;flex-direction:column;gap:8px">' + ''.join(f'<div class="opt5">{c}</div>' for c in CH) + '</div>', 2)))
S.append(scr('v5-c', '3 · Right: the explainer replaces the other options', screen5('Quick check', QOK,
    f'<div class="opt5 ok">{CH[0]}</div><div class="exp" style="color:#5BEA9A">2 kg = 2000 g.<br>Both amounts are then<br>in grams.</div><div style="margin-top:14px">{go("Next")}</div>', 3)))
S.append(scr('v5-d', '4 · Not yet: explainer, then try a similar one', screen5('Quick check', QBOX,
    f'<div class="opt5 cl">{CH[1]}</div><div class="exp" style="color:#FFC81E">600 g and 2 kg are different units. Change 2 kg to grams first.</div><div style="margin-top:14px">{go("Try a similar one")}</div>', 2)))
S.append(scr('v5-e', '5 · The try-again is a We do item, typed', screen5('We do · one more like it', f'<div style="font:600 22px/1 Encode Sans;color:#6b6879">Simplify</div><div style="font:600 64px/1 Encode Sans;margin-top:12px;letter-spacing:-.02em">8 : 20</div><div style="font-size:15px;color:#6b6879;margin-top:14px">Type the numbers with "and"</div>',
    f'''<div style="height:60px;border-radius:16px;background:#14111F;box-shadow:inset 0 0 0 2px #05BE55;display:flex;align-items:center;justify-content:center;font:600 26px/1 'Encode Sans';color:#fff;gap:10px">2 and 5<span style="width:2px;height:26px;background:#05BE55"></span></div>
<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:10px">{''.join(f'<b style="height:44px;border-radius:10px;background:#2E2B3A;display:grid;place-items:center;font:500 18px/1 Lexend;color:#fff">{k}</b>' for k in '1 2 3 4 5 6 7 8 9 0 and ⌫'.split())}</div>
<div style="margin-top:10px">{go("Check",False)}</div>''', 2)))
S.append(scr('v5-g', '7 · We do, not yet: the explainer replaces the keypad (the lesson file has no We do feedback yet, so this line is a sample)', screen5('We do · one more like it', '<div style="font:600 22px/1 Encode Sans;color:#6b6879">Simplify</div><div style="font:600 64px/1 Encode Sans;margin-top:12px;letter-spacing:-.02em">8 : 20</div>',
    f'''<div style="height:60px;border-radius:16px;background:#FFC81E;display:flex;align-items:center;justify-content:center;font:600 26px/1 'Encode Sans';color:#14111F">4 and 10</div>
<div class="exp" style="color:#FFC81E">4 and 10 can both still be divided by 2. Divide by the GCD, 4, in one go.</div><div style="margin-top:14px">{go("Try a similar one")}</div>''', 2)))
S.append(scr('v5-f', '6 · Press to reveal: rows on the card, buttons in the sheet', screen5('I do · step 8', f'''<div style="font:600 52px/1 Encode Sans">12 : 18</div>
<div style="margin-top:22px;font:600 21px/1.3 Encode Sans">GCD of 12 and 18 is 6</div><div style="font:500 16px/1.4 'Shantell Sans';color:#027A3B;margin-top:4px">6 is the biggest number that divides both.</div>
<div style="margin-top:16px;font:600 21px/1.3 Encode Sans">12 ÷ 6 = 2 &nbsp;&nbsp; 18 ÷ 6 = 3</div>''',
    f'''<div class="ins5">Press the buttons to simplify 12 : 18</div><div style="display:flex;flex-direction:column;gap:8px">
<div class="opt5" style="background:transparent;box-shadow:inset 0 0 0 1.5px #3a3648;color:#9a97aa;gap:8px">Find the GCD {TICK('#05BE55',15)}</div>
<div class="opt5" style="background:transparent;box-shadow:inset 0 0 0 1.5px #3a3648;color:#9a97aa;gap:8px">Divide both parts {TICK('#05BE55',15)}</div>
<div class="opt5" style="background:#fff;color:#14111F;font-family:'Encode Sans';font-weight:600">Answer</div></div>''', 3)))

open('/tmp/gc/v5.html', 'w').write(page(CSS5, ''.join(S), 'Round 5'))
print(len(S))
