// The Ren signature page (src/pages/world/ren-signature.astro). Draws with ren-language.js from the polarity tables.
(function () {
  var L = window.RenLanguage, D = window.RENPOLARITIES, REALMS = ['Void', 'Spark', 'Flame', 'Star', 'Constellation', 'Galaxy'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = {
    polarities: ['Truth', 'Blade/Sword', 'Bonds', 'Heat', 'Redemption', 'Anger'],
    motive: { polarity: 'Truth', object: 'God', rank: 1 }, identity: { polarity: 'Blade/Sword', polarity2: 'Heat' },
    style: 'Separation', texture: 'Tranquil', cent: 'Filtration', real: 'Focused', expa: 'Replicating', realm: 0,
    // A Theridim has seven polarities of their own, an awakening Emotion drawn on the Motive polarity, and Emergence in the middle.
    theridim: false, emotion: 'Anger'
  };
  // A Theridim whose Motive or Identity polarity is Emergence: it stays in the six slots instead of the middle, on top of their seven.
  function emergeInside() {
    return state.theridim && [state.motive.polarity, state.identity.polarity, state.identity.polarity2].indexOf('Emergence') >= 0;
  }
  function count() { return state.theridim ? (emergeInside() ? 8 : 7) : 6; }
  // A polarity that can't be one of the regular ones: Emergence (unless a Theridim's Motive or Identity uses it), and for a Theridim the Emotion drawn over them.
  function apart(name) { return (name === 'Emergence' && !emergeInside()) || (state.theridim && name === state.emotion); }
  // Fills the list to the polarity count with ones it doesn't have yet.
  function fill(list) {
    list = list.filter(function (n) { return !apart(n); });
    D.polarities.forEach(function (p) { if (list.length < count() && list.indexOf(p.name) < 0 && !apart(p.name)) list.push(p.name); });
    return list.slice(0, count());
  }
  var fig = document.getElementById('fig'), bar = document.getElementById('bar');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var cats = [];
  D.polarities.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });

  // ---- toolbar ----
  var pols = document.getElementById('pols'), polsum = document.getElementById('polsum');
  function buildPols() {
    pols.innerHTML = '';
    state.polarities = fill(state.polarities.slice());
    for (var i = 0; i < count(); i++) {
      var sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Polarity ' + (i + 1));
      cats.forEach(function (c) {
        var og = document.createElement('optgroup'); og.label = c;
        D.polarities.forEach(function (p) { if (p.category === c) { var o = document.createElement('option'); o.value = p.name; o.textContent = p.name; og.appendChild(o); } });
        sel.appendChild(og);
      });
      sel.value = state.polarities[i];
      sel.dataset.i = i;
      sel.addEventListener('change', function (e) { state.polarities[+e.target.dataset.i] = e.target.value; fillRoles(); draw(true); });
      pols.appendChild(sel);
    }
    polsum.textContent = state.polarities.length + ' chosen';
    fillRoles();
  }
  var mpol = document.getElementById('mpol'), ipol = document.getElementById('ipol'), ipol2 = document.getElementById('ipol2'), mobj = document.getElementById('mobj');
  function fillRoles() {
    [mpol, ipol, ipol2].forEach(function (sel) {
      sel.innerHTML = '';
      state.polarities.forEach(function (nm) { var o = document.createElement('option'); o.value = nm; o.textContent = nm; sel.appendChild(o); });
    });
    if (state.polarities.indexOf(state.motive.polarity) < 0) state.motive.polarity = state.polarities[0];
    if (state.polarities.indexOf(state.identity.polarity) < 0) state.identity.polarity = state.polarities[1] || state.polarities[0];
    if (state.polarities.indexOf(state.identity.polarity2) < 0 || state.identity.polarity2 === state.identity.polarity) state.identity.polarity2 = state.polarities.filter(function (x) { return x !== state.identity.polarity; })[0];
    mpol.value = state.motive.polarity; ipol.value = state.identity.polarity; ipol2.value = state.identity.polarity2;
  }
  L.OBJECT_ORDER.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o; mobj.appendChild(op); });
  mobj.value = state.motive.object;
  mpol.addEventListener('change', function () { state.motive.polarity = mpol.value; draw(true); });
  ipol.addEventListener('change', function () { state.identity.polarity = ipol.value; fillRoles(); draw(true); });
  ipol2.addEventListener('change', function () { state.identity.polarity2 = ipol2.value; draw(true); });
  mobj.addEventListener('change', function () { state.motive.object = mobj.value; draw(true); });
  document.getElementById('rand').addEventListener('click', function () {
    var pick = [];
    while (pick.length < count()) { var c = D.polarities[Math.floor(Math.random() * D.polarities.length)].name; if (pick.indexOf(c) < 0 && !apart(c)) pick.push(c); }
    state.polarities = pick; buildPols(); draw(true);
  });
  function bindRadio(name, key) {
    Array.prototype.forEach.call(document.querySelectorAll('input[name=' + name + ']'), function (r) {
      r.addEventListener('change', function () { state[key] = r.value; draw(true); });
    });
  }
  var theridimBox = document.getElementById('theridim'), emoWrap = document.getElementById('emowrap'), emoSel = document.getElementById('emo');
  D.polarities.forEach(function (p) { if (p.category === 'Emotions') { var o = document.createElement('option'); o.value = p.name; o.textContent = p.name; emoSel.appendChild(o); } });
  function showTheridim() {
    theridimBox.checked = state.theridim;
    emoWrap.hidden = !state.theridim;
    emoSel.value = state.emotion;
  }
  theridimBox.addEventListener('change', function () { state.theridim = theridimBox.checked; showTheridim(); buildPols(); draw(true); });
  emoSel.addEventListener('change', function () { state.emotion = emoSel.value; buildPols(); draw(true); });
  bindRadio('style', 'style'); bindRadio('texture', 'texture'); bindRadio('cent', 'cent'); bindRadio('real', 'real'); bindRadio('expa', 'expa');
  // ---- the reader's own characters (saved in this browser, handed over by the page as the ren-characters event) ----
  var charWrap = document.getElementById('charwrap'), charSel = document.getElementById('char'), chars = [];
  function match(list, name) {
    var w = String(name || '').trim().toLowerCase(), k;
    for (k = 0; k < list.length; k++) if (String(list[k]).toLowerCase() === w) return list[k];
    return null;
  }
  var known = D.polarities.map(function (p) { return p.name; });
  function useCharacter(id) {
    var c = chars.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var pick = [];
    c.polarities.concat([c.motive.polarity, c.identity.polarity, c.identity.polarity2]).forEach(function (n) {
      var m = match(known, n);
      if (m && pick.indexOf(m) < 0) pick.push(m);
    });
    state.theridim = !!c.emergence;
    if (c.emotion) state.emotion = match(known, c.emotion) || state.emotion;
    showTheridim();
    // Set before filling, since an Emergence Motive or Identity decides whether Emergence stays among the polarities.
    state.motive.polarity = match(known, c.motive.polarity) || '';
    state.identity.polarity = match(known, c.identity.polarity) || '';
    state.identity.polarity2 = match(known, c.identity.polarity2) || '';
    // A character still being made may have fewer polarities than the count. The rest are filled so the schema has its nodes.
    pick = fill(pick);
    state.polarities = pick;
    state.motive.polarity = match(pick, c.motive.polarity) || pick[0];
    // The Motive Objects table names rows with a gloss, "Self (Actualization, Survival, Ego, Autonomy)"; the schema is the first word.
    state.motive.object = match(L.OBJECT_ORDER, String(c.motive.object || '').replace(/\s*\(.*$/, '')) || state.motive.object;
    state.identity.polarity = match(pick, c.identity.polarity) || pick[1];
    state.identity.polarity2 = match(pick, c.identity.polarity2) || pick.filter(function (n) { return n !== state.identity.polarity; })[0];
    var tex = match(['Tranquil', 'Volatile', 'Rampant'], c.texture);
    if (tex) {
      state.texture = tex;
      Array.prototype.forEach.call(document.querySelectorAll('input[name=texture]'), function (r) { r.checked = r.value === tex; });
    }
    mobj.value = state.motive.object;
    buildPols(); draw(true);
  }
  function listCharacters(list) {
    chars = list || [];
    var keep = charSel.value;
    charSel.innerHTML = '<option value="">Choose one</option>';
    chars.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.name; charSel.appendChild(o); });
    charSel.value = chars.some(function (c) { return c.id === keep; }) ? keep : '';
    charWrap.hidden = !chars.length;
    // Keep the drawing in step when the chosen character changes in another tab or on the sheet.
    if (charSel.value) useCharacter(charSel.value);
  }
  charSel.addEventListener('change', function () { if (charSel.value) useCharacter(charSel.value); });
  window.addEventListener('ren-characters', function (e) { listCharacters(e.detail); });

  // The toolbar wraps, so the layout measures it.
  var stageEl = document.querySelector('.stage'), stepsEl = document.getElementById('steps');
  function measureBar() {
    var root = document.documentElement.style;
    root.setProperty('--barh', bar.offsetHeight + 'px');
    // The page does not scroll, so the stage and the text column take whatever the window has left under the toolbar.
    root.setProperty('--stageh', Math.max(240, window.innerHeight - bar.getBoundingClientRect().bottom) + 'px');
    root.setProperty('--stepsh', Math.max(160, window.innerHeight - stepsEl.getBoundingClientRect().top) + 'px');
  }
  // Nothing scrolls the page to redraw it, so the toolbar reports its own height changes (wrapping, late fonts).
  if (window.ResizeObserver) new ResizeObserver(measureBar).observe(bar);

  // ---- Realm track ----
  // The text column is the only thing that scrolls. Its position sets the Realm, and the wheel or a drag over the diagram scrolls it.
  var track = document.getElementById('track'), meter = document.getElementById('meter');
  REALMS.forEach(function (nm, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.innerHTML = '<small>Realm ' + i + '</small>' + nm;
    b.addEventListener('click', function () { scrollToRealm(i); });
    track.appendChild(b);
  });
  // The line in the text column where a step counts as centered: its middle.
  function readLine() { return stepsEl.clientHeight / 2; }
  function centers() {
    return steps.map(function (s) { return s.offsetTop + s.offsetHeight / 2; });
  }
  function scrollToRealm(r) {
    var c = centers(), k = Math.max(0, Math.min(5, Math.floor(r))), f = Math.max(0, Math.min(1, r - k));
    var y = c[k] + (k < 5 ? (c[k + 1] - c[k]) * f : 0);
    stepsEl.scrollTo({ top: y - readLine(), behavior: reduce ? 'auto' : 'smooth' });
  }
  function realmFromScroll() {
    var c = centers(), vc = stepsEl.scrollTop + readLine();
    if (vc <= c[0]) return 0;
    if (vc >= c[5]) return 5;
    for (var k = 0; k < 5; k++) if (vc < c[k + 1]) return k + (vc - c[k]) / (c[k + 1] - c[k]);
    return 5;
  }
  stepsEl.addEventListener('scroll', function () { dirty = true; requestAnimationFrame(function () { draw(); }); }, { passive: true });
  // Over the diagram, the wheel and a drag scroll the text column.
  stageEl.addEventListener('wheel', function (e) {
    e.preventDefault();
    stepsEl.scrollTop += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
  }, { passive: false });
  var lastY = null;
  stageEl.addEventListener('touchstart', function (e) { lastY = e.touches[0].clientY; }, { passive: true });
  stageEl.addEventListener('touchmove', function (e) {
    if (lastY === null) return;
    var y = e.touches[0].clientY;
    stepsEl.scrollTop += lastY - y;
    lastY = y;
  }, { passive: true });
  stageEl.addEventListener('touchend', function () { lastY = null; });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, select, textarea, button, summary')) return;
    var k = e.key, r = realmFromScroll();
    if (k === 'ArrowDown' || k === 'PageDown') { e.preventDefault(); scrollToRealm(Math.floor(r + 1e-6) + 1); }
    else if (k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); scrollToRealm(Math.ceil(r - 1e-6) - 1); }
  });

  // ---- captions that follow the toolbar ----
  var dyn = {
    style: {
      Collision: 'Collision: an arrowhead on each side of the middle of a link, each pointing at the other.',
      Harmonization: 'Harmonization: a short line on either side of each link.',
      Separation: 'Separation: two short lines through each link.'
    },
    tex: {
      Tranquil: 'Tranquil: the boundary is a circle.',
      Volatile: 'Volatile: the boundary is a hexagon.',
      Rampant: 'Rampant: the boundary is a six-point star with convex sides.'
    },
    cent: {
      Filtration: 'Filtration: three arcs outside the boundary, with their ends jutting outward, at the top, lower right, and lower left.',
      Condensation: 'Condensation: six chevrons around the signature, each pointing inward.',
      Gathering: 'Gathering: twelve short arcs around the signature, each spiraling inward.'
    },
    real: {
      Focused: 'Focused: the Realization grants Focused as a permanent secondary awareness state. A 3-point star sits on each link between copies.',
      Projected: 'Projected: the Realization grants Projected as a permanent secondary awareness state. A triangle sits on each link between copies.',
      Suppressed: 'Suppressed: the Realization grants Suppressed as a permanent secondary awareness state. A hexagon sits on each link between copies.'
    },
    expa: {
      Replicating: 'Replicating: one produces more constellations to create their galaxy. A square sits on each link between copies.',
      Connection: 'Connection: the constellation interacts with the connections one has. A 4-point star sits on each link between copies.',
      Pressurizing: 'Pressurizing: one pulls their constellation in. An octagon sits on each link between copies.'
    }
  };

  buildPols();
  var dirty = true;
  function draw(force) {
    var r = realmFromScroll();
    if (!force && !dirty && Math.abs(r - state.realm) < 0.001) return;
    dirty = false; state.realm = r;
    measureBar();
    fig.innerHTML = L.render({ polarities: state.polarities, motive: state.motive, identity: state.identity, style: state.style, texture: state.texture,
      centralization: state.cent, realization: state.real, expansion: state.expa, realm: r,
      emotion: state.theridim ? state.emotion : '', emergence: state.theridim });
    var near = Math.round(r);
    steps.forEach(function (s, i) { s.classList.toggle('on', i === near); });
    Array.prototype.forEach.call(track.querySelectorAll('button'), function (b, i) { b.setAttribute('aria-current', i === near ? 'true' : 'false'); });
    meter.style.width = (r / 5 * 100) + '%';
    document.getElementById('dyn-layout').textContent = state.motive.object + ': ' + L.SCHEMAS[state.motive.object].note +
      (state.theridim ? (emergeInside() ? ' Theridim: Emergence is a Motive or Identity polarity here, so it keeps its place among the six.' : ' Theridim: Emergence sits in the middle, linked to every polarity.') + ' The awakening Emotion is the small figure layered over every polarity, and any polarity past the sixth wraps the outer boundary.' : '');
    document.getElementById('dyn-rank').textContent = 'One ring around ' + state.motive.polarity + '.';
    document.getElementById('dyn-style').textContent = dyn.style[state.style];
    document.getElementById('dyn-tex').textContent = dyn.tex[state.texture];
    document.getElementById('dyn-cent').textContent = dyn.cent[state.cent];
    document.getElementById('dyn-real').textContent = dyn.real[state.real];
    document.getElementById('dyn-expa').textContent = dyn.expa[state.expa];
  }
  window.addEventListener('resize', function () { draw(true); });
  draw(true);
  window.__setRealm = function (r) { scrollToRealm(r); };
})();
