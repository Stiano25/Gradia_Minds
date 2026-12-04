import { CAREER_AVATARS } from '../../../frontend/src/components/avatars/careers'
import { readFileSync, writeFileSync } from 'fs'
let u = 0
const svg = (a: any) => a.draw('r' + u++ + '_')
const A = CAREER_AVATARS
const gal = A.map(a => `<div class="it"><div class="tile">${svg(a)}</div><p class="h">${a.label}</p></div>`).join('')
const row = A.slice(0, 12).map(a => `<div class="p"><div class="tile">${svg(a)}</div><span class="nm">${a.label}</span></div>`).join('')
const sizes = [96, 64, 40].map(s => `<div class="sz"><div class="line">${A.map(a => `<div style="width:${s}px;height:${s}px">${svg(a)}</div>`).join('')}</div><small>${s} px</small></div>`).join('')
let h = readFileSync('index.html', 'utf8')
h = h.replace(/<div class="gal" id="gal">.*?<\/div>\n?<h2>/s, `<div class="gal" id="gal">${gal}</div>\n<h2>`)
h = h.replace(/<div class="row" id="row">.*?<\/div><\/div>\n<h2>Small/s, `<div class="row" id="row">${row}</div></div>\n<h2>Small`)
h = h.replace(/<div class="sizes" id="sizes">.*?<\/div>\n<script/s, `<div class="sizes" id="sizes">${sizes}</div>\n<script`).replace(/<script src="bundle.js"><\/script>/, '')
writeFileSync('index.html', h)
