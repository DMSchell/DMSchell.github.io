/**
 * Mesh: a programmable photonic processor. Waveguides run along a chip; a
 * rectangular mesh of Mach–Zehnder couplers bridges neighbouring pairs, each
 * with a heater whose height is its phase. Light enters at the top-left port
 * and each coupler either passes it straight (bar) or swaps it across (cross).
 * The waveguide segments the light runs through stand up at full stroke while
 * the rest stay low and dim, so the route reads
 * as a raised path from the input pad to one output pad.
 *
 * The pointer picks a coupler (tested on the rest plane, rule 01): its heater
 * lifts and flips state, its neighbours lift less, staggered by distance, and
 * the route re-forms to a new port. At rest the lit output pad holds the
 * bright stroke; a chosen heater takes it. The slider is the number of waveguides.
 */
const {
  Cam, facing, fit, prism, proj, rings, unproj, tween, tset, tval, tdone,
  mk, pointer, put, register, disposer, solid,
} = HL;

const PITCH = 14, COL = 28, HX = 4.5, LIFT = 9, HB = 1.6, HC = 3.4;
const WG = 0.6, LIT = 2.6, PAD_LO = 1.5, PAD_HI = 6;
const now = () => performance.now();

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const g = mk("g", {}, svg);
  let M = null, pick = null;

  function build(n) {
    g.replaceChildren();
    const cols = n, xc = (c) => c * COL, yr = (r) => r * PITCH;
    const wx0 = -COL + 6, wx1 = (cols - 1) * COL + COL - 6;
    const C = Cam(45, 0.5, 2.3 - n * 0.135);
    fit(C, [[wx0 - 16, -10, -4], [wx1 + 16, yr(n - 1) + 10, -4], [wx0 - 16, yr(n - 1) + 10, -4], [wx1 + 16, -10, -4], [xc(cols >> 1), yr(n >> 1), HC + LIFT]], 200, 170);
    const P = proj(C), front = facing(C);
    const part = (x0, y0, x1, y1, r, b, h0, extra) =>
      ({ ring: rings(x0, y0, x1, y1, r, b), tw: tween(h0), drawn: NaN, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ...extra });

    const [pr, pi] = rings(wx0 - 16, -10, wx1 + 16, yr(n - 1) + 10, 8, 2);
    put(solid(g), prism(P, front, pr, pi, -4, 0));

    const mzis = [], segs = [], outs = [], parts = [];
    // Couplers: column c bridges pairs (p, p+1) with p ≡ c (mod 2). Rest phases are a fixed program.
    for (let c = 0; c < cols; c++) for (let p = c % 2; p + 1 < n; p += 2) {
      const cross = (c * 3 + p * 5) % 7 < 4;
      mzis.push(part(xc(c) - HX, yr(p) - 2, xc(c) + HX, yr(p + 1) + 2, 2.5, 0.9, cross ? HC : HB, { c, p, cross }));
    }
    // Waveguide segments between columns, one per row: the route stands up out of these.
    for (let s = 0; s <= cols; s++) {
      segs[s] = [];
      const x0 = s === 0 ? wx0 : xc(s - 1) + HX, x1 = s === cols ? wx1 : xc(s) - HX;
      for (let r = 0; r < n; r++) segs[s][r] = part(x0, yr(r) - 1.3, x1, yr(r) + 1.3, 1.3, 0.5, WG);
    }
    // Grating-coupler pads at both ends of every waveguide; light always enters at row 0.
    for (let r = 0; r < n; r++) {
      parts.push(part(wx0 - 12, yr(r) - 4, wx0, yr(r) + 4, 2, 0.8, r === 0 ? PAD_HI : PAD_LO));
      outs[r] = part(wx1, yr(r) - 4, wx1 + 12, yr(r) + 4, 2, 0.8, PAD_LO);
    }
    parts.push(...mzis, ...outs, ...segs.flat());
    parts.sort((a, b) => a.cx + a.cy - (b.cx + b.cy));
    for (const q of parts) q.el = solid(g);
    M = { cols, C, P, front, mzis, segs, outs, parts };
  }

  /** The row the light is on in each segment, with coupler `flip` toggled. */
  function route(flip) {
    let r = 0;
    const rows = [r];
    for (let c = 0; c < M.cols; c++) {
      const m = M.mzis.find((k) => k.c === c && (k.p === r || k.p + 1 === r));
      if (m && m.cross !== (m === flip)) r = r === m.p ? m.p + 1 : m.p;
      rows.push(r);
    }
    return rows;
  }

  function retarget() {
    const t = now(), rows = route(pick), out = rows[rows.length - 1];
    for (const m of M.mzis) {
      const d = pick ? Math.abs(m.c - pick.c) + Math.abs(m.p - pick.p) / 2 : 0;
      const lift = pick ? LIFT * Math.max(0, 1 - d / 2.5) : 0;
      tset(m.tw, (m.cross !== (m === pick) ? HC : HB) + lift, t, d * 45);
      m.el.sil.classList.toggle("hi", m === pick);
    }
    // The route re-forms outward from the chosen coupler.
    const c0 = pick ? pick.c : 0;
    M.segs.forEach((col, s) => col.forEach((q, r) => {
      const lit = rows[s] === r;
      tset(q.tw, lit ? LIT : WG, t, Math.abs(s - c0) * 45);
      q.el.sil.classList.toggle("lo", !lit);
    }));
    M.outs.forEach((o, r) => {
      tset(o.tw, r === out ? PAD_HI : PAD_LO, t, Math.abs(M.cols - c0) * 45);
      o.el.sil.classList.toggle("hi", !pick && r === out);
    });
    read.textContent = pick ? `mzi ${pick.c}·${pick.p} ${pick.cross ? "bar" : "cross"} · out ${out + 1}` : "rest";
    B.wake();
  }

  function draw(t) {
    let moving = false;
    for (const q of M.parts) {
      const h = tval(q.tw, t);
      if (!tdone(q.tw, t)) moving = true;
      if (h === q.drawn) continue;
      q.drawn = h;
      put(q.el, prism(M.P, M.front, q.ring[0], q.ring[1], 0, h));
    }
    return moving;
  }

  build(Math.round(value));
  const B = register(stage, (dt, t) => draw(t));
  bag.add(B.unregister);
  retarget();
  draw(now());

  bag.add(pointer(stage, {
    move: (p) => {
      const [x, y] = unproj(M.C, p[0], p[1], HC);
      let best = null, bd = 13;
      for (const m of M.mzis) { const d = Math.hypot(m.cx - x, m.cy - y); if (d < bd) { bd = d; best = m; } }
      if (best !== pick) { pick = best; retarget(); }
    },
    leave: () => { if (pick) { pick = null; retarget(); } },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (n) => { pick = null; build(Math.round(n)); retarget(); draw(now()); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mesh",
  means: "A photonic processor: tune one coupler's heater and the light re-routes through the mesh to another port.",
  rules: [1, 2, 4, 5],
  range: [4, 6, 8],
  tour: [[150, 150], [215, 175], [265, 150], null],
  mount,
});
