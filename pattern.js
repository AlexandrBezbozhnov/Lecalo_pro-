/* Лекало: чертёж комбинезона 1:1 в SVG.
   Построение повторяет макрос AutoCAD из приложения Лекало (2024): подпрограммы Kombinizon, Losini, Rucav.
   Все линии прямые. Числа — значения «лекало» (после формул), см.
   API: LecaloPattern.make({title, age, sleeve, rows:[{n, z, l}]}) -> Promise<{blob (SVG), W, H, notes}> */
(function () {
  const N = ["Обхват шеи","Обхват груди","Обхват талии","Обхват бедер","Обхват бедра в паху","Обхват колена",
    "Обхват щиколотки","Обхват подъема стопы","Обхват руки под мышкой","Длина плеча",
    "Ширина плеч","Ширина груди","Ширина спины","Высота от талии до подмышек",
    "Длина от талии до пола","Длина от талии до колена","Длина рукава","Дуга",
    "Высота сидения","Полудуга","Длина талии переда","Длина талии спинки","Обхват запястья"];
  const base = s => String(s || "").split("(")[0].trim().toLowerCase();
  const cm = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");

  function geometry(src) {
    const byName = {};
    for (const r of src.rows) byName[base(r.n)] = r;
    const c = {}, z = {}, notes = [];
    N.forEach((n, i) => { const r = byName[base(n)]; if (r && r.l != null && !isNaN(r.l)) { c[i] = r.l; z[i] = r.z; } });
    const need = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13, 14, 15, 16, 18];
    const miss = need.filter(i => c[i] == null).map(i => N[i]);
    if (miss.length) throw new Error("Не заполнены мерки: " + miss.join(", "));
    if (c[20] == null) { c[20] = c[13] + c[1]; notes.push(`Нет мерки «Длина талии переда» — взято ${cm(c[20])} см`); }
    if (c[22] == null) { c[22] = c[8]; notes.push(`Нет мерки «Обхват запястья» — низ рукава взят как у проймы (${cm(c[22])} см)`); }
    const age = src.age || "Малыш";
    const shoulderY = age === "Малыш" ? -2 : -3;
    const standart = age === "Юниорка" ? 11 : age === "Девочка" ? 9 : 7;
    const pieces = [];
    // Kombinizon — верх (половина), x от центра, y вверх
    {
      const L = [], T = [];
      const secondY = -(c[20] + 15);
      L.push([0, 0, 0, secondY]);
      const sixth = [c[0], 0];
      L.push([0, -2, ...sixth], [0, -5, ...sixth]);
      const seventh = [c[10], shoulderY]; L.push([...seventh, ...sixth]);
      const fifthY = -c[20] + c[13];
      const ninth = [c[1], fifthY]; L.push([0, fifthY, ...ninth]);
      const fifteenY = -c[13] / 2;
      const eleventh = [c[11], fifteenY]; L.push([0, fifteenY, ...eleventh]);
      const thirdY = -c[20];
      const eighth = [c[2], thirdY]; L.push([0, thirdY, ...eighth]);
      const fourthY = thirdY - 15;
      const tenth = [c[3], fourthY]; L.push([...tenth, 0, fourthY]);
      [[seventh, eleventh], [eleventh, ninth], [ninth, eighth], [eighth, tenth]].forEach(([a, b]) => L.push([...a, ...b]));
      T.push([c[0], 0, "шея"], [c[10], shoulderY, "плечо"], [c[11], fifteenY, "шир. груди"], [c[1], fifthY, "грудь"],
        [c[2], thirdY, "талия"], [c[3], fourthY, "бёдра"]);
      pieces.push(["Комбинезон (верх)", L, T]);
    }
    // Losini — брючина, центр x=0
    {
      const L = [], T = [];
      const sY = -c[14];
      L.push([0, 0, 0, sY - 8], [-c[2], 0, c[2], 0]);
      const n9 = [-(c[4] + 2), -c[18]], n10 = [c[4] - 2, -c[18]]; L.push([...n9, ...n10]);
      const n7 = [-c[5], -c[15]], n8 = [c[5], -c[15]]; L.push([...n7, ...n8]);
      const n5 = [-c[6], sY], n6 = [c[6], sY]; L.push([...n5, ...n6]);
      const n13 = [-c[7], sY - 8], n14 = [c[7], sY - 8]; L.push([...n13, ...n14]);
      [[n9, n7], [n7, n5], [n6, n8], [n8, n10], [n5, n13], [n6, n14], [[-c[2], 0], n9], [n10, [c[2], 0]]].forEach(([a, b]) => L.push([...a, ...b]));
      T.push([c[2], 0, "талия"], [n10[0], n10[1], "сидение"], [c[5], -c[15], "колено"], [c[6], sY, "щиколотка"], [c[7], sY - 8, "подъём"]);
      pieces.push(["Брючина", L, T]);
    }
    // Rucav — рукав
    {
      const L = [], T = [];
      const s2 = -(c[16] - standart), top = [0, standart];
      L.push([...top, 0, s2]);
      const r5 = [-c[8], 0], r6 = [c[8], 0]; L.push([...r5, ...r6]);
      const r7 = [-c[22], s2], r8 = [c[22], s2]; L.push([...r7, ...r8]);
      [[top, r5], [top, r6], [r5, r7], [r6, r8]].forEach(([a, b]) => L.push([...a, ...b]));
      T.push([c[8], 0, "пройма"], [c[22], s2, "низ рукава"]);
      pieces.push(["Рукав", L, T]);
    }
    return { pieces, c, z, notes };
  }

  // Примитивы в см, y вниз: lines [x1,y1,x2,y2,color,width], texts {x,y,s,size,color,angle,align,bold}
  function layout(src) {
    const { pieces, c, z, notes } = geometry(src);
    const GAP = 10, MAR = 7, HEAD = 7, FOOT = 8 + 1.1 * notes.length;
    const top = Math.max(...pieces.flatMap(([, L]) => L.flatMap(l => [l[1], l[3]])));
    const bot = Math.min(...pieces.flatMap(([, L]) => L.flatMap(l => [l[1], l[3]])));
    const Y = v => HEAD + (top - v);
    const lines = [], texts = [];
    let x = MAR; const laid = [];
    for (const [name, L, T] of pieces) {
      const xs = L.flatMap(l => [l[0], l[2]]); const dx = x - Math.min(...xs);
      laid.push([name, L.map(l => [l[0] + dx, l[1], l[2] + dx, l[3]]), T.map(t => [t[0] + dx, t[1], t[2]]), (Math.min(...xs) + Math.max(...xs)) / 2 + dx]);
      x = Math.max(...xs) + dx + GAP + 4;
    }
    const rightEdge = x - GAP - 4;
    for (const [name, L, T, cx] of laid) {
      const seen = new Set(), U = [];
      for (const l of L) { const k = l.map(v => v.toFixed(3)).join(","), k2 = [l[2], l[3], l[0], l[1]].map(v => v.toFixed(3)).join(",");
        if (seen.has(k) || seen.has(k2)) continue; seen.add(k); U.push(l); }
      for (const [a, b, cc, d] of U) {
        lines.push([a, Y(b), cc, Y(d), "#000000", 0.07]);
        const ln = Math.hypot(cc - a, d - b); if (ln < 0.3) continue;
        let ang = Math.atan2(Y(d) - Y(b), cc - a) * 180 / Math.PI;
        if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
        const r = ang * Math.PI / 180, mx = (a + cc) / 2 + 0.25 * Math.sin(r), my = (Y(b) + Y(d)) / 2 - 0.25 * Math.cos(r);
        texts.push({ x: mx, y: my, s: cm(ln), size: 0.75, color: "#0055cc", angle: ang, align: "center" });
      }
      const ys = [...new Set([...U.filter(l => Math.abs(l[1] - l[3]) < 1e-6).map(l => +l[1].toFixed(3)),
        ...U.filter(l => Math.abs(l[0] - l[2]) < 1e-6).flatMap(l => [+l[1].toFixed(3), +l[3].toFixed(3)])])].sort((p, q) => q - p);
      const x0 = Math.min(...U.flatMap(l => [l[0], l[2]])) - 3;
      if (ys.length > 1) {
        lines.push([x0, Y(ys[0]), x0, Y(ys[ys.length - 1]), "#00aa00", 0.04]);
        ys.forEach(v => lines.push([x0 - 0.5, Y(v), x0 + 0.5, Y(v), "#00aa00", 0.04]));
        for (let i = 0; i + 1 < ys.length; i++) {
          const mid = (Y(ys[i]) + Y(ys[i + 1])) / 2;
          texts.push({ x: x0 - 0.3, y: mid, s: cm(ys[i] - ys[i + 1]), size: 0.7, color: "#008800", angle: -90, align: "center" });
        }
      }
      texts.push({ x: cx, y: HEAD - 1.2, s: name, size: 1, bold: true, align: "center" });
      for (const [a, b, t] of T) texts.push({ x: a + 0.4, y: Y(b) + 0.9, s: t, size: 0.6, color: "#cc0000" });
    }
    // таблица мерок: под рукавом, если помещается, иначе справа
    const TW = 34, last = laid[laid.length - 1];
    const lx = Math.min(...last[1].flatMap(l => [l[0], l[2]])), lyb = Math.min(...last[1].flatMap(l => [l[1], l[3]]));
    let TX = lx - 2, TY = HEAD + (top - lyb) + 4;
    if (TY + 1.2 + 24 * 1.1 >= HEAD + (top - bot) + 2) { TX = rightEdge + 8; TY = HEAD; }
    const W = Math.max(rightEdge + 6, TX + TW + 3), H = HEAD + (top - bot) + FOOT + 2;
    texts.push({ x: TX, y: TY - 1.2, s: "Мерки, см", size: 1, bold: true });
    texts.push({ x: TX + TW - 7, y: TY, s: "замер", size: 0.65, color: "#666666", align: "right" });
    texts.push({ x: TX + TW, y: TY, s: "лекало", size: 0.65, color: "#666666", align: "right" });
    N.forEach((n, i) => {
      const yy = TY + 1.2 + i * 1.1, zv = z[i];
      const zs = zv == null || zv === "" || isNaN(+String(zv).replace(",", ".")) ? "—" : cm(+String(zv).replace(",", "."));
      texts.push({ x: TX, y: yy, s: `${i + 1}. ${n}`, size: 0.7 });
      texts.push({ x: TX + TW - 7, y: yy, s: zs, size: 0.7, align: "right" });
      texts.push({ x: TX + TW, y: yy, s: c[i] == null ? "—" : cm(c[i]) + (zs === "—" ? "*" : ""), size: 0.7, bold: true, align: "right" });
      lines.push([TX, yy + 0.35, TX + TW, yy + 0.35, "#dddddd", 0.03]);
    });
    texts.push({ x: TX, y: TY + 1.2 + N.length * 1.1 + 0.6, s: "* нет в замере, взято допущение. Синие числа — длина линии, зелёные — расстояния по высоте.", size: 0.55, color: "#666666" });
    // шапка, линейка, допущения
    texts.push({ x: MAR, y: 2.2, s: src.title || "Комбинезон", size: 1.3, bold: true });
    texts.push({ x: MAR, y: 3.8, s: `${src.age || ""}${src.sleeve ? ", рукав " + String(src.sleeve).toLowerCase() : ""} · масштаб 1:1 · лист ${cm(W)} × ${cm(H)} см · ${src.date || ""}`, size: 0.8 });
    const ry = H - FOOT - 4.5;
    lines.push([MAR, ry, MAR + 5, ry, "#000000", 0.06], [MAR + 5, ry, MAR + 5, ry + 5, "#000000", 0.06],
      [MAR + 5, ry + 5, MAR, ry + 5, "#000000", 0.06], [MAR, ry + 5, MAR, ry, "#000000", 0.06]);
    texts.push({ x: MAR + 2.5, y: ry + 2.7, s: "5 × 5 см", size: 0.7, align: "center" });
    texts.push({ x: MAR + 6, y: ry + 4.9, s: "Квадрат для проверки масштаба: при печати должен быть ровно 5 × 5 см (100 %, без подгонки).", size: 0.7 });
    const ny = ry + 5;
    notes.forEach((t, j) => texts.push({ x: MAR, y: ny + 1.3 + j * 1.1, s: "! " + t, size: 0.7, color: "#aa5500" }));
    return { W, H, lines, texts, notes };
  }

  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const f = v => (Math.round(v * 1000) / 1000).toString();
  function svgOf(g, title) {
    const o = [`<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${f(g.W)}cm" height="${f(g.H)}cm" viewBox="0 0 ${f(g.W)} ${f(g.H)}">`,
      `<title>${esc(title || "Чертёж")}</title>`, `<rect width="100%" height="100%" fill="#ffffff"/>`,
      `<g stroke-linecap="round" fill="none">`];
    for (const [x1, y1, x2, y2, col, w] of g.lines) o.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col}" stroke-width="${w}"/>`);
    o.push(`</g><g font-family="Helvetica, Arial, sans-serif">`);
    for (const t of g.texts) {
      const anc = t.align === "center" ? ' text-anchor="middle"' : t.align === "right" ? ' text-anchor="end"' : "";
      const rot = t.angle ? ` transform="rotate(${(Math.round(t.angle * 10) / 10)} ${f(t.x)} ${f(t.y)})"` : "";
      o.push(`<text x="${f(t.x)}" y="${f(t.y)}" font-size="${t.size}" fill="${t.color || "#000000"}"${t.bold ? ' font-weight="bold"' : ""}${anc}${rot}>${esc(t.s)}</text>`);
    }
    o.push(`</g></svg>`);
    return o.join("\n");
  }
  async function make(src) {
    const g = layout(src);
    return { blob: new Blob([svgOf(g, src.title)], { type: "image/svg+xml" }), W: g.W, H: g.H, notes: g.notes };
  }
  window.LecaloPattern = { make, layout };
})();
