/* POLY · LOFT · SKIN, checked by what must be true of them.

       node tools/check_loft.js          (always the test engine - host_test.html)

   Like check_taper.js these are statements, not pinned numbers:

     · a POLY that spells out a rectangle IS that rectangle - same weight as
       PLATE ... RECT - whichever way round its points were written, and
       whether they came on one row or were carried on with PT rows.
     · a LOFT through two equal sections is a prism; through two different
       ones it is exactly the TAPER of the two.
     · a section that lies on the straight line between its neighbours adds
       nothing: three stations weigh what two do. SMOOTH through sections
       that lie on a line is still that line.
     · a SKIN the whole way round is the loft minus the loft of its inner
       face - for a box, (B*H - (B-2t)(H-2t)) * L, by hand.
     · the panels of a skin add up to the whole skin: nothing is counted
       twice at a seam and nothing is left out.
     · thickness OUT weighs more than IN; a panel over half the stations
       weighs half.
     · RESAMPLE lets sections with different point counts run together.
     · a CUT on a skin panel takes away its share of the plate, measured on
       the developed face; one that misses takes nothing.
     · MAT gives a material its own density; one with no MAT row is steel.
     · the hinge columns of ASSY ... ADD turn the module about an axis through
       its reference point: along Z it is ROT.Z, and about a skew axis the
       corners land where arithmetic says. An ASSY built with DEF is placed only
       through its parent, so a tab riding on an aileron is one copy.
     · an OPEN loft runs through lines, not outlines; its skin is the line given
       a thickness, and it cannot be placed as a solid.
     · RIVET and BEAD are drawn and counted but weigh nothing; FLANGE takes out
       the hole of its flange diameter.

   And the rows that cannot mean anything are refused by row number.
*/
const { chromium } = require('playwright-core');
const fs = require('fs');
const SP = __dirname;
const LIB = f => {
  let p = SP + '/node_modules/three/build/three.min.js';
  if (f.includes('OrbitControls')) p = SP + '/node_modules/three/examples/js/controls/OrbitControls.js';
  if (f.includes('polybool')) p = SP + '/node_modules/polybooljs/dist/polybool.min.js';
  if (f.includes('exceljs')) p = SP + '/node_modules/exceljs/dist/exceljs.min.js';
  return fs.readFileSync(p, 'utf-8');
};

const L = 3000, B = 400, H = 200, T = 10, RHO = 7.85e-6;
const tail = (...m) => m.map(id => ['MODULE', 'md.a', id, 'o-', 0, 0, 0, 'YZ'])
  .concat([['MODULE', 'md.a', 'BASE', m[0], 'o'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']]);
const rect = (b, h) => [-b / 2, 0, b / 2, 0, b / 2, h, -b / 2, h];          // ccw, from bl
const HO = (id, b, h) => ['HOLE', id, 'POLY', 'o'].concat(rect(b, h));
const oct = r => { const o = []; for (let i = 0; i < 8; i++) o.push(r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)); return o; };
const sheet = (...rows) => [['COORD', 'ZUP']].concat(rows);
const box = [HO('s.a', B, H), HO('s.b', B, H), ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.b', L]];
const panels = [[1, 2], [2, 3], [3, 4], [4, 1]]
  .map((v, i) => ['SKIN', 'sk.' + i, 'AL', T, 'lf', '', '', v[0], v[1]]);

const CASES = {
  rectPlate: sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bc', B, H]).concat(
    [['MODULE', 'md.a', 'pl', 'bc', 0, 0, 0, 'YZ'], ['MODULE', 'md.a', 'BASE', 'pl', 'bc'],
     ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']]),
  polyCcw: sheet(['PLATE', 'pl', 'SM', 12, 'POLY', 'o'].concat(rect(B, H)), ...tail('pl')),
  polyCw:  sheet(['PLATE', 'pl', 'SM', 12, 'POLY', 'o', -B / 2, 0, -B / 2, H, B / 2, H, B / 2, 0], ...tail('pl')),
  polyPt:  sheet(['PLATE', 'pl', 'SM', 12, 'POLY', 'o', -B / 2, 0, B / 2, 0], ['PT', B / 2, H, -B / 2, H], ...tail('pl')),

  prism:   sheet(...box, ...tail('lf')),
  taper:   sheet(['PLATE', 's.a', 'SM', 1, 'RECT', 'bc', B, H], ['PLATE', 's.b', 'SM', 1, 'RECT', 'bc', B / 2, H / 2],
                 ['TAPER', 'tp', 's.a', 's.b', 'bc', 'bc', 'bc', L],
                 ['MODULE', 'md.a', 'tp', 'bc', 0, 0, 0, 'YZ'], ['MODULE', 'md.a', 'BASE', 'tp', 'bc'],
                 ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),
  loft2:   sheet(HO('s.a', B, H), HO('s.b', B / 2, H / 2), ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.b', L], ...tail('lf')),
  loft3:   sheet(HO('s.a', B, H), HO('s.m', B * 0.75, H * 0.75), HO('s.b', B / 2, H / 2),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.m', L / 2], ['LOFT', 'lf', 's.b', L], ...tail('lf')),
  smooth:  sheet(HO('s.a', B, H), HO('s.m', B * 0.75, H * 0.75), HO('s.b', B / 2, H / 2),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.m', L / 2], ['LOFT', 'lf', 's.b', L],
                 ['LOFT', 'lf', 'SMOOTH', 6], ...tail('lf')),
  bulge:   sheet(HO('s.a', B, H), HO('s.m', B * 1.5, H * 1.5), HO('s.b', B, H),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.m', L / 2], ['LOFT', 'lf', 's.b', L], ...tail('lf')),
  bulgeS:  sheet(HO('s.a', B, H), HO('s.m', B * 1.5, H * 1.5), HO('s.b', B, H),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.m', L / 2], ['LOFT', 'lf', 's.b', L],
                 ['LOFT', 'lf', 'SMOOTH', 8], ...tail('lf')),

  shell:   sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf'], ...tail('sk')),
  shellOut: sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf', '', '', '', '', 'OUT'], ...tail('sk')),
  panels:  sheet(...box, ...panels, ...tail('sk.0', 'sk.1', 'sk.2', 'sk.3')),
  onePanel: sheet(...box, panels[0], ...tail('sk.0')),
  halfLen: sheet(HO('s.a', B, H), HO('s.m', B, H), HO('s.b', B, H),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.m', L / 2], ['LOFT', 'lf', 's.b', L],
                 ['SKIN', 'sk', 'AL', T, 'lf', 0, L / 2], ...tail('sk')),
  resample: sheet(HO('s.a', B, H), ['HOLE', 's.b', 'POLY', 'o'].concat(oct(150)),
                 ['LOFT', 'lf', 's.a', 0, 'mc'], ['LOFT', 'lf', 's.b', L], ['LOFT', 'lf', 'RESAMPLE', 16], ...tail('lf')),

  /* a hole in a skin panel, and density by material */
  cutPanel: sheet(...box, panels[0], ['HOLE', 'ho', 'RECT', 'mc', 600, 100],
                 ['CUT', 'sk.0', L / 2, B / 2, 'ho'], ...tail('sk.0')),
  cutMiss:  sheet(...box, panels[0], ['HOLE', 'ho', 'RECT', 'mc', 600, 100],
                 ['CUT', 'sk.0', L / 2, B * 3, 'ho'], ...tail('sk.0')),
  cutRound: sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf'], ['HOLE', 'ho', 'CIRC', 'mc', 120],
                 ['CUT', 'sk', 500, B / 2, 'ho', 500, 0, 3], ...tail('sk')),
  matAl:    sheet(['MAT', 'AL', 2.78], ...box, ['SKIN', 'sk', 'AL', T, 'lf'], ...tail('sk')),
  matKg:    sheet(['MAT', 'AL', 2780], ...box, ['SKIN', 'sk', 'AL', T, 'lf'], ...tail('sk')),
  matOther: sheet(['MAT', 'TI', 4.43], ...box, ['SKIN', 'sk', 'AL', T, 'lf'], ...tail('sk')),

  /* a hinge on an ADD row: turn about an axis through the reference point */
  hingeZ:  sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 100, 50, 0, 0, 0, 0, 0, 0, 5, 90], ['END']),
  rotZ:    sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 100, 50, 0, 0, 0, 90], ['END']),
  hingeSkew: sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 100, 50, 0, 0, 0, 0, 1, 1, 0, 180], ['END']),
  hingeNoDir: sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 100, 50, 0, 0, 0, 0, 0, 0, 0, 30], ['END']),

  /* an ASSY that is only defined (DEF) is not placed itself: a tab that rides on
     an aileron is one copy, not two */
  hingeNest: sheet(['PLATE', 'pl.a', 'SM', 10, 'RECT', 'bl', 1000, 400], ['PLATE', 'pl.t', 'SM', 10, 'RECT', 'bl', 300, 150],
                 ['MODULE', 'md.a', 'pl.a', 'bl', 0, 0, 0, 'XY'], ['MODULE', 'md.a', 'BASE', 'pl.a', 'bl'],
                 ['MODULE', 'md.t', 'pl.t', 'bl', 0, 0, 0, 'XY'], ['MODULE', 'md.t', 'BASE', 'pl.t', 'bl'],
                 ['ASSY', 'as.ail', 'md.a', 'DEF', 0, 0, 0],
                 ['ASSY', 'as.ail', 'md.t', 'DEF', 350, 400, 0, 0, 0, 0, 1, 0, 0, 90],
                 ['ASSY', 'as.w', 'as.ail', 'ADD', 2000, 500, 300, 0, 0, 0, 1, 0, 0, 90], ['END']),

  /* an OPEN loft: sections are lines, and the skin is that line given a thickness */
  openSkin: sheet(['HOLE', 's.a', 'POLY', 'o', 0, H, 0, 0, B, 0], ['HOLE', 's.b', 'POLY', 'o', 0, H, 0, 0, B, 0],
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.b', L], ['LOFT', 'lf', 'OPEN'],
                 ['SKIN', 'sk', 'AL', T, 'lf'], ...tail('sk')),
  openSolid: sheet(['HOLE', 's.a', 'POLY', 'o', 0, H, 0, 0, B, 0], ['HOLE', 's.b', 'POLY', 'o', 0, H, 0, 0, B, 0],
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.b', L], ['LOFT', 'lf', 'OPEN'], ...tail('lf')),

  /* RIVET and BEAD are drawn, not weighed; FLANGE cuts its flange diameter */
  plain:    sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),
  rivets:   sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['RIVET', 'pl', 20, 20, 8, 40, 0, 9, 0, 40, 4],
                 ['BEAD', 'pl', 50, 100, 350, 100, 20, 6, 0, 30, 1, '-'],
                 ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),
  flange:   sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['FLANGE', 'pl', 100, 100, 60, 80, 10, 200, 0, 1],
                 ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),
  flangeCut: sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['HOLE', 'ho', 'CIRC', 'mc', 80],
                 ['CUT', 'pl', 100, 100, 'ho', 200, 0, 1],
                 ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),
  rivetSkin: sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf'], ['RIVET', 'sk', 50, 50, 10, 100, 0, 20, 0, 300, 3], ...tail('sk')),
  badRivet: sheet(...box, ['RIVET', 'lf', 50, 50, 10], ...tail('lf')),
  badFlange: sheet(['PLATE', 'pl', 'SM', 12, 'RECT', 'bl', B, H], ['FLANGE', 'pl', 100, 100, 80, 60, 10],
                 ['MODULE', 'md.a', 'pl', 'bl', 0, 0, 0, 'XY'],
                 ['MODULE', 'md.a', 'BASE', 'pl', 'bl'], ['ASSY', 'as.a', 'md.a', 'ADD', 0, 0, 0], ['END']),

  /* refused */
  badCount: sheet(HO('s.a', B, H), ['HOLE', 's.b', 'POLY', 'o'].concat(oct(150)),
                 ['LOFT', 'lf', 's.a', 0], ['LOFT', 'lf', 's.b', L], ...tail('lf')),
  badOne:   sheet(HO('s.a', B, H), ['LOFT', 'lf', 's.a', 0], ...tail('lf')),
  badOrder: sheet(...box, ['LOFT', 'lf', 's.a', L / 2], ...tail('lf')),
  badSta:   sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf', 0, 1234], ...tail('sk')),
  badV:     sheet(...box, ['SKIN', 'sk', 'AL', T, 'lf', '', '', 1, 9], ...tail('sk')),
  badLoft:  sheet(...box, ['SKIN', 'sk', 'AL', T, 'nope'], ...tail('lf')),
  badPt:    sheet(['PT', 1, 2, 3, 4], ...box, ...tail('lf')),
  badPoly:  sheet(['PLATE', 'pl', 'SM', 12, 'POLY', 'o', 0, 0, 100, 0], ...tail('pl')),
  cutLoft:  sheet(...box, ['HOLE', 'ho', 'CIRC', 'mc', 50], ['CUT', 'lf', 0, 100, 'ho'], ...tail('lf'))
};

let bad = 0, checks = 0;
const ok = (c, what, d) => {
  checks++;
  if (c) { console.log('  ok    ' + what); return; }
  bad++;
  console.log('  FAIL  ' + what + (d ? '  [' + d + ']' : ''));
};
const near = (a, b, t) => Math.abs(a - b) <= (t === undefined ? 0.002 : t);

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.route('**/{unpkg.com,cdnjs.cloudflare.com}/**', r =>
    r.fulfill({ contentType: 'application/javascript', body: LIB(r.request().url()) }));
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  page.on('dialog', async d => { await d.dismiss(); });
  await page.goto('file://' + SP + '/host_test.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);

  const R = {};
  console.log('case         placed  err            kg');
  for (const k of Object.keys(CASES)) {
    const b = await page.evaluate(async rows => {
      window.__b = null;
      const on = e => { if (e.data && e.data.plate3d === 'built') window.__b = e.data; };
      window.addEventListener('message', on);
      window.postMessage({ plate3d: 'rows', rows: rows, name: 'loft' }, '*');
      await new Promise(r => setTimeout(r, 1500));
      window.removeEventListener('message', on);
      const t = ((document.getElementById('pb-total') || {}).innerText || '').match(/([\d.]+) kg/);
      return { built: window.__b, kg: t ? +t[1] : -1,
               panel: ((document.getElementById('pb-result') || {}).innerText || '').replace(/\n/g, ' | ') };
    }, CASES[k]);
    let box3 = null;
    if (/^hinge|^rotZ/.test(k)) {
      box3 = await page.evaluate(async () => {
        const o = URL.createObjectURL.bind(URL);
        let got = null;
        URL.createObjectURL = bl => { got = bl; return o(bl); };
        plateBuilder.exportSTL();
        await new Promise(r => setTimeout(r, 400));
        URL.createObjectURL = o;
        if (!got) return null;
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        (await got.text()).split('\n').forEach(l => {
          const m = l.match(/vertex (\S+) (\S+) (\S+)/);
          if (m) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], +m[i + 1]); hi[i] = Math.max(hi[i], +m[i + 1]); }
        });
        return lo.concat(hi).map(v => Math.round(v * 100) / 100);
      });
    }
    R[k] = { kg: b.kg, panel: b.panel, box: box3, placed: b.built ? b.built.placed : -1,
             errors: b.built ? b.built.errors : -1 };
    console.log('  ' + k.padEnd(11) + String(R[k].placed).padStart(5) +
      String(R[k].errors).padStart(5) + String(R[k].kg).padStart(14));
  }
  console.log('');

  /* ---- POLY ---- */
  ok(R.polyCcw.errors === 0 && near(R.polyCcw.kg, R.rectPlate.kg),
     'a POLY that spells a rectangle weighs what PLATE RECT does', R.polyCcw.kg + ' vs ' + R.rectPlate.kg);
  ok(near(R.polyCw.kg, R.rectPlate.kg), 'written clockwise it is the same plate', String(R.polyCw.kg));
  ok(near(R.polyPt.kg, R.rectPlate.kg), 'carried on with a PT row it is the same plate', String(R.polyPt.kg));

  /* ---- LOFT ---- */
  ok(R.prism.errors === 0 && near(R.prism.kg, B * H * L * RHO),
     'a loft through two equal sections is a prism', R.prism.kg + ' vs ' + (B * H * L * RHO));
  ok(near(R.loft2.kg, R.taper.kg), 'a loft through two sections is exactly their TAPER',
     R.loft2.kg + ' vs ' + R.taper.kg);
  ok(near(R.loft3.kg, R.loft2.kg), 'a section on the straight line between its neighbours adds nothing',
     R.loft3.kg + ' vs ' + R.loft2.kg);
  ok(near(R.smooth.kg, R.loft2.kg, 0.01), 'SMOOTH through sections on a line is still that line',
     R.smooth.kg + ' vs ' + R.loft2.kg);
  ok(R.bulgeS.errors === 0 && R.bulgeS.kg > R.bulge.kg * 1.02,
     'SMOOTH through a bulge is fuller than straight lines through it', R.bulgeS.kg + ' vs ' + R.bulge.kg);
  ok(R.resample.errors === 0 && R.resample.placed === 1,
     'RESAMPLE lets a 4-point and an 8-point section run together', R.resample.panel.slice(0, 160));

  /* ---- SKIN ---- */
  const shellKg = (B * H - (B - 2 * T) * (H - 2 * T)) * L * RHO;
  ok(R.shell.errors === 0 && near(R.shell.kg, shellKg),
     'a skin the whole way round a box is outer minus inner, by hand', R.shell.kg + ' vs ' + shellKg.toFixed(3));
  ok(near(R.panels.kg, R.shell.kg), 'four panels add up to the whole skin', R.panels.kg + ' vs ' + R.shell.kg);
  ok(R.onePanel.kg > 0 && R.onePanel.kg < R.shell.kg, 'one panel is part of it', String(R.onePanel.kg));
  ok(R.shellOut.kg > R.shell.kg, 'thickness OUT weighs more than IN', R.shellOut.kg + ' vs ' + R.shell.kg);
  ok(near(R.halfLen.kg, R.shell.kg / 2), 'a skin over half the stations weighs half', R.halfLen.kg + ' vs ' + R.shell.kg / 2);

  /* ---- CUT on a skin ---- */
  ok(R.cutPanel.errors === 0 && near(R.cutPanel.kg, R.onePanel.kg * (1 - 600 * 100 / (L * B)), 0.01),
     'a hole in a flat panel takes away its share of the panel', R.cutPanel.kg + ' vs ' + R.onePanel.kg);
  ok(near(R.cutMiss.kg, R.onePanel.kg), 'a hole that misses the panel takes nothing', String(R.cutMiss.kg));
  ok(R.cutRound.errors === 0 && R.cutRound.kg < R.shell.kg &&
     near(R.shell.kg - R.cutRound.kg, 4 * Math.PI * 60 * 60 * T * RHO, 0.12),
     /* within 4%: a circle is a 32-gon, and on a face one cell wide the hole
        narrows towards the inner face with the mitred corners */
     'four round holes in a shell take about four discs of plate', (R.shell.kg - R.cutRound.kg).toFixed(3) +
     ' vs ' + (4 * Math.PI * 3600 * T * RHO).toFixed(3));

  /* ---- density ---- */
  ok(near(R.matAl.kg, R.shell.kg * 2.78 / 7.85), 'MAT gives a material its own density',
     R.matAl.kg + ' vs ' + (R.shell.kg * 2.78 / 7.85).toFixed(3));
  ok(near(R.matKg.kg, R.matAl.kg), 'written in kg/m3 it is the same density', String(R.matKg.kg));
  ok(near(R.matOther.kg, R.shell.kg), 'a material with no MAT row is still steel', String(R.matOther.kg));

  /* ---- hinge ---- */
  ok(R.hingeZ.box && R.rotZ.box && R.hingeZ.box.join() === R.rotZ.box.join(),
     'a hinge along Z is ROT.Z: the same box', R.hingeZ.box + ' vs ' + R.rotZ.box);
  /* half a turn about the diagonal (1,1,0) through the corner swaps x and y and turns it over */
  ok(R.hingeSkew.box && R.hingeSkew.box.join() === [100, 50, -6, 100 + H, 50 + B, 6].join(),
     'half a turn about a skew axis lands where it should', String(R.hingeSkew.box));
  ok(/hinge angle but no hinge direction/.test(R.hingeNoDir.panel),
     'a hinge angle with no direction is named', R.hingeNoDir.panel.slice(0, 160));

  /* ---- a tab on an aileron ---- */
  /* aileron up 90 about its front edge, tab a further 90 about the aileron's rear edge */
  ok(R.hingeNest.placed === 2 && R.hingeNest.box &&
     R.hingeNest.box.join() === [2000, 350, 300, 3000, 505, 705].join(),
     'an ASSY made with DEF is placed once, where its parent turns it', R.hingeNest.placed + ' · ' + R.hingeNest.box);

  /* ---- OPEN ---- */
  ok(R.openSkin.errors === 0 && near(R.openSkin.kg, (B + H - T) * T * L * RHO),
     'a skin on an OPEN loft is the line given a thickness', R.openSkin.kg + ' vs ' + ((B + H - T) * T * L * RHO).toFixed(3));
  ok(/OPEN loft/.test(R.openSolid.panel), 'refused: an OPEN loft placed as a solid', R.openSolid.panel.slice(0, 200));

  /* ---- RIVET · FLANGE · BEAD ---- */
  ok(R.rivets.errors === 0 && near(R.rivets.kg, R.plain.kg) && /rivets 50/.test(R.rivets.panel) && /beads 2/.test(R.rivets.panel),
     'rivets and beads are counted and weigh nothing', R.rivets.kg + ' · ' + R.rivets.panel.slice(0, 120));
  ok(R.flange.errors === 0 && near(R.flange.kg, R.flangeCut.kg) && R.flange.kg < R.plain.kg,
     'a FLANGE takes out the hole of its flange diameter', R.flange.kg + ' vs ' + R.flangeCut.kg);
  ok(R.rivetSkin.errors === 0 && near(R.rivetSkin.kg, R.shell.kg) && /rivets 84/.test(R.rivetSkin.panel),
     'rivets on a skin are placed on its developed face and weigh nothing', R.rivetSkin.kg + ' · ' + R.rivetSkin.panel.slice(0, 120));
  ok(/rivets go on a flat PLATE or a SKIN/.test(R.badRivet.panel), 'refused: rivets on a solid loft', R.badRivet.panel.slice(0, 200));
  ok(/must be larger than the open diameter/.test(R.badFlange.panel), 'refused: a flange smaller than its opening', R.badFlange.panel.slice(0, 200));

  /* ---- refusals ---- */
  [['badCount', /has 8 points and .* has 4/, 'sections with different point counts'],
   ['badOne', /runs through at least two/, 'a loft with one section'],
   ['badOrder', /does not come after the one before/, 'stations out of order'],
   ['badSta', /is not one of LF's stations/, 'a skin ending between stations'],
   ['badV', /numbered 1 to 4/, 'a point number that is not on the outline'],
   ['badLoft', /is not a LOFT that has been started/, 'a skin on a loft that does not exist'],
   ['badPt', /PT with no POLY above it/, 'a PT row with nothing to carry on'],
   ['badPoly', /POLY has 2 points/, 'an outline of two points'],
   ['cutLoft', /CUT LF .* is lofted/, 'a CUT aimed at a loft']]
  .forEach(e => ok(e[1].test(R[e[0]].panel), 'refused: ' + e[2], R[e[0]].panel.slice(0, 200)));

  ok(!errs.length, 'no script errors', errs.join(' ; '));
  console.log('\n' + (bad ? bad + ' of ' + checks + ' FAILED' : 'all ' + checks + ' checks pass'));
  await browser.close();
  process.exit(bad ? 1 : 0);
})();
