// app.js — Interfaz, exportación y control de acceso de CORPUS.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // ─────────────────────────────────────────────
  //  CONTROL DE ACCESO (gate cosmético, SHA-256)
  //  ⚠ Seguridad sólo disuasoria: el hash es visible en el código.
  // ─────────────────────────────────────────────
  const PASS_HASH = "ebbeb4e21abd16732e328cfe9c88ce356ca707ede92689948f40cf0ebc84f048";
  async function sha256(str) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  function enterApp() {
    $("login").classList.add("hidden");
    $("app").classList.remove("hidden");
    if (!window._corpusInit) { window._corpusInit = true; initApp(); }
    setTimeout(redrawCharts, 60);
  }
  async function tryLogin() {
    const v = $("login-pass").value;
    if ((await sha256(v)) === PASS_HASH) {
      sessionStorage.setItem("corpus_ok", "1");
      enterApp();
    } else {
      $("login-err").textContent = "Contraseña incorrecta.";
      $("login-pass").select();
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem("corpus_ok") === "1") enterApp();
    $("login-btn").addEventListener("click", tryLogin);
    $("login-pass").addEventListener("keydown", e => { if (e.key === "Enter") tryLogin(); });
    $("logout").addEventListener("click", () => { sessionStorage.removeItem("corpus_ok"); location.reload(); });
    $("login-pass").focus();
  });

  // ─────────────────────────────────────────────
  //  ESQUEMA DEL FORMULARIO
  // ─────────────────────────────────────────────
  const SEXO = ["Masculino", "Femenino"];
  const SKINFOLDS = [
    ["Bicipital", "bicipital", 4], ["Tricipital", "tricipital", 9],
    ["Subescapular", "subescapular", 17], ["Cresta ilíaca", "suprailiaco", 22],
    ["Supraespinal", "supraespinal", 12], ["Abdominal", "abdominal", 21],
    ["Muslo frontal", "muslo", 13], ["Pantorrilla medial", "pantorrilla", 6],
  ];
  const FORM = [
    { t: "Datos Personales", rows: [
      ["text", "Nombre completo", "nombre", "Andrés Osorio"],
      ["text", "Ocupación", "ocupacion", "Trabajador/Estudiante"],
      ["num", "Edad (años)", "edad", 33],
      ["select", "Sexo", "sexo", SEXO],
      ["num", "Peso (kg)", "peso", 79],
      ["num", "Talla (m)", "talla", 1.69],
      ["num", "FC Reposo (lpm)", "fcr", 65],
      ["text", "PA (mmHg)", "pa", "110/60"],
      ["text", "Factor de actividad", "factor_actividad", "1.78 Moderada"],
      ["select", "Biotipo", "biotipo", ["Endomorfo", "Mesomorfo", "Ectomorfo", "Mixto"]],
    ]},
    { t: "Pliegues Cutáneos (mm)", note: "1ª y 2ª medición. Si el error >5% se pedirá la 3ª (se usa el promedio de las dos más próximas). Con solo la 1ª se usa ese valor.", skinfolds: true },
    { t: "Diámetros Óseos (cm)", grid: [
      ["Húmeral", "humeral", 6.9], ["Femoral", "femoral", 9.3], ["Muñeca", "muneca", 6.5],
    ]},
    { t: "Perímetros Corporales (cm)", grid: [
      ["Brazo relajado", "brazo_relajado", 32.1], ["Brazo tensión", "brazo_tension", 34.4],
      ["Antebrazo", "antebrazo", 24.3], ["Tórax (mesoest.)", "torax", 98.3],
      ["Cintura (mín.)", "cintura", 91.4], ["Abdominal (umbil.)", "c_umbilical", 93.1],
      ["Cadera (máx.)", "cadera", 103], ["Muslo (medio)", "muslo_p", 50.1],
      ["Pantorrilla (máx.)", "pantorrilla_p", 36],
    ]},
    { t: "Medidas ISAK adicionales — 5 componentes (cm)", note: "Necesarias para el fraccionamiento Phantom (Kerr). Dejar en 0 si no se miden.", grid: [
      ["Biacromial", "biacromial", 40.4], ["Tórax transv.", "torax_transverso", 28.5],
      ["Tórax A-P", "torax_ap", 20.9], ["Bi-iliocrest.", "biiliocrestideo", 28.2],
      ["Tobillo (diám.)", "tobillo_d", 7.0],
    ]},
    { t: "Longitudes y Segmentos (cm) — caracterización", note: "No entran al penta-compartimental; sirven para proporcionalidad. Dejar en 0 si no se miden.", grid: [
      ["Talla sentado", "talla_sentado", 0], ["Envergadura", "envergadura", 0],
      ["Acromial-radial", "acromial_radial", 0], ["Radial-estiloidea", "radial_estiloidea", 0],
      ["Estiloidea-dactilar", "estiloidea_dactilar", 0], ["Alt. ilioespinal", "alt_ilioespinal", 0],
      ["Alt. trocantérea", "alt_trocanterea", 0], ["Troc.-tibial lat.", "troc_tibial", 0],
      ["Tibial lateral", "tibial_lateral", 0], ["Tibial-maleolar", "tibial_maleolar", 0],
      ["Pie (longitud)", "pie_long", 0],
    ]},
    { t: "Disponibilidad energética (opcional)", note: "DE = (Ingesta − Gasto por ejercicio) / Masa magra. Dejar en 0 si no aplica.", grid: [
      ["Ingesta (kcal/d)", "ingesta_kcal", 0], ["Gasto ejerc. (kcal/d)", "gasto_ejercicio_kcal", 0],
    ]},
    { t: "Dinamometría / Rendimiento (opcional)", note: "Handgrip (kg) · IMTP, leg ext/flex y ASH hombro (N) · Bosco (cm). Dejar en 0 si no aplica.", grid: [
      ["Handgrip der (kg)", "hg_der", 0], ["Handgrip izq (kg)", "hg_izq", 0],
      ["IMTP pico (N)", "imtp_n", 0], ["Leg ext. iso (N)", "leg_ext_n", 0],
      ["Leg flex. iso (N)", "leg_flex_n", 0],
      ["Bosco SJ (cm)", "sj_cm", 0], ["Bosco CMJ (cm)", "cmj_cm", 0], ["Bosco Abalakov (cm)", "abk_cm", 0],
      ["ASH I der (N)", "ash_i_d", 0], ["ASH I izq (N)", "ash_i_i", 0],
      ["ASH Y der (N)", "ash_y_d", 0], ["ASH Y izq (N)", "ash_y_i", 0],
      ["ASH T der (N)", "ash_t_d", 0], ["ASH T izq (N)", "ash_t_i", 0],
    ]},
    { t: "Test Ruffier-Dickson (opcional)", note: "Dejar en 0 si no se realiza el test", grid: [
      ["FC post-esf", "fc_post", 0], ["FC recup", "fc_rec", 0],
    ]},
  ];

  const CONFIG = {
    fcm: ["Fox — 220 − edad", "Tanaka — 208 − 0.7×edad", "Nes — 211 − 0.64×edad"],
    densidad: ["Durnin & Womersley (4 pliegues)", "Jackson & Pollock 3 pl. (♂)", "Jackson & Pollock 3 pl. (♀)"],
    grasa_pct: ["Siri (1956)", "Brozek (1963)"],
    tmb: ["Harris-Benedict (1919)", "Mifflin-St Jeor (1990)", "OMS/FAO (1985)", "Cunningham (1991)", "Katch-McArdle", "Kleiber (1975)", "Oxford / Henry (2005)"],
  };
  const CONFIG_LABELS = { fcm: "Frecuencia Cardíaca Máxima", densidad: "Densidad Corporal", grasa_pct: "% Grasa Corporal", tmb: "Tasa Metabólica Basal" };

  // ─────────────────────────────────────────────
  //  GRUPOS DE RESULTADOS
  // ─────────────────────────────────────────────
  const RGROUPS = [
    ["Frecuencia Cardíaca", [["FCM calculada", "fcm", "lpm"]]],
    ["Pliegues & Grasa", [
      ["Σ6 pliegues", "suma6_pliegues", "mm"], ["Σ8 pliegues", "suma8_pliegues", "mm"],
      ["Densidad Corporal", "densidad_corporal", "g/cm³"], ["Grasa Corporal", "grasa_pct", "%"],
      ["Clasif. Grasa", "clasificacion_grasa", ""]]],
    ["Error técnico pliegues (%) · >5% requiere 3ª", [
      ["Bicipital", "err_bicipital", "%"], ["Tricipital", "err_tricipital", "%"],
      ["Subescapular", "err_subescapular", "%"], ["Cresta ilíaca", "err_suprailiaco", "%"],
      ["Supraespinal", "err_supraespinal", "%"], ["Abdominal", "err_abdominal", "%"],
      ["Muslo frontal", "err_muslo", "%"], ["Pantorrilla medial", "err_pantorrilla", "%"]]],
    ["Modelo Bicompartimental (2C)", [
      ["% Grasa", "grasa_pct", "%"], ["Masa Grasa", "masa_grasa_kg", "kg"],
      ["Masa Magra (MLG)", "masa_magra_kg", "kg"], ["% Masa Magra", "masa_magra_pct", "%"]]],
    ["4 Componentes (Matiegka)", [
      ["Masa Grasa", "masa_grasa", "kg"], ["% Grasa (Faulkner)", "masa_grasa_pct", "%"],
      ["Masa Ósea", "masa_osea", "kg"], ["% Ósea", "masa_osea_pct", "%"],
      ["Masa Muscular", "masa_muscular", "kg"], ["% Muscular", "masa_muscular_pct", "%"],
      ["Masa Residual", "masa_residual", "kg"], ["% Residual", "masa_residual_pct", "%"]]],
    ["5 Componentes Phantom (Kerr) ⚠ validar", [
      ["Masa Adiposa", "k_adiposa", "kg"], ["% Adiposa", "k_adiposa_pct", "%"],
      ["Masa Muscular", "k_muscular", "kg"], ["% Muscular", "k_muscular_pct", "%"],
      ["Masa Ósea", "k_osea", "kg"], ["% Ósea", "k_osea_pct", "%"],
      ["Masa Residual", "k_residual", "kg"], ["% Residual", "k_residual_pct", "%"],
      ["Masa Piel", "k_piel", "kg"], ["% Piel", "k_piel_pct", "%"],
      ["Σ 5 masas", "k_suma5", "kg"], ["Dif. vs peso", "k_dif_peso", "kg"]]],
    ["Somatotipo (Heath-Carter)", [
      ["Somatotipo", "somatotipo", ""], ["Clasificación", "somatotipo_clasif", ""],
      ["Endomorfia", "endomorfia", ""], ["Mesomorfia", "mesomorfia", ""], ["Ectomorfia", "ectomorfia", ""]]],
    ["Índices Corporales", [
      ["IMC", "imc", "kg/m²"], ["Clasif. IMC", "clasificacion_imc", ""], ["Percentil IMC", "pct_imc", "%"],
      ["ICC", "icc", ""], ["Tipo Obesidad", "tipo_obesidad", ""], ["Percentil ICC", "pct_icc", "%"],
      ["Σ3 pliegues", "suma3_percentil", "mm"], ["Percentil Σ3", "pct_sum3", "%"],
      ["Sup. corporal (Du Bois)", "bsa", "m²"], ["Índice ponderal", "indice_ponderal", ""],
      ["Índice músculo-óseo (IMO)", "imo", ""]]],
    ["Proporcionalidad", [["Índice córmico", "indice_cormico", "%"], ["Envergadura/talla", "env_talla", ""]]],
    ["Metabolismo y Condición", [
      ["TMB", "tmb", "kcal/día"], ["Masa libre de grasa", "mlg", "kg"],
      ["Factor actividad", "factor_actividad_val", ""], ["GET (TMB×factor)", "get", "kcal/día"],
      ["Disp. energética", "disp_energetica", "kcal/kg MLG"], ["Clasif. DE", "disp_energetica_clasif", ""],
      ["Ruffier-Dickson", "ruffier_dickson", ""], ["Clasif. Ruffier", "ruffier_clasif", ""]]],
    ["Dinamometría / Rendimiento", [
      ["Handgrip total", "hg_total", "kg"], ["Handgrip asimetría", "hg_asimetria", "%"],
      ["Handgrip relativo", "hg_relativo", "kg/kg"], ["IMTP relativo", "imtp_rel", "N/kg"],
      ["Bosco índice elástico", "bosco_ie", "%"], ["Bosco uso de brazos", "bosco_brazos", "%"],
      ["Isquios/Cuádriceps (H/Q)", "hq_ratio", "%"], ["ASH asimetría I", "ash_i_asim", "%"],
      ["ASH asimetría Y", "ash_y_asim", "%"], ["ASH asimetría T", "ash_t_asim", "%"]]],
  ];

  const C = window.CHART_COLORS;
  const CLASIF_COLORS = {
    "Normal": C.green, "Bajo peso": C.blue, "Sobrepeso": C.orange, "Obesidad I": C.red,
    "Obesidad II": C.red, "Obesidad III": C.red, "Atlético": C.green, "Óptimo": C.green,
    "Aceptable": C.orange, "Exceso": C.red, "Muy bajo": C.blue,
    "Óptima": C.green, "Reducida": C.orange, "Baja (LEA)": C.red,
  };

  let RES = {};

  // ─────────────────────────────────────────────
  //  CONSTRUCCIÓN DEL FORMULARIO
  // ─────────────────────────────────────────────
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function inputRow(type, label, key, def) {
    const row = el("div", "row");
    row.appendChild(el("label", null, label));
    let inp;
    if (type === "select") {
      inp = el("select"); def.forEach(o => { const op = el("option"); op.value = o; op.textContent = o; inp.appendChild(op); });
    } else {
      inp = el("input"); inp.type = type === "num" ? "number" : "text"; inp.step = "any"; inp.value = def;
    }
    inp.id = "f_" + key; inp.dataset.key = key;
    row.appendChild(inp); return row;
  }
  function buildForm() {
    const form = $("form"); form.innerHTML = "";
    FORM.forEach(sec => {
      form.appendChild(el("div", "section", sec.t));
      if (sec.note) form.appendChild(el("div", "note", sec.note));
      if (sec.skinfolds) {
        const tbl = el("div", "sf-table");
        const head = el("div", "sf-head");
        head.appendChild(el("div", null, ""));
        ["1ª", "2ª", "3ª"].forEach(h => head.appendChild(el("div", null, h)));
        tbl.appendChild(head);
        SKINFOLDS.forEach(([lbl, base, d1]) => {
          const r = el("div", "sf-row");
          r.appendChild(el("span", null, lbl));
          [["_m1", d1], ["_m2", ""], ["_m3", ""]].forEach(([suf, dv]) => {
            const inp = el("input"); inp.type = "number"; inp.step = "any"; inp.value = dv;
            inp.id = "f_" + base + suf; inp.dataset.key = base + suf; r.appendChild(inp);
          });
          tbl.appendChild(r);
        });
        form.appendChild(tbl);
      } else if (sec.grid) {
        const g = el("div", "grid2");
        sec.grid.forEach(([lbl, key, def]) => g.appendChild(inputRow("num", lbl, key, def)));
        form.appendChild(g);
      } else {
        sec.rows.forEach(([type, lbl, key, def]) => form.appendChild(inputRow(type, lbl, key, def)));
      }
    });
  }
  function getDatos() {
    const d = {};
    document.querySelectorAll("#form [data-key]").forEach(i => d[i.dataset.key] = i.value);
    document.querySelectorAll("#formulas [data-cfg]").forEach(i => d["__" + i.dataset.cfg] = i.value);
    return d;
  }
  function getConfig() {
    const c = {};
    document.querySelectorAll("#formulas [data-cfg]").forEach(i => c[i.dataset.cfg] = i.value);
    return c;
  }

  // ─────────────────────────────────────────────
  //  PESTAÑAS
  // ─────────────────────────────────────────────
  const TABS = [
    ["📊 Resultados", "res"], ["🥧 Composición", "comp"], ["🧍 Somatocarta", "soma"],
    ["📐 Pliegues", "plieg"], ["⚖ IMC", "imc"], ["📖 Fórmulas", "form"],
  ];
  let activeTab = "res";
  function buildTabs() {
    const nav = $("tabs"); nav.innerHTML = "";
    TABS.forEach(([lbl, id]) => {
      const b = el("button", "tab" + (id === activeTab ? " active" : ""), lbl);
      b.onclick = () => { activeTab = id; renderTabs(); };
      nav.appendChild(b);
    });
  }
  function renderTabs() {
    buildTabs();
    const c = $("tab-content"); c.innerHTML = "";
    if (activeTab === "res") c.appendChild(buildResults());
    else if (activeTab === "form") c.appendChild(buildFormulas());
    else {
      const wrap = el("div", "tab-pane");
      if (activeTab === "soma") {
        const bar = el("div", "chart-bar");
        bar.appendChild(el("label", null, "Comparar con deporte:"));
        const sel = el("select"); sel.id = "soma-sport";
        const sexo = ($("f_sexo") && $("f_sexo").value) || "Masculino";
        const opts = ["—"].concat(Object.keys((window.REF.SPORT_SOMATOTYPES[sexo]) || {}));
        opts.forEach(o => { const op = el("option"); op.value = o; op.textContent = o; sel.appendChild(op); });
        sel.onchange = redrawCharts; bar.appendChild(sel); wrap.appendChild(bar);
        const cw = el("div", "canvas-wrap"); cw.appendChild(el("canvas")).id = "cv_soma";
        wrap.appendChild(cw);
      } else {
        const cw = el("div", "canvas-wrap full");
        const cv = el("canvas"); cv.id = "cv_" + activeTab; cw.appendChild(cv); wrap.appendChild(cw);
      }
      c.appendChild(wrap);
      setTimeout(redrawCharts, 30);
    }
  }
  function buildResults() {
    const pane = el("div", "tab-pane scroll");
    RGROUPS.forEach(([title, fields]) => {
      pane.appendChild(el("div", "rgroup-title", title));
      fields.forEach(([lbl, key, unit]) => {
        const v = RES[key];
        const row = el("div", "rrow");
        row.appendChild(el("span", "k", lbl));
        const val = el("span", "v");
        if (v == null || v === "") { val.textContent = "—"; val.style.color = C.text_dim; }
        else {
          val.textContent = v; val.style.color = CLASIF_COLORS[String(v)] || C.text;
          if (unit) { const u = el("span", "u", unit); val.appendChild(u); }
        }
        row.appendChild(val); pane.appendChild(row);
      });
    });
    return pane;
  }
  function buildFormulas() {
    const pane = el("div", "tab-pane scroll"); pane.id = "formulas";
    pane.appendChild(el("div", "note", "Selecciona la variante de fórmula para cada cálculo. Se aplican al presionar Calcular."));
    Object.keys(CONFIG).forEach(key => {
      pane.appendChild(el("div", "rgroup-title", CONFIG_LABELS[key]));
      const row = el("div", "row");
      const sel = el("select"); sel.dataset.cfg = key;
      CONFIG[key].forEach(o => { const op = el("option"); op.value = o; op.textContent = o; sel.appendChild(op); });
      if (window._cfgState && window._cfgState[key]) sel.value = window._cfgState[key];
      sel.onchange = () => { window._cfgState = window._cfgState || {}; window._cfgState[key] = sel.value; };
      row.appendChild(sel); pane.appendChild(row);
    });
    return pane;
  }

  // ─────────────────────────────────────────────
  //  GRÁFICOS
  // ─────────────────────────────────────────────
  function redrawCharts() {
    const sexo = ($("f_sexo") && $("f_sexo").value) || "Masculino";
    const datos = getDatos();
    if ($("cv_comp")) window.CHARTS.drawDonut($("cv_comp"), RES);
    if ($("cv_imc")) window.CHARTS.drawIMC($("cv_imc"), RES);
    if ($("cv_plieg")) window.CHARTS.drawPliegues($("cv_plieg"), datos);
    if ($("cv_soma")) {
      const dep = ($("soma-sport") && $("soma-sport").value) || "—";
      window.CHARTS.drawSomato($("cv_soma"), RES, sexo, dep === "—" ? null : dep);
    }
  }
  window.addEventListener("resize", () => { if (!$("app").classList.contains("hidden")) redrawCharts(); });

  // ─────────────────────────────────────────────
  //  CALCULAR
  // ─────────────────────────────────────────────
  function doCalc() {
    const datos = getDatos();
    const res = window.calcular(datos, getConfig());
    if (res._error) { alert("Error en cálculo: " + res._error); return; }
    RES = res;
    renderTabs();
    setTimeout(redrawCharts, 30);
    const al = res._pliegues_alerta || [];
    if (al.length) {
      alert("Tercera medición requerida (ISAK)\n\nEl error entre la 1ª y 2ª medición supera el 5% en:\n\n"
        + al.map(a => "  • " + a[0] + "  (error " + a[1] + " %)").join("\n")
        + "\n\nIngresa una 3ª medición en esos pliegues y vuelve a calcular.\nSe usará el promedio de las dos más próximas.");
    }
  }

  // ─────────────────────────────────────────────
  //  EXPORTAR CSV
  // ─────────────────────────────────────────────
  function fmt(v) { return (v == null) ? "" : (typeof v === "number" ? String(v).replace(".", ",") : String(v)); }
  function exportCSV() {
    if (!Object.keys(RES).length) doCalc();
    const d = getDatos();
    const plg = b => { let v = RES["pl_" + b]; if (v == null) v = d[b + "_m1"] || d[b]; return v; };
    const rows = [["Sección", "Campo", "Valor", "Unidad"]];
    const add = (s, c, v, u) => rows.push([s, c, fmt(v), u || ""]);
    add("Datos", "Nombre", d.nombre); add("Datos", "Edad", d.edad, "años");
    add("Datos", "Sexo", d.sexo); add("Datos", "Peso", d.peso, "kg"); add("Datos", "Talla", d.talla, "m");
    SKINFOLDS.forEach(([lbl, base]) => {
      add("Pliegues", lbl, plg(base), "mm");
      if (d[base + "_m2"] && d[base + "_m2"] !== "0")
        add("Pliegues", "  " + lbl + " 1ª/2ª/3ª", (d[base + "_m1"] || "") + " / " + (d[base + "_m2"] || "") + " / " + (d[base + "_m3"] || ""), "mm");
      if (RES["err_" + base] != null) add("Pliegues", "  " + lbl + " error", RES["err_" + base], "%");
    });
    RGROUPS.forEach(([title, fields]) => fields.forEach(([lbl, key, unit]) => add(title, lbl, RES[key], unit)));
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
    download(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }), "corpus_ficha.csv");
  }

  // ─────────────────────────────────────────────
  //  EXPORTAR PDF (jsPDF + canvases)
  // ─────────────────────────────────────────────
  function exportPDF() {
    if (!Object.keys(RES).length) doCalc();
    const d = getDatos();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    let y = 14;
    pdf.setFontSize(16); pdf.setTextColor(30, 60, 110);
    pdf.text("Ficha de Evaluación Antropométrica — CORPUS", 105, y, { align: "center" }); y += 8;
    pdf.setTextColor(0, 0, 0);
    function sec(t) { if (y > 270) { pdf.addPage(); y = 14; } pdf.setFillColor(30, 90, 160); pdf.setTextColor(255, 255, 255); pdf.setFontSize(10); pdf.rect(12, y - 4, 186, 6, "F"); pdf.text(t, 14, y); pdf.setTextColor(0, 0, 0); y += 7; }
    function fila(k, v) { if (y > 285) { pdf.addPage(); y = 14; } pdf.setFontSize(9); pdf.text(String(k), 14, y); pdf.text(String(v == null ? "" : v), 110, y); y += 5; }
    sec("Datos Personales");
    fila("Nombre", d.nombre); fila("Edad / Sexo", d.edad + " / " + d.sexo);
    fila("Peso / Talla", d.peso + " kg / " + d.talla + " m");
    RGROUPS.forEach(([title, fields]) => {
      const any = fields.some(([l, k]) => RES[k] != null);
      if (!any) return;
      sec(title);
      fields.forEach(([lbl, key, unit]) => { if (RES[key] != null) fila(lbl, RES[key] + (unit ? " " + unit : "")); });
    });
    // Gráficos
    const charts = [["cv_comp", 90], ["cv_soma", 110], ["cv_imc", 80], ["cv_plieg", 80]];
    charts.forEach(([id]) => {
      const cv = $(id); if (!cv) return;
      try {
        const img = cv.toDataURL("image/png");
        pdf.addPage(); pdf.addImage(img, "PNG", 15, 15, 180, 150);
      } catch (e) {}
    });
    pdf.save("corpus_ficha.pdf");
  }
  function download(blob, name) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ─────────────────────────────────────────────
  //  LIMPIAR
  // ─────────────────────────────────────────────
  function clearForm() {
    document.querySelectorAll("#form [data-key]").forEach(i => {
      if (i.tagName === "SELECT") i.selectedIndex = 0; else i.value = "";
    });
    RES = {}; renderTabs(); setTimeout(redrawCharts, 30);
  }

  // ─────────────────────────────────────────────
  //  INIT
  // ─────────────────────────────────────────────
  function initApp() {
    $("fecha").textContent = new Date().toLocaleDateString("es-CL");
    buildForm(); renderTabs();
    $("btn-calc").onclick = doCalc;
    $("btn-csv").onclick = exportCSV;
    $("btn-pdf").onclick = exportPDF;
    $("btn-clear").onclick = clearForm;
    // recalcular la nube de la somatocarta al cambiar sexo
    document.addEventListener("change", e => {
      if (e.target && e.target.id === "f_sexo" && activeTab === "soma") renderTabs();
    });
  }
})();
