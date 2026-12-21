// Builds index.html (served by GitHub Pages): the page, with the Hairline kernel, the cavity figure
// and the gate-sweep chart inlined, so the site is one file plus optional images.
// Run: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// The paper's fixed-wavelength gate sweep, every 5 V (V, A, R), from
// DMSchell/Gate-Tuneable-Critical-Coupling-Research, JOSA B/sim/rc_sweep.json.
const SWEEP = [
  [0, .9584, .0407], [5, .9576, .0414], [10, .9583, .0408], [15, .9605, .0386], [20, .9635, .0356],
  [25, .9672, .0318], [30, .9716, .0275], [35, .9764, .0226], [40, .9816, .0174], [45, .9868, .0121],
  [50, .9918, .0071], [55, .9959, .0029], [60, .9984, .0004], [62.3, .9987, .0001], [65, .9982, .0004],
  [70, .9941, .0044], [75, .9845, .0138], [80, .9679, .0303], [85, .9429, .0552], [90, .9083, .0896],
  [95, .8639, .1338], [100, .8105, .187], [105, .7499, .2473], [110, .6849, .3122], [115, .6185, .3784],
  [120, .5537, .4432], [125, .4926, .5042], [130, .437, .5599], [135, .3875, .6094], [140, .3443, .6526],
  [145, .3071, .6898], [150, .2754, .7216], [155, .2486, .7485], [160, .2259, .7713], [165, .2067, .7906],
  [170, .1904, .8069], [175, .1766, .8208], [180, .1648, .8327],
];

function chart() {
  const w = 640, h = 260, l = 36, r = 8, t = 12, b = 28;
  const x = (v) => l + (v / 180) * (w - l - r), y = (a) => t + (1 - a) * (h - t - b);
  const f = (n) => n.toFixed(1);
  const line = (i) => "M" + SWEEP.map((p) => `${f(x(p[0]))},${f(y(p[i]))}`).join("L");
  const grid = [0, 0.25, 0.5, 0.75, 1].map((a) => `<line x1="${l}" x2="${w - r}" y1="${f(y(a))}" y2="${f(y(a))}"/>`).join("");
  const yl = [0, 0.5, 1].map((a) => `<text x="${l - 8}" y="${f(y(a) + 4)}" text-anchor="end">${a}</text>`).join("");
  const xl = [0, 30, 60, 90, 120, 150, 180].map((v) => `<text x="${f(x(v))}" y="${h - 8}" text-anchor="middle">${v}${v === 180 ? " V" : ""}</text>`).join("");
  const px = f(x(62.3)), py = f(y(0.9987));
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Absorption rises from 0.958 at 0 volts to a peak of 0.9987 at 62.3 volts, then falls to 0.165 at 180 volts, while reflection does the opposite.">
<g class="grid">${grid}</g><g class="axis">${yl}${xl}</g>
<path class="r" d="${line(2)}"/><path class="a" d="${line(1)}"/>
<g class="peak"><line x1="${px}" x2="${px}" y1="${py}" y2="${f(y(0.62))}"/><circle cx="${px}" cy="${py}" r="4"/><text x="${f(+px + 10)}" y="${f(y(0.6))}">A 0.9987 at 62.3 V</text></g>
</svg>`;
}

const html = read("./src/page.html")
  .replace("/*CHART*/", () => chart())
  .replace("/*KERNEL*/", () => read("./src/vendor/hairline-kernel.js"))
  .replace("/*FIGURE*/", () => read("./src/mesh.js"));
writeFileSync(new URL("./index.html", import.meta.url), html);
console.log("built index.html", (html.length / 1024).toFixed(0) + " KB");
