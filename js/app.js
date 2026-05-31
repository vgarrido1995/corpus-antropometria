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
    const lab = el("label", null, label); lab.setAttribute("for", "f_" + key);
    row.appendChild(lab);
    let inp;
    if (type === "select") {
      inp = el("select"); def.forEach(o => { const op = el("option"); op.value = o; op.textContent = o; inp.appendChild(op); });
    } else {
      inp = el("input"); inp.type = type === "num" ? "number" : "text"; inp.step = "any"; inp.value = def;
      if (type === "num") inp.inputMode = "decimal";
    }
    inp.id = "f_" + key; inp.dataset.key = key; inp.dataset.label = label;
    inp.addEventListener("input", () => inp.classList.remove("invalid"));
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
          [["_m1", "1ª", d1], ["_m2", "2ª", ""], ["_m3", "3ª", ""]].forEach(([suf, ord, dv]) => {
            const inp = el("input"); inp.type = "number"; inp.step = "any"; inp.value = dv;
            inp.inputMode = "decimal";
            inp.id = "f_" + base + suf; inp.dataset.key = base + suf;
            inp.dataset.label = lbl + " " + ord;
            inp.addEventListener("input", () => inp.classList.remove("invalid"));
            r.appendChild(inp);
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
  //  VALIDACIÓN DE ENTRADA
  // ─────────────────────────────────────────────
  function clearInvalid() {
    document.querySelectorAll("#form .invalid").forEach(e => e.classList.remove("invalid"));
  }
  function markInvalid(probs) {
    let first = null;
    probs.forEach(p => {
      const e = $("f_" + p[0]);
      if (e) { e.classList.add("invalid"); if (!first) first = e; }
    });
    if (first) { first.scrollIntoView({ block: "center" }); try { first.focus(); } catch (e) {} }
  }
  function validate(d) {
    const probs = [];
    function req(key, label, min, max, hint) {
      const v = d[key], f = parseFloat(v);
      if (v == null || v === "" || isNaN(f)) { probs.push([key, label, hint || "requerido / numérico"]); return; }
      if (f < min || f > max) probs.push([key, label, hint || `fuera de rango (${min}–${max})`]);
    }
    req("edad", "Edad", 1, 120);
    req("peso", "Peso", 10, 400);
    req("talla", "Talla", 0.5, 2.6, "usa metros (ej. 1.69, no 169)");
    if (!d.sexo) probs.push(["sexo", "Sexo", "selecciona una opción"]);
    // cualquier campo numérico con valor inválido o negativo
    document.querySelectorAll('#form input[type="number"]').forEach(i => {
      const v = i.value;
      if (v !== "" && v != null) {
        const f = parseFloat(v);
        if (isNaN(f)) probs.push([i.dataset.key, i.dataset.label || i.dataset.key, "no es un número"]);
        else if (f < 0) probs.push([i.dataset.key, i.dataset.label || i.dataset.key, "no puede ser negativo"]);
      }
    });
    const seen = new Set();
    return probs.filter(p => (seen.has(p[0]) ? false : (seen.add(p[0]), true)));
  }

  // ─────────────────────────────────────────────
  //  CALCULAR
  // ─────────────────────────────────────────────
  function doCalc() {
    const datos = getDatos();
    clearInvalid();
    const probs = validate(datos);
    if (probs.length) {
      markInvalid(probs);
      alert("Revisa estos campos:\n\n" + probs.map(p => "  •  " + p[1] + ": " + p[2]).join("\n"));
      return;
    }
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
  //  RECOLECTAR SECCIONES (compartido Excel/PDF)
  // ─────────────────────────────────────────────
  function plgVal(d, b) { let v = RES["pl_" + b]; if (v == null) v = d[b + "_m1"] || d[b]; return v; }
  function collectGroups(d) {
    const groups = [];
    const pl = [];
    SKINFOLDS.forEach(([lbl, base]) => {
      pl.push([lbl, plgVal(d, base), "mm"]);
      if (d[base + "_m2"] && d[base + "_m2"] !== "0")
        pl.push(["   " + lbl + " (1ª/2ª/3ª)", (d[base + "_m1"] || "") + " / " + (d[base + "_m2"] || "") + " / " + (d[base + "_m3"] || ""), "mm"]);
      if (RES["err_" + base] != null) pl.push(["   " + lbl + " — error", RES["err_" + base], "%"]);
    });
    groups.push(["Pliegues Cutáneos", pl]);
    RGROUPS.forEach(([title, fields]) => {
      if (title.indexOf("Error técnico") >= 0) return;
      const rows = fields.filter(([l, k]) => RES[k] != null).map(([lbl, key, unit]) => [lbl, RES[key], unit]);
      if (rows.length) groups.push([title.replace(" ⚠ validar", "").trim(), rows]);
    });
    return groups;
  }
  // separador decimal coma (locale CL) para números en los informes
  function comma(v) {
    if (typeof v === "number") return String(v).replace(".", ",");
    if (typeof v === "string" && /^-?\d+\.\d+$/.test(v)) return v.replace(".", ",");
    return v;
  }
  function patientCard(d) {
    return [
      ["Nombre", d.nombre || "—"], ["Ocupación", d.ocupacion || "—"],
      ["Edad", (d.edad || "—") + " años"], ["Sexo", d.sexo || "—"],
      ["Peso", comma(d.peso || "—") + " kg"], ["Talla", comma(d.talla || "—") + " m"],
      ["FC reposo", (d.fcr || "—") + " lpm"], ["PA", d.pa || "—"],
    ];
  }

  // ─────────────────────────────────────────────
  //  EXPORTAR EXCEL (.xls con estilo via HTML)
  // ─────────────────────────────────────────────
  function exportExcel() {
    if (!Object.keys(RES).length) doCalc();
    const d = getDatos();
    const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const fecha = new Date().toLocaleDateString("es-CL");
    let h = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">
<style>
table{border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:11pt}
td,th{border:1px solid #cfe3e1;padding:4px 10px}
.title{background:#2dd4bf;color:#0c1a1c;font-size:18pt;font-weight:bold;text-align:center}
.subtitle{background:#173a3d;color:#e6f0ef;text-align:center;font-size:9pt}
.sec{background:#2dd4bf;color:#0c1a1c;font-weight:bold;font-size:11pt}
.hdr{background:#173a3d;color:#ffffff;font-weight:bold}
.lbl{color:#37474f}.val{font-weight:bold;color:#0c1a1c}.unit{color:#7c9b99;font-size:9pt}
.even{background:#f1f9f8}
</style></head><body><table>
<tr><td class="title" colspan="3">CORPUS · Ficha de Evaluación Antropométrica</td></tr>
<tr><td class="subtitle" colspan="3">${esc(d.nombre || "")} · ${esc(d.sexo || "")} · ${esc(d.edad || "")} años · ${esc(comma(d.peso || ""))} kg · ${esc(comma(d.talla || ""))} m · ${fecha}</td></tr>
<tr><td class="hdr">Campo</td><td class="hdr">Valor</td><td class="hdr">Unidad</td></tr>`;
    collectGroups(d).forEach(([title, rows]) => {
      h += `<tr><td class="sec" colspan="3">${esc(title)}</td></tr>`;
      rows.forEach((r, i) => {
        const cls = i % 2 ? ' class="even"' : "";
        h += `<tr${cls}><td class="lbl">${esc(r[0])}</td><td class="val">${esc(comma(r[1]))}</td><td class="unit">${esc(r[2] || "")}</td></tr>`;
      });
    });
    h += `</table></body></html>`;
    download(new Blob(["﻿" + h], { type: "application/vnd.ms-excel;charset=utf-8" }), "corpus_ficha.xls");
  }

  // ─────────────────────────────────────────────
  //  GRÁFICO FUERA DE PANTALLA → imagen
  // ─────────────────────────────────────────────
  function chartImg(drawFn, args, w, h) {
    const host = document.createElement("div");
    host.style.cssText = `position:fixed;left:-10000px;top:0;width:${w}px;height:${h}px`;
    const cv = document.createElement("canvas");
    cv.style.width = w + "px"; cv.style.height = h + "px";
    host.appendChild(cv); document.body.appendChild(host);
    try { drawFn.apply(null, [cv].concat(args)); } catch (e) {}
    let url = ""; try { url = cv.toDataURL("image/png"); } catch (e) {}
    document.body.removeChild(host);
    return url;
  }

  // ─────────────────────────────────────────────
  //  EXPORTAR PDF (rediseñado)
  // ─────────────────────────────────────────────
  const TEAL = [45, 212, 191], DTEAL = [17, 42, 44], AMBER = [242, 180, 65],
        INK = [28, 42, 42], DIM = [120, 142, 140], TINT = [224, 242, 241], TINT2 = [241, 249, 248];
  function hex2rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function San(s) {
    const m = { "Σ": "S", "⚠": "!", "✓": "OK", "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "≈": "~", "—": "-", "–": "-", "“": '"', "”": '"' };
    s = String(s == null ? "" : s);
    for (const k in m) s = s.split(k).join(m[k]);
    return s.replace(/[^\x00-\xFF]/g, "");
  }
  function exportPDF() {
    if (!Object.keys(RES).length) doCalc();
    const d = getDatos();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const W = 210, mL = 14, mR = 196, bottom = 280;
    const fecha = new Date().toLocaleDateString("es-CL");
    let y = 0;

    // ── Encabezado de marca
    pdf.setFillColor.apply(pdf, DTEAL); pdf.rect(0, 0, W, 26, "F");
    pdf.setFillColor.apply(pdf, TEAL); pdf.rect(0, 26, W, 1.5, "F");
    pdf.setTextColor.apply(pdf, TEAL); pdf.setFont("helvetica", "bold"); pdf.setFontSize(22);
    pdf.text("CORPUS", mL, 16);
    pdf.setTextColor(230, 240, 239); pdf.setFont("helvetica", "normal"); pdf.setFontSize(9);
    pdf.text("Ficha de Evaluacion Antropometrica", mL, 22);
    pdf.setTextColor.apply(pdf, AMBER); pdf.setFontSize(9);
    pdf.text(fecha, mR, 16, { align: "right" });
    y = 34;

    // ── Tarjeta de paciente
    const pc = patientCard(d);
    const cardH = 22;
    pdf.setFillColor.apply(pdf, TINT); pdf.roundedRect(mL, y, mR - mL, cardH, 2, 2, "F");
    pdf.setFontSize(8.5);
    pc.forEach((row, i) => {
      const col = i % 4, rr = Math.floor(i / 4);
      const x = mL + 4 + col * 45.5;
      const yy = y + 7 + rr * 9;
      pdf.setTextColor.apply(pdf, DIM); pdf.setFont("helvetica", "normal");
      pdf.text(San(row[0]), x, yy);
      pdf.setTextColor.apply(pdf, INK); pdf.setFont("helvetica", "bold");
      pdf.text(San(row[1]), x, yy + 4.2);
    });
    y += cardH + 5;

    // ── Resumen destacado (4 tarjetas)
    const cards = [
      ["IMC", RES.imc != null ? comma(RES.imc) + "" : "—", RES.clasificacion_imc || ""],
      ["% Grasa", RES.grasa_pct != null ? comma(RES.grasa_pct) + "%" : "—", RES.clasificacion_grasa || ""],
      ["Somatotipo", RES.somatotipo || "—", RES.somatotipo_clasif || ""],
      ["MLG", RES.masa_magra_kg != null ? comma(RES.masa_magra_kg) + " kg" : "—", "Masa magra"],
    ];
    const cw = (mR - mL - 9) / 4;
    cards.forEach((c, i) => {
      const x = mL + i * (cw + 3);
      pdf.setFillColor.apply(pdf, DTEAL); pdf.roundedRect(x, y, cw, 18, 2, 2, "F");
      pdf.setTextColor.apply(pdf, TEAL); pdf.setFont("helvetica", "normal"); pdf.setFontSize(7.5);
      pdf.text(San(c[0]).toUpperCase(), x + 3, y + 5);
      pdf.setTextColor(245, 250, 249); pdf.setFont("helvetica", "bold"); pdf.setFontSize(12);
      pdf.text(San(c[1]), x + 3, y + 11.5);
      pdf.setTextColor.apply(pdf, AMBER); pdf.setFont("helvetica", "normal"); pdf.setFontSize(6.8);
      pdf.text(San(c[2]), x + 3, y + 16);
    });
    y += 23;

    // ── Secciones
    function footer() {
      const n = pdf.internal.getNumberOfPages();
      for (let p = 1; p <= n; p++) {
        pdf.setPage(p);
        pdf.setDrawColor.apply(pdf, TEAL); pdf.setLineWidth(0.3); pdf.line(mL, 288, mR, 288);
        pdf.setFontSize(7); pdf.setTextColor.apply(pdf, DIM); pdf.setFont("helvetica", "normal");
        pdf.text("CORPUS - ISAK / Heath-Carter / Kerr / Oxford-Henry", mL, 292);
        pdf.text("Pag. " + p + " / " + n, mR, 292, { align: "right" });
      }
    }
    function ensure(hNeeded) { if (y + hNeeded > bottom) { pdf.addPage(); y = 16; } }
    function secBar(t) {
      ensure(14);
      pdf.setFillColor.apply(pdf, TEAL); pdf.roundedRect(mL, y, mR - mL, 7, 1.5, 1.5, "F");
      pdf.setTextColor.apply(pdf, DTEAL); pdf.setFont("helvetica", "bold"); pdf.setFontSize(9.5);
      pdf.text(San(t), mL + 3, y + 4.8); y += 9;
    }
    function row(lbl, val, unit, i) {
      ensure(6);
      if (i % 2 === 0) { pdf.setFillColor.apply(pdf, TINT2); pdf.rect(mL, y - 3.6, mR - mL, 5.6, "F"); }
      pdf.setFontSize(8.6); pdf.setFont("helvetica", "normal"); pdf.setTextColor.apply(pdf, DIM);
      pdf.text(San(lbl), mL + 3, y);
      const cc = CLASIF_COLORS[String(val)];
      if (cc) pdf.setTextColor.apply(pdf, hex2rgb(cc)); else pdf.setTextColor.apply(pdf, INK);
      pdf.setFont("helvetica", "bold");
      pdf.text(San(comma(val)) + (unit ? "  " + San(unit) : ""), mR - 3, y, { align: "right" });
      y += 5.6;
    }
    collectGroups(d).forEach(([title, rows]) => {
      secBar(title);
      rows.forEach((r, i) => row(r[0], r[1], r[2], i));
      y += 2;
    });

    // ── Página de gráficos
    pdf.addPage(); y = 16;
    pdf.setFillColor.apply(pdf, TEAL); pdf.roundedRect(mL, y, mR - mL, 7, 1.5, 1.5, "F");
    pdf.setTextColor.apply(pdf, DTEAL); pdf.setFont("helvetica", "bold"); pdf.setFontSize(9.5);
    pdf.text("Graficos de Evaluacion", mL + 3, y + 4.8); y += 12;
    const sexo = d.sexo || "Masculino";
    const imgs = [
      chartImg(window.CHARTS.drawDonut, [RES], 520, 430),
      chartImg(window.CHARTS.drawSomato, [RES, sexo, null], 520, 470),
      chartImg(window.CHARTS.drawIMC, [RES], 520, 400),
      chartImg(window.CHARTS.drawPliegues, [d], 520, 400),
    ];
    const gw = (mR - mL - 6) / 2;
    const positions = [[mL, y], [mL + gw + 6, y], [mL, y + 92], [mL + gw + 6, y + 92]];
    imgs.forEach((img, i) => {
      if (!img) return;
      const [x, yy] = positions[i];
      pdf.setFillColor.apply(pdf, DTEAL); pdf.roundedRect(x, yy, gw, 86, 2, 2, "F");
      try { pdf.addImage(img, "PNG", x + 2, yy + 2, gw - 4, 82); } catch (e) {}
    });

    footer();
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
    $("btn-csv").onclick = exportExcel;
    $("btn-pdf").onclick = exportPDF;
    $("btn-clear").onclick = clearForm;
    // recalcular la nube de la somatocarta al cambiar sexo
    document.addEventListener("change", e => {
      if (e.target && e.target.id === "f_sexo" && activeTab === "soma") renderTabs();
    });
  }
})();
