import { ALL_CAREERS as CAREER_AVATARS } from '../../../frontend/src/components/avatars/careers'
import { readFileSync, writeFileSync } from 'fs'
let u = 0
const svg = (a: any) => a.draw('r' + u++ + '_')
const A = CAREER_AVATARS
const gal = A.map(a => `<div class="it"><div class="tile">${svg(a)}</div><p class="h">${a.id}</p></div>`).join('')
const row = A.filter((_, i) => i % 2 === 0).map(a => `<div class="p"><div class="tile">${svg(a)}</div><span class="nm">${a.id}</span></div>`).join('')
const sizes = [96, 64, 40].map(s => `<div class="sz"><div class="line">${A.filter((_, i) => i % 2 === 1).map(a => `<div style="width:${s}px;height:${s}px">${svg(a)}</div>`).join('')}</div><small>${s} px</small></div>`).join('')
let h = readFileSync('tpl.html', 'utf8')
h = h.replace('@GAL@', gal).replace('@ROW@', row).replace('@SIZES@', sizes)
writeFileSync('index.html', h)
