import math, re, os

INK = "#14111F"; G = "#05BE55"; GD = "#027A3B"; Y = "#FFC81E"

LOGO = open('/home/user/EduVibe-Ke/frontend/src/pages/landing/gradia/art/logo-light.svg').read()
LOGO = re.sub(r'<\?xml[^>]*>', '', LOGO)

LOGO_D = LOGO.replace('#14111F','#FFFFFF')
def logo(h=22, dark=False):
    return (LOGO_D if dark else LOGO).replace('<svg ', f'<svg style="height:{h}px;width:auto;display:block" ', 1)

BASE_CSS = """
@import url('fonts/fonts.css');
*{box-sizing:border-box;margin:0;padding:0}
body{background:#d9d7df;font-family:Lexend,system-ui,sans-serif;color:#14111F;-webkit-font-smoothing:antialiased}
.sheet{display:flex;flex-wrap:wrap;gap:40px;padding:40px}
.screen{width:390px;height:844px;position:relative;overflow:hidden;display:flex;flex-direction:column;flex:none}
.sb{height:50px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 30px 0 34px;font:600 15px/1 'Encode Sans',Lexend;position:relative;z-index:5}
.sb i{display:flex;gap:5px;align-items:center}
.sb i b{display:block;width:17px;height:11px;border-radius:3px;border:1.5px solid currentColor;position:relative}
.sb i b:after{content:'';position:absolute;inset:1.5px;right:4px;background:currentColor;border-radius:1px}
.sb i s{display:block;width:16px;height:10px;background:linear-gradient(90deg,currentColor 0 3px,transparent 3px 4.5px,currentColor 4.5px 7.5px,transparent 7.5px 9px,currentColor 9px 12px,transparent 12px 13.5px,currentColor 13.5px);clip-path:polygon(0 100%,100% 0,100% 100%)}
.h{font-family:'Encode Sans',Lexend;font-weight:600;letter-spacing:-.015em}
.hand{font-family:Caveat,cursive;font-weight:700}
.home-ind{position:absolute;bottom:8px;left:50%;width:134px;height:5px;border-radius:9px;background:currentColor;opacity:.85;transform:translateX(-50%);z-index:6}
.label{position:absolute;top:-30px;left:0;font:600 15px/1 Lexend;color:#14111F}
"""

def status(color=INK, time="9:41"):
    return f'<div class="sb" style="color:{color}"><span>{time}</span><i><s></s><b></b></i></div>'

def arrow(c=INK, w=20):
    return f'<svg width="{w}" height="{w}" viewBox="0 0 20 20" fill="none"><path d="M4 10h11M10.5 5l5 5-5 5" stroke="{c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

# ---------- isometric cubes ----------
def iso(x, y, z, s, ox, oy):
    # grid coords -> screen
    sx = ox + (x - y) * s * 0.866
    sy = oy + (x + y) * s * 0.5 - z * s
    return sx, sy

def cube_faces(x, y, z, s, ox, oy):
    p = lambda a, b, c: iso(a, b, c, s, ox, oy)
    top = [p(x, y, z+1), p(x+1, y, z+1), p(x+1, y+1, z+1), p(x, y+1, z+1)]
    left = [p(x, y+1, z), p(x+1, y+1, z), p(x+1, y+1, z+1), p(x, y+1, z+1)]
    right = [p(x+1, y, z), p(x+1, y+1, z), p(x+1, y+1, z+1), p(x+1, y, z+1)]
    return top, left, right

def poly(pts, fill, stroke, sw, extra=''):
    d = ' '.join(f'{a:.1f},{b:.1f}' for a, b in pts)
    return f'<polygon points="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'

STATE = {
    'sketch': dict(top='none', left='none', right='none', stroke='#8f8c9c', sw=1.1, dash='stroke-dasharray="3 3"'),
    'ink': dict(top='#FFFFFF', left='#F1F0F5', right='#DCDAE4', stroke=INK, sw=1.4, dash=''),
    'colour': dict(top='#5BEA9A', left=G, right=GD, stroke=INK, sw=1.4, dash=''),
    'gold': dict(top='#FFE07A', left=Y, right='#D9A200', stroke=INK, sw=1.4, dash=''),
}

def cube_block(n, s, ox, oy, state='colour', highlight=None, shadow=True, gap=0):
    st = STATE[state]
    out = []
    if shadow and state != 'sketch':
        # cast shadow to lower right (light from upper left)
        a = iso(0, 0, 0, s, ox, oy); b = iso(n, 0, 0, s, ox, oy); c = iso(n, n, 0, s, ox, oy); d = iso(0, n, 0, s, ox, oy)
        sh = [(a[0]+n*s*0.35, a[1]+n*s*0.12), (b[0]+n*s*0.55, b[1]+n*s*0.2), (c[0]+n*s*0.55, c[1]+n*s*0.2), (d[0]+n*s*0.1, d[1]+n*s*0.05)]
        out.append(poly(sh, 'rgba(20,17,31,.16)', 'none', 0, 'filter="url(#blur)"'))
    cells = [(x, y, z) for z in range(n) for y in range(n) for x in range(n)]
    cells.sort(key=lambda c: (c[0] + c[1], c[2]))
    for (x, y, z) in cells:
        t, l, r = cube_faces(x, y, z, s, ox, oy)
        hl = highlight and (x, y, z) in highlight
        stt = STATE['gold'] if hl else st
        out.append(poly(l, stt['left'], stt['stroke'], stt['sw'], stt['dash']))
        out.append(poly(r, stt['right'], stt['stroke'], stt['sw'], stt['dash']))
        out.append(poly(t, stt['top'], stt['stroke'], stt['sw'], stt['dash']))
    return ''.join(out)

DEFS = '<defs><filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>'

def cube_svg(n=2, s=34, state='colour', w=200, h=170, highlight=None):
    ox = w/2; oy = h/2 - n*s*0.25 + n*s*0.5 - n*s*0.5 + 10
    # centre: top vertex at oy - n*s ; bottom at oy + n*s
    oy = h/2 - (n*s*1.0 - n*s*1.0)/2
    oy = (h - 2*n*s)/2 + n*s - 2
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="A cube built from {n**3} small cubes">{DEFS}{cube_block(n, s, ox, oy, state, highlight)}</svg>'

# ---------- chapati (fractions) ----------
def chapati_svg(parts=4, filled=3, w=200, h=150, state='colour'):
    cx, cy, r = w/2, h/2-4, min(w, h)/2 - 18
    out = [DEFS]
    if state != 'sketch':
        out.append(f'<ellipse cx="{cx+10}" cy="{cy+r*0.55+10}" rx="{r*1.02}" ry="{r*0.42}" fill="rgba(20,17,31,.16)" filter="url(#blur)"/>')
    ry = r*0.62
    if state == 'sketch':
        out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{ry}" fill="none" stroke="#8f8c9c" stroke-width="1.1" stroke-dasharray="3 3"/>')
    else:
        out.append(f'<ellipse cx="{cx}" cy="{cy+7}" rx="{r}" ry="{ry}" fill="#B9742E" stroke="{INK}" stroke-width="1.4"/>')
        out.append(f'<rect x="{cx-r}" y="{cy}" width="{2*r}" height="7" fill="#B9742E"/>')
        out.append(f'<path d="M{cx-r},{cy} v7 M{cx+r},{cy} v7" stroke="{INK}" stroke-width="1.4"/>')
    for i in range(parts):
        a0 = -math.pi/2 + i*2*math.pi/parts; a1 = a0 + 2*math.pi/parts
        p0 = (cx + r*math.cos(a0), cy + ry*math.sin(a0)); p1 = (cx + r*math.cos(a1), cy + ry*math.sin(a1))
        if state == 'sketch':
            fill = 'none'; stroke = '#8f8c9c'; extra = 'stroke-dasharray="3 3"'
        else:
            fill = '#F2C37A' if i < filled else '#FBEBD0'; stroke = INK; extra = ''
        out.append(f'<path d="M{cx},{cy} L{p0[0]:.1f},{p0[1]:.1f} A{r},{ry} 0 0 1 {p1[0]:.1f},{p1[1]:.1f} Z" fill="{fill}" stroke="{stroke}" stroke-width="1.3" stroke-linejoin="round" {extra}/>')
    if state != 'sketch':
        for (dx, dy) in [(-30, -8), (18, -18), (26, 14), (-12, 18), (-44, 10), (40, -4)]:
            out.append(f'<ellipse cx="{cx+dx}" cy="{cy+dy}" rx="5" ry="2.4" fill="#C98F45" opacity=".55"/>')
        out.append(f'<ellipse cx="{cx-r*0.35}" cy="{cy-ry*0.45}" rx="{r*0.35}" ry="{ry*0.18}" fill="#fff" opacity=".25"/>')
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="A chapati cut into {parts} parts">{"".join(out)}</svg>'

# ---------- square tiles (square roots / area) ----------
def tiles_svg(n=3, w=200, h=150, state='colour'):
    s = 26
    out = [DEFS]
    ox, oy = w/2, h/2 - n*s*0.5 + 6
    if state != 'sketch':
        a = iso(0, 0, 0, s, ox, oy); c = iso(n, n, 0, s, ox, oy)
    for y in range(n):
        for x in range(n):
            t = [iso(x, y, 0, s, ox, oy), iso(x+1, y, 0, s, ox, oy), iso(x+1, y+1, 0, s, ox, oy), iso(x, y+1, 0, s, ox, oy)]
            if state == 'sketch':
                out.append(poly(t, 'none', '#8f8c9c', 1.1, 'stroke-dasharray="3 3"'))
            else:
                f = '#FFE07A' if (x + y) % 2 == 0 else '#FFD24A'
                out.append(poly(t, f, INK, 1.3))
    if state != 'sketch':
        l = [iso(0, n, 0, s, ox, oy), iso(n, n, 0, s, ox, oy), iso(n, n, -0.3, s, ox, oy), iso(0, n, -0.3, s, ox, oy)]
        r = [iso(n, 0, 0, s, ox, oy), iso(n, n, 0, s, ox, oy), iso(n, n, -0.3, s, ox, oy), iso(n, 0, -0.3, s, ox, oy)]
        out.insert(1, poly(l, '#D9A200', INK, 1.3)); out.insert(1, poly(r, '#B88900', INK, 1.3))
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="A square made of {n*n} tiles">{"".join(out)}</svg>'

def page(css, body, title):
    return f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><style>{BASE_CSS}{css}</style></head><body><div class="sheet">{body}</div></body></html>'

def logo_mark(h=24):
    return LOGO.replace('viewBox="0.00 0.00 251.74 60.00"','viewBox="0 0 50 60"').replace('<svg ', f'<svg style="height:{h}px;width:auto;display:block" ', 1)

# ---------- origami bat-eared fox (concept 3 character) ----------
def fox_svg(w=200, pose='sit', paper='#FFFFFF', accent='#FFC81E', fold=None):
    L = paper; M = '#E2E0EA'; D = '#C2BFCE'; E = '#14111F'
    sw = 1.6
    def P(pts, f, extra=''):
        return f'<polygon points="{" ".join(f"{x},{y}" for x,y in pts)}" fill="{f}" stroke="{E}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'
    head_rot = {'sit': 0, 'tilt': -12, 'up': 6, 'down': 10}[pose]
    ears = {'sit': (0, 0), 'tilt': (-6, 4), 'up': (-4, -4), 'down': (14, 10)}[pose]
    body = ''.join([
        P([(146,168),(188,120),(182,150),(170,182),(140,184)], M),          # tail
        P([(170,140),(188,120),(182,150)], accent),                         # tail tip fold
        P([(96,100),(132,110),(152,170),(104,152)], M),                     # back
        P([(104,152),(152,170),(148,184),(80,184),(80,172)], D),            # haunch
        P([(70,98),(96,100),(104,152),(80,172),(66,132)], L),               # chest
        P([(74,168),(78,186),(92,186),(90,158)], L),                        # front leg
    ])
    if fold:
        body += P([(70,98),(96,100),(84,124)], fold)
    ex, ey = ears
    head = ''.join([
        P([(66,76),(40+ex,30+ey),(86,64)], M),                              # far ear
        P([(68,70),(50+ex,38+ey),(80,65)], accent, 'stroke-width="0"'),
        P([(82,70),(118+ex,22+ey),(106,84)], L),                            # near ear
        P([(90,71),(112+ex,32+ey),(102,79)], accent),
        P([(36,94),(78,70),(70,98)], L),                                    # face top
        P([(78,70),(102,80),(96,100),(70,98)], M),                          # cheek
        P([(36,94),(70,98),(62,110)], D),                                   # jaw
        f'<path d="M60 86 q6 -6 13 -1 q-6 5 -13 1z" fill="{E}"/><circle cx="68" cy="84.6" r="1.3" fill="#fff"/>' if pose != 'up' else f'<path d="M60 86 q6 4 12 -1" stroke="{E}" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
        f'<circle cx="37" cy="94" r="3.2" fill="{E}"/>',
    ])
    shadow = f'<ellipse cx="120" cy="188" rx="66" ry="6" fill="rgba(20,17,31,.14)"/>'
    return (f'<svg width="{w}" height="{w}" viewBox="15 0 185 195" role="img" aria-label="An origami bat-eared fox">'
            f'{shadow}{body}<g transform="rotate({head_rot} 84 96) translate(84 100) scale(1.18) translate(-84 -100)">{head}</g></svg>')
