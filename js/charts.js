// charts.js — Gráficos en Canvas para CORPUS (paleta teal).
(function () {
  const C = {
    bg: "#0c1a1c", panel: "#112a2c", card: "#173a3d",
    accent: "#2dd4bf", accent2: "#f2b441", text: "#e6f0ef", text_dim: "#84a5a3",
    green: "#34d399", orange: "#fb923c", red: "#fb7185", blue: "#38bdf8", purple: "#a78bfa",
  };
  window.CHART_COLORS = C;

  function setup(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 460, h = rect.height || 380;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = C.panel; ctx.fillRect(0, 0, w, h);
    return { ctx, w, h };
  }
  function title(ctx, w, t) {
    ctx.fillStyle = C.accent; ctx.font = "bold 15px Segoe UI, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(t, w / 2, 22);
  }

  // ── Donut composición (4 componentes) ──
  function drawDonut(canvas, res) {
    const { ctx, w, h } = setup(canvas);
    title(ctx, w, "Composición Corporal");
    const vals = [
      ["Grasa", Math.max(res.masa_grasa || 0, 0), C.orange],
      ["Ósea", Math.max(res.masa_osea || 0, 0), C.purple],
      ["Muscular", Math.max(res.masa_muscular || 0, 0), C.blue],
      ["Residual", Math.max(res.masa_residual || 0, 0), C.green],
    ];
    const total = vals.reduce((a, b) => a + b[1], 0);
    if (total <= 0) { ctx.fillStyle = C.text_dim; ctx.fillText("Sin datos", w / 2, h / 2); return; }
    const cx = w / 2, cy = h / 2 + 4, R = Math.min(w, h) * 0.30, r = R * 0.55;
    let a0 = -Math.PI / 2;
    vals.forEach(([lbl, v, col]) => {
      const a1 = a0 + (v / total) * 2 * Math.PI;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      const mid = (a0 + a1) / 2, pr = (R + r) / 2;
      ctx.fillStyle = C.bg; ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "center";
      const pct = (v / total * 100);
      if (pct > 4) ctx.fillText(pct.toFixed(1) + "%", cx + Math.cos(mid) * pr, cy + Math.sin(mid) * pr + 4);
      a0 = a1;
    });
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.fillStyle = C.panel; ctx.fill();
    // leyenda
    ctx.font = "11px Segoe UI"; ctx.textAlign = "left";
    let ly = h - 56;
    vals.forEach(([lbl, v, col]) => {
      ctx.fillStyle = col; ctx.fillRect(16, ly - 9, 11, 11);
      ctx.fillStyle = C.text;
      ctx.fillText(`${lbl}: ${v.toFixed(1)} kg (${(v / total * 100).toFixed(1)}%)`, 32, ly);
      ly += 15;
    });
  }

  // ── Medidor IMC ──
  function drawIMC(canvas, res) {
    const { ctx, w, h } = setup(canvas);
    title(ctx, w, "Índice de Masa Corporal");
    const imc = res.imc || 0;
    const cx = w / 2, cy = h * 0.66, R = Math.min(w, h) * 0.34;
    const zonas = [[10, 18.5, C.blue, "Bajo"], [18.5, 25, C.green, "Normal"],
      [25, 30, C.orange, "Sobrepeso"], [30, 40, C.red, "Obesidad"]];
    const ang = v => Math.PI - (Math.max(10, Math.min(40, v)) - 10) / 30 * Math.PI;
    zonas.forEach(([a, b, col, lbl]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R, -ang(a), -ang(b), false);
      ctx.arc(cx, cy, R * 0.66, -ang(b), -ang(a), true);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      const mid = (ang(a) + ang(b)) / 2;
      ctx.fillStyle = C.text; ctx.font = "bold 10px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx + Math.cos(mid) * (R + 16), cy - Math.sin(mid) * (R + 16));
    });
    const a = ang(imc);
    ctx.strokeStyle = C.accent2; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R * 0.72, cy - Math.sin(a) * R * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 2 * Math.PI); ctx.fillStyle = C.accent; ctx.fill();
    ctx.fillStyle = C.accent2; ctx.font = "bold 18px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("IMC: " + imc.toFixed(1), cx, cy + 40);
    ctx.fillStyle = C.text_dim; ctx.font = "12px Segoe UI";
    ctx.fillText(res.clasificacion_imc || "", cx, cy + 58);
  }

  // ── Barras de pliegues ──
  function drawPliegues(canvas, datos) {
    const { ctx, w, h } = setup(canvas);
    title(ctx, w, "Pliegues Cutáneos (mm)");
    const keys = ["bicipital", "tricipital", "subescapular", "suprailiaco", "supraespinal", "abdominal", "muslo", "pantorrilla"];
    const labels = ["Bicipital", "Tricipital", "Subescap.", "Cresta il.", "Supraesp.", "Abdominal", "Muslo", "Pantorrilla"];
    const val = k => {
      const m1 = parseFloat(datos[k + "_m1"]) || 0, m2 = parseFloat(datos[k + "_m2"]) || 0, m3 = parseFloat(datos[k + "_m3"]) || 0;
      if (m1 <= 0 && m2 <= 0 && m3 <= 0) return parseFloat(datos[k]) || 0;
      return window.pliegueFinal(m1, m2, m3)[0];
    };
    const vals = keys.map(val);
    const maxV = Math.max(...vals, 1);
    const x0 = 96, x1 = w - 40, top = 40, bh = (h - top - 24) / keys.length;
    ctx.font = "11px Segoe UI";
    vals.forEach((v, i) => {
      const y = top + i * bh + bh / 2;
      const bw = (v / maxV) * (x1 - x0);
      const ratio = v / maxV;
      const r = Math.round(0x2d + ratio * (0xfb - 0x2d));
      const g = Math.round(0xd4 + ratio * (0x71 - 0xd4));
      const b = Math.round(0xbf + ratio * (0x85 - 0xbf));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x0, y - bh * 0.3, bw, bh * 0.6);
      ctx.fillStyle = C.text_dim; ctx.textAlign = "right";
      ctx.fillText(labels[i], x0 - 6, y + 4);
      ctx.fillStyle = C.text; ctx.textAlign = "left";
      ctx.fillText(v.toFixed(1), x0 + bw + 5, y + 4);
    });
  }

  // ── Somatocarta (triángulo de Reuleaux + 6 sectores) ──
  function somXY(e, m, ec) { return [ec - e, 2 * m - (e + ec)]; }
  function drawSomato(canvas, res, sexo, deporte) {
    const { ctx, w, h } = setup(canvas);
    title(ctx, w, "Somatocarta (Heath-Carter)");
    // mapeo del espacio somatotípico (X∈[-16,16], Y∈[-15.5,17.5]) al canvas
    const xmin = -16, xmax = 16, ymin = -15.5, ymax = 17.5;
    const pad = 30, top = 34;
    const sx = (w - 2 * pad) / (xmax - xmin);
    const sy = (h - top - pad) / (ymax - ymin);
    const s = Math.min(sx, sy);
    const ox = w / 2, oy = top + (ymax - 0) * s + (h - top - pad - (ymax - ymin) * s) / 2;
    const P = (x, y) => [ox + x * s, oy - y * s];

    const R = 14, s3 = Math.sqrt(3) / 2;
    const Vm = [0, R], Ve = [-R * s3, -R / 2], Vc = [R * s3, -R / 2];
    const Mb = [(Ve[0] + Vc[0]) / 2, (Ve[1] + Vc[1]) / 2];
    const Ml = [(Vm[0] + Ve[0]) / 2, (Vm[1] + Ve[1]) / 2];
    const Mr = [(Vm[0] + Vc[0]) / 2, (Vm[1] + Vc[1]) / 2];

    // Arcos de Reuleaux
    function arc(O, A, B) {
      const L = Math.hypot(A[0] - O[0], A[1] - O[1]);
      let aA = Math.atan2(A[1] - O[1], A[0] - O[0]);
      let aB = Math.atan2(B[1] - O[1], B[0] - O[0]);
      let dd = aB - aA;
      while (dd <= -Math.PI) dd += 2 * Math.PI;
      while (dd > Math.PI) dd -= 2 * Math.PI;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const an = aA + dd * (i / 80);
        const px = O[0] + L * Math.cos(an), py = O[1] + L * Math.sin(an);
        const p = P(px, py);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.7; ctx.stroke();
    }
    arc(Vm, Ve, Vc); arc(Vc, Vm, Ve); arc(Ve, Vm, Vc);

    // Sectores
    const seg = (a, b, color, dash) => {
      const pa = P(a[0], a[1]), pb = P(b[0], b[1]);
      ctx.beginPath(); ctx.setLineDash(dash || []);
      ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]);
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    };
    [Vm, Ve, Vc].forEach(v => seg([0, 0], v, C.accent));
    [Mb, Ml, Mr].forEach(mm => seg([0, 0], mm, C.blue, [4, 3]));

    // Nube de deportes
    const sports = (REF.SPORT_SOMATOTYPES[sexo]) || {};
    ctx.fillStyle = "rgba(132,165,163,0.4)";
    for (const k in sports) {
      const st = sports[k]; if (st[0] === 0 && st[1] === 0 && st[2] === 0) continue;
      const xy = somXY(st[0], st[1], st[2]); const p = P(xy[0], xy[1]);
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, 2 * Math.PI); ctx.fill();
    }

    // Etiquetas de polos
    ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "center";
    let p = P(0, R + 1.4); ctx.fillStyle = C.blue; ctx.fillText("MESOMORFIA", p[0], p[1]);
    p = P(Ve[0] - 0.5, Ve[1] - 1.4); ctx.fillStyle = C.orange; ctx.fillText("ENDOMORFIA", p[0], p[1]);
    p = P(Vc[0] + 0.5, Vc[1] - 1.4); ctx.fillStyle = C.green; ctx.fillText("ECTOMORFIA", p[0], p[1]);

    // Deporte de referencia
    if (deporte && sports[deporte]) {
      const st = sports[deporte]; const xy = somXY(st[0], st[1], st[2]); const pp = P(xy[0], xy[1]);
      ctx.fillStyle = C.accent2;
      drawStar(ctx, pp[0], pp[1], 5, 9, 4);
    }

    // Sujeto
    const e = res.endomorfia, m = res.mesomorfia, ec = res.ectomorfia;
    if (e != null && m != null && ec != null) {
      const xy = somXY(e, m, ec); const pp = P(xy[0], xy[1]);
      ctx.beginPath(); ctx.arc(pp[0], pp[1], 8, 0, 2 * Math.PI);
      ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = C.accent2; ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText(`${e.toFixed(1)}-${m.toFixed(1)}-${ec.toFixed(1)}`, pp[0], pp[1] - 14);
    }
  }
  function drawStar(ctx, cx, cy, spikes, outer, inner) {
    let rot = -Math.PI / 2, step = Math.PI / spikes;
    ctx.beginPath(); ctx.moveTo(cx, cy - outer);
    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outer, y = cy + Math.sin(rot) * outer; ctx.lineTo(x, y); rot += step;
      x = cx + Math.cos(rot) * inner; y = cy + Math.sin(rot) * inner; ctx.lineTo(x, y); rot += step;
    }
    ctx.closePath(); ctx.fill();
  }

  const REF = window.REF;
  window.CHARTS = { drawDonut, drawIMC, drawPliegues, drawSomato };
})();
