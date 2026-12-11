// ABC article: live calculator and "On this page" highlighting. Plain JavaScript, no imports.
(function () {
  const $ = (id) => document.getElementById(id);
  const money = (x) => (x < 0 ? '−$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-US');

  // Crestline Pumps, as in the worked example.
  const S = { units: 10000, mh: 20000, setups: 20, insp: 100, price: 110, direct: 50 };
  const C = { units: 1000, mh: 4000, price: 220, direct: 80 };
  const RATE = { setup: 3000, insp: 300, mh: 10 };

  const cSet = $('cSet'), cIns = $('cIns'), cMeth = $('cMeth');
  if (cSet && cIns && cMeth) {
    const clamp = (el) => Math.max(0, Math.min(Number(el.max) || 1e6, Math.round(Number(el.value) || 0)));
    const calc = () => {
      const cs = clamp(cSet), ci = clamp(cIns);
      const overhead = (S.setups + cs) * RATE.setup + (S.insp + ci) * RATE.insp + (S.mh + C.mh) * RATE.mh;
      const tradRate = overhead / (S.mh + C.mh);
      const sTrad = S.direct + (S.mh / S.units) * tradRate;
      const cTrad = C.direct + (C.mh / C.units) * tradRate;
      const sAbc = S.direct + (S.setups * RATE.setup + S.insp * RATE.insp + S.mh * RATE.mh) / S.units;
      const cAbc = C.direct + (cs * RATE.setup + ci * RATE.insp + C.mh * RATE.mh) / C.units;
      const abc = cMeth.value === 'abc';
      const sc = abc ? sAbc : sTrad, cc = abc ? cAbc : cTrad;
      $('oSC').textContent = money(sc);
      $('oCC').textContent = money(cc);
      $('oSP').textContent = money((S.price - sc) * S.units);
      $('oCP').textContent = money((C.price - cc) * C.units);
      $('oBar').style.width = Math.min(100, (cc / C.price) * 100) + '%';
      $('oBarL').textContent = `Custom cost is ${Math.round((cc / C.price) * 100)}% of its $220 price` + (cc > C.price ? ' (full bar = at or above price)' : '');
      const shift = (cAbc - cTrad) * C.units;
      const v = $('oV');
      if (!abc) {
        v.dataset.tone = 'warn';
        v.textContent = 'This is the traditional view: one machine-hour rate for everything. Switch to activity-based to see what each product really costs.';
      } else if (C.price - cAbc < 0) {
        v.dataset.tone = 'bad';
        v.textContent = `Custom loses ${money(cAbc - C.price)} on every unit.` +
          (shift > 0 ? ` A single machine-hour rate would hide ${money(shift)} of its setup and inspection cost inside Standard.` : '');
      } else {
        v.dataset.tone = 'good';
        v.textContent = `Custom earns ${money(C.price - cAbc)} a unit once it pays for its own setups and inspections.`;
      }
    };
    [cSet, cIns, cMeth].forEach((el) => el.addEventListener('input', calc));
    [cSet, cIns].forEach((el) => el.addEventListener('change', () => { el.value = clamp(el); calc(); }));
    calc();
  }

  // Highlight the section being read in the "On this page" box.
  const toc = $('pageToc');
  if (toc) {
    const links = [...toc.querySelectorAll('a')];
    const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    let ticking = false;
    const mark = () => {
      ticking = false;
      const line = innerHeight * 0.3;
      let cur = 0;
      targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= line) cur = i; });
      links.forEach((a, i) => a.setAttribute('aria-current', String(i === cur)));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }
})();
