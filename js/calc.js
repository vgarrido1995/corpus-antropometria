// calc.js — Motor de cálculo de CORPUS (porte de calcular() de app.py).
// Usa window.REF (data.js).
(function () {
  const REF = window.REF;

  function num(v) {
    const f = parseFloat(v);
    return isNaN(f) ? 0 : f;
  }
  function round(v, n) {
    const p = Math.pow(10, n);
    return Math.round(v * p) / p;
  }
  function log10(x) { return Math.log(x) / Math.LN10; }

  // ── Protocolo ISAK de medición repetida de un pliegue ──
  function pliegueFinal(m1, m2, m3) {
    m3 = m3 || 0;
    if (m2 <= 0) return [m1 > 0 ? m1 : 0, null, false];
    const mean12 = (m1 + m2) / 2;
    const err = mean12 > 0 ? Math.abs(m1 - m2) / mean12 * 100 : 0;
    if (err <= 5 || m3 <= 0) return [round(mean12, 2), round(err, 1), err > 5];
    const pares = [
      [Math.abs(m1 - m2), (m1 + m2) / 2],
      [Math.abs(m1 - m3), (m1 + m3) / 2],
      [Math.abs(m2 - m3), (m2 + m3) / 2],
    ].sort((a, b) => a[0] - b[0]);
    return [round(pares[0][1], 2), round(err, 1), false];
  }
  window.pliegueFinal = pliegueFinal;

  // ── Percentil interpolado ──
  function ageBucket(edad) {
    if (edad < 29) return "18-29";
    if (edad < 39) return "29-39";
    if (edad < 49) return "39-49";
    if (edad < 59) return "49-59";
    if (edad < 69) return "59-69";
    return "Mayor de 69";
  }
  function percentil(edad, sexo, metric, value) {
    if (value == null || value <= 0) return null;
    const b = REF.PERCENTILES[ageBucket(edad)];
    if (!b) return null;
    const suf = sexo === "Masculino" ? "_h" : "_m";
    const xs = b[metric + suf], ps = b.pct;
    if (!xs || !ps) return null;
    if (value <= xs[0]) return ps[0];
    if (value >= xs[xs.length - 1]) return ps[ps.length - 1];
    for (let i = 1; i < xs.length; i++) {
      if (value <= xs[i]) {
        const x0 = xs[i - 1], x1 = xs[i], p0 = ps[i - 1], p1 = ps[i];
        if (x1 === x0) return p1;
        return round(p0 + (p1 - p0) * (value - x0) / (x1 - x0), 1);
      }
    }
    return ps[ps.length - 1];
  }
  window.percentil = percentil;

  function calcular(d, config) {
    config = config || {};
    const res = { _pliegues_alerta: [] };
    try {
      const ff = (k) => num(d[k]);
      function pli(base, label) {
        const m1 = ff(base + "_m1"), m2 = ff(base + "_m2"), m3 = ff(base + "_m3");
        if (m1 <= 0 && m2 <= 0 && m3 <= 0) return ff(base);
        const r = pliegueFinal(m1, m2, m3);
        res["err_" + base] = r[1];
        res["pl_" + base] = r[0];
        if (r[2]) res._pliegues_alerta.push([label, r[1]]);
        return r[0];
      }

      const edad = num(d.edad), peso = num(d.peso), talla = num(d.talla);
      const fcr = num(d.fcr), sexo = d.sexo;
      const tallaCm = talla * 100;

      const bici = pli("bicipital", "Bicipital");
      const tri = pli("tricipital", "Tricipital");
      const sub = pli("subescapular", "Subescapular");
      const supil = pli("suprailiaco", "Cresta ilíaca");
      const abd = pli("abdominal", "Abdominal");
      const muslo = pli("muslo", "Muslo frontal");
      const panto = pli("pantorrilla", "Pantorrilla medial");
      const supraesp = pli("supraespinal", "Supraespinal");

      const humeral = ff("humeral"), femoral = ff("femoral"), muneca = ff("muneca");
      const p_cintura = ff("cintura"), p_cadera = ff("cadera");
      const fc_post = ff("fc_post"), fc_rec = ff("fc_rec");

      const biacromial = ff("biacromial"), torax_tr = ff("torax_transverso");
      const torax_ap = ff("torax_ap"), biiliocr = ff("biiliocrestideo"), tobillo_d = ff("tobillo_d");
      const per_brazo_tension = ff("brazo_tension"), per_antebrazo = ff("antebrazo");
      const per_torax = ff("torax"), per_muslo = ff("muslo_p"), per_pantorrilla = ff("pantorrilla_p");
      const ingesta_kcal = ff("ingesta_kcal"), gasto_ej_kcal = ff("gasto_ejercicio_kcal");

      // ── FCM
      const fcm = config.fcm || "Fox";
      if (fcm.indexOf("Tanaka") >= 0) res.fcm = round(208 - 0.7 * edad, 1);
      else if (fcm.indexOf("Nes") >= 0) res.fcm = round(211 - 0.64 * edad, 1);
      else res.fcm = round(220 - edad, 1);

      // ── Sumatorias
      const suma6 = tri + sub + supraesp + abd + muslo + panto;
      const suma8 = suma6 + bici + supil;
      res.suma6_pliegues = round(suma6, 2);
      res.suma8_pliegues = round(suma8, 2);
      res.suma_pliegues = round(suma8, 2);
      const suma_pli = suma8;

      // ── Densidad corporal
      const dcf = config.densidad || "Durnin";
      const sum_dw = bici + tri + sub + supil;
      let dc = 0;
      if (suma_pli > 0) {
        if (dcf.indexOf("Jackson") >= 0 && dcf.indexOf("♂") >= 0) {
          const s = bici + abd + muslo;
          dc = 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * edad;
        } else if (dcf.indexOf("Jackson") >= 0 && dcf.indexOf("♀") >= 0) {
          const s = tri + supil + muslo;
          dc = 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * edad;
        } else if (sum_dw > 0) {
          const ls = log10(sum_dw);
          let c, k;
          if (sexo === "Masculino") {
            if (edad < 20) { c = 1.1620; k = 0.0630; }
            else if (edad < 30) { c = 1.1631; k = 0.0632; }
            else if (edad < 40) { c = 1.1422; k = 0.0544; }
            else if (edad < 50) { c = 1.1620; k = 0.0700; }
            else { c = 1.1715; k = 0.0779; }
          } else {
            if (edad < 20) { c = 1.1549; k = 0.0678; }
            else if (edad < 30) { c = 1.1599; k = 0.0717; }
            else if (edad < 40) { c = 1.1423; k = 0.0632; }
            else if (edad < 50) { c = 1.1333; k = 0.0612; }
            else { c = 1.1339; k = 0.0645; }
          }
          dc = c - k * ls;
        }
      }
      res.densidad_corporal = round(dc, 5);

      // ── Grasa %
      const gf = config.grasa_pct || "Siri";
      let gc_pct = 0;
      if (dc > 0) {
        if (gf.indexOf("Brozek") >= 0) gc_pct = (4.57 / dc - 4.142) * 100;
        else gc_pct = (4.95 / dc - 4.5) * 100;
      }
      res.grasa_pct = round(gc_pct, 2);

      // ── Bicompartimental
      let masa_magra_2c = 0;
      if (gc_pct > 0 && peso > 0) {
        const mg = peso * gc_pct / 100;
        masa_magra_2c = peso - mg;
        res.masa_grasa_kg = round(mg, 2);
        res.masa_magra_kg = round(masa_magra_2c, 2);
        res.masa_magra_pct = round(masa_magra_2c / peso * 100, 1);
      } else {
        res.masa_grasa_kg = res.masa_magra_kg = res.masa_magra_pct = null;
      }

      // ── 4 componentes (Faulkner / Rocha / Würch)
      const sum4 = tri + sub + supil + abd;
      const pct_grasa_faulkner = 5.783 + 0.153 * sum4;
      const masa_grasa = peso * pct_grasa_faulkner / 100;
      const masa_osea = 3.02 * Math.pow(talla * talla * femoral * muneca * 400, 0.712) / 1000;
      const masa_residual = sexo === "Masculino" ? peso * 0.241 : peso * 0.209;
      const masa_muscular = peso - (masa_grasa + masa_osea + masa_residual);
      res.masa_grasa = round(masa_grasa, 2);
      res.masa_osea = round(masa_osea, 2);
      res.masa_residual = round(masa_residual, 2);
      res.masa_muscular = round(masa_muscular, 2);
      if (peso > 0) {
        res.masa_grasa_pct = round(masa_grasa / peso * 100, 1);
        res.masa_osea_pct = round(masa_osea / peso * 100, 1);
        res.masa_residual_pct = round(masa_residual / peso * 100, 1);
        res.masa_muscular_pct = round(masa_muscular / peso * 100, 1);
      }

      // ── IMC, ICC
      res.imc = round(peso / (talla * talla), 2);
      res.icc = p_cadera > 0 ? round(p_cintura / p_cadera, 4) : 0;

      // ── Ruffier-Dickson
      if (fc_post > 0 && fc_rec > 0) {
        const rd = ((fcr + fc_post + fc_rec) - 200) / 10;
        res.ruffier_dickson = round(rd, 2);
        res.ruffier_clasif = rd < 0 ? "Excelente" : rd < 5 ? "Muy bueno" :
          rd < 10 ? "Bueno" : rd < 15 ? "Regular" : "Insuficiente";
      } else { res.ruffier_dickson = null; res.ruffier_clasif = null; }

      // ── FFM y TMB
      const ffm = gc_pct > 0 ? peso * (1 - gc_pct / 100) : 0;
      const tmbf = config.tmb || "Harris-Benedict";
      let tmb;
      if (tmbf.indexOf("Mifflin") >= 0) {
        tmb = sexo === "Masculino" ? 10 * peso + 6.25 * tallaCm - 5 * edad + 5
          : 10 * peso + 6.25 * tallaCm - 5 * edad - 161;
      } else if (tmbf.indexOf("OMS") >= 0 || tmbf.indexOf("FAO") >= 0) {
        tmb = sexo === "Masculino" ? (edad < 30 ? 15.3 * peso + 679 : 11.6 * peso + 879)
          : (edad < 30 ? 14.7 * peso + 496 : 8.7 * peso + 829);
      } else if (tmbf.indexOf("Cunningham") >= 0) {
        tmb = ffm > 0 ? 500 + 22 * ffm : 0;
      } else if (tmbf.indexOf("Katch") >= 0) {
        tmb = ffm > 0 ? 370 + 21.6 * ffm : 0;
      } else if (tmbf.indexOf("Kleiber") >= 0) {
        tmb = 70 * Math.pow(peso, 0.75);
      } else if (tmbf.indexOf("Oxford") >= 0 || tmbf.indexOf("Henry") >= 0) {
        const H = talla;
        if (sexo === "Masculino") {
          tmb = edad < 18 ? 15.6 * peso + 266 * H + 299 : edad < 30 ? 14.4 * peso + 313 * H - 113
            : edad < 60 ? 11.4 * peso + 541 * H - 137 : 11.4 * peso + 541 * H - 256;
        } else {
          tmb = edad < 18 ? 9.40 * peso + 249 * H + 462 : edad < 30 ? 10.4 * peso + 615 * H - 282
            : edad < 60 ? 8.18 * peso + 502 * H - 11.6 : 8.52 * peso + 421 * H + 10.7;
        }
      } else {
        tmb = sexo === "Masculino" ? 66 + 13.7 * peso + 5 * tallaCm - 6.8 * edad
          : 655 + 9.6 * peso + 1.8 * tallaCm - 4.7 * edad;
      }
      res.tmb = round(tmb, 2);
      res.mlg = ffm > 0 ? round(ffm, 2) : null;

      // ── GET
      let factor = null;
      const ftxt = String(d.factor_actividad || "");
      const m = ftxt.match(/\d+[.,]?\d*/);
      if (m) factor = parseFloat(m[0].replace(",", "."));
      if (!factor || factor <= 0) {
        for (const cat in REF.ACTIVITY_FACTORS) {
          if (ftxt.toLowerCase().indexOf(cat.toLowerCase()) >= 0) {
            factor = REF.ACTIVITY_FACTORS[cat][sexo]; break;
          }
        }
      }
      if (factor && factor > 0) {
        res.factor_actividad_val = round(factor, 2);
        res.get = round(tmb * factor, 1);
      } else { res.factor_actividad_val = null; res.get = null; }

      // ── Disponibilidad energética
      if (ingesta_kcal > 0 && masa_magra_2c > 0) {
        const ea = (ingesta_kcal - gasto_ej_kcal) / masa_magra_2c;
        res.disp_energetica = round(ea, 1);
        res.disp_energetica_clasif = ea >= 45 ? "Óptima" : ea >= 30 ? "Reducida" : "Baja (LEA)";
      } else { res.disp_energetica = null; res.disp_energetica_clasif = null; }

      // ── Clasificaciones
      const imc = res.imc;
      res.clasificacion_imc = imc < 18.5 ? "Bajo peso" : imc < 25 ? "Normal" : imc < 30 ? "Sobrepeso"
        : imc < 35 ? "Obesidad I" : imc < 40 ? "Obesidad II" : "Obesidad III";
      const icc = res.icc;
      if (sexo === "Masculino")
        res.tipo_obesidad = icc >= 1.0 ? "Androide" : icc >= 0.95 ? "Riesgo Androide" : "Ginoide";
      else
        res.tipo_obesidad = icc >= 0.85 ? "Androide" : icc >= 0.80 ? "Riesgo Androide" : "Ginoide";
      const gc = res.grasa_pct;
      if (sexo === "Masculino")
        res.clasificacion_grasa = gc < 6 ? "Muy bajo" : gc < 14 ? "Atlético" : gc < 18 ? "Óptimo" : gc < 25 ? "Aceptable" : "Exceso";
      else
        res.clasificacion_grasa = gc < 14 ? "Muy bajo" : gc < 21 ? "Atlético" : gc < 25 ? "Óptimo" : gc < 32 ? "Aceptable" : "Exceso";

      // ── Somatotipo Heath-Carter
      const sf3 = supraesp > 0 ? supraesp : supil;
      const sum3sf = tri + sub + sf3;
      const xc = tallaCm > 0 ? sum3sf * (170.18 / tallaCm) : 0;
      let endo = xc > 0 ? (-0.7182 + 0.1451 * xc - 0.00068 * xc * xc + 0.0000014 * xc * xc * xc) : 0;
      endo = Math.max(endo, 0.1);
      const brazo_corr = per_brazo_tension - tri / 10;
      const pant_corr = per_pantorrilla - panto / 10;
      let meso = (humeral > 0 && femoral > 0 && tallaCm > 0)
        ? (0.858 * humeral + 0.601 * femoral + 0.188 * brazo_corr + 0.161 * pant_corr - 0.131 * tallaCm + 4.50) : 0;
      meso = Math.max(meso, 0.1);
      const hwr = peso > 0 ? tallaCm / Math.pow(peso, 1 / 3) : 0;
      let ecto = hwr >= 40.75 ? 0.732 * hwr - 28.58 : hwr > 38.25 ? 0.463 * hwr - 17.63 : 0.1;
      ecto = Math.max(ecto, 0.1);
      res.endomorfia = round(endo, 1); res.mesomorfia = round(meso, 1); res.ectomorfia = round(ecto, 1);
      res.somatotipo = `${endo.toFixed(1)} - ${meso.toFixed(1)} - ${ecto.toFixed(1)}`;
      res.hwr = round(hwr, 2);
      res.somato_x = round(ecto - endo, 2);
      res.somato_y = round(2 * meso - (endo + ecto), 2);
      const cmap = { Endo: "Endomorfo", Meso: "Mesomorfo", Ecto: "Ectomorfo" };
      const comps = { Endo: endo, Meso: meso, Ecto: ecto };
      const dom = Object.keys(comps).reduce((a, b) => comps[a] >= comps[b] ? a : b);
      res.somatotipo_clasif = (Math.max(endo, meso, ecto) - Math.min(endo, meso, ecto) <= 1.0) ? "Central" : cmap[dom];

      // ── BSA, índice ponderal
      const bsa = 0.007184 * Math.pow(peso, 0.425) * Math.pow(tallaCm, 0.725);
      res.bsa = round(bsa, 3);
      res.indice_ponderal = round(hwr, 2);

      // ── Percentiles
      const sum3pct = sub + sf3 + abd;
      res.suma3_percentil = round(sum3pct, 1);
      res.pct_imc = percentil(edad, sexo, "bmi", res.imc);
      res.pct_icc = res.icc ? percentil(edad, sexo, "whr", res.icc) : null;
      res.pct_sum3 = percentil(edad, sexo, "s3", sum3pct);

      // ── 5 componentes Phantom (Kerr)
      const H = tallaCm, kratio = H > 0 ? 170.18 / H : 0;
      const zmass = (zmean, key) => {
        const pm = REF.PHANTOM_MASS[key][0], ps = REF.PHANTOM_MASS[key][1];
        return (zmean * ps + pm) * Math.pow(H / 170.18, 3);
      };
      const kerr_ok = H > 0 && supraesp > 0 && biacromial > 0 && torax_tr > 0 && torax_ap > 0 &&
        biiliocr > 0 && tobillo_d > 0 && per_brazo_tension > 0 && per_antebrazo > 0 &&
        per_torax > 0 && per_muslo > 0 && per_pantorrilla > 0;
      if (kerr_ok) {
        const PI = Math.PI;
        const zavg = (obj, table) => {
          const zs = [];
          for (const k in obj) { const pm = table[k][0], ps = table[k][1]; zs.push((obj[k] * kratio - pm) / ps); }
          return zs.reduce((a, b) => a + b, 0) / zs.length;
        };
        const m_adip = zmass(zavg({ triceps: tri, subescapular: sub, supraespinal: supraesp, abdominal: abd, muslo: muslo, pantorrilla: panto }, REF.PHANTOM_SKINFOLDS), "adiposa");
        const m_musc = zmass(zavg({ brazo: per_brazo_tension - PI * (tri / 10), antebrazo: per_antebrazo, torax: per_torax - PI * (sub / 10), muslo: per_muslo - PI * (muslo / 10), pantorrilla: per_pantorrilla - PI * (panto / 10) }, REF.PHANTOM_GIRTHS_CORR), "muscular");
        const m_ose = zmass(zavg({ biacromial: biacromial, humeral: humeral, femoral: femoral, muneca: muneca, tobillo: tobillo_d }, REF.PHANTOM_BREADTHS), "osea");
        const m_res = zmass(zavg({ torax_trans: torax_tr, torax_ap: torax_ap, biiliocrestideo: biiliocr, biacromial: biacromial }, REF.PHANTOM_BREADTHS), "residual");
        const espesor = REF.SKIN_THICKNESS[sexo] || 2.0;
        const m_piel = (bsa * 10000) * (espesor / 10) * 1.05 / 1000;
        const suma5 = m_adip + m_musc + m_ose + m_res + m_piel;
        res.k_adiposa = round(m_adip, 2); res.k_muscular = round(m_musc, 2);
        res.k_osea = round(m_ose, 2); res.k_residual = round(m_res, 2); res.k_piel = round(m_piel, 2);
        res.k_suma5 = round(suma5, 2); res.k_dif_peso = round(suma5 - peso, 2);
        if (peso > 0) {
          res.k_adiposa_pct = round(m_adip / peso * 100, 1);
          res.k_muscular_pct = round(m_musc / peso * 100, 1);
          res.k_osea_pct = round(m_ose / peso * 100, 1);
          res.k_residual_pct = round(m_res / peso * 100, 1);
          res.k_piel_pct = round(m_piel / peso * 100, 1);
        }
      } else {
        ["k_adiposa", "k_muscular", "k_osea", "k_residual", "k_piel", "k_suma5", "k_dif_peso"].forEach(k => res[k] = null);
      }

      // ── IMO
      const mm_imo = res.k_muscular || res.masa_muscular;
      const mo_imo = res.k_osea || res.masa_osea;
      res.imo = (mm_imo && mo_imo && mo_imo > 0) ? round(mm_imo / mo_imo, 2) : null;

      // ── Longitudes / proporcionalidad
      const talla_sentado = ff("talla_sentado"), envergadura = ff("envergadura");
      res.indice_cormico = (talla_sentado > 0 && tallaCm > 0) ? round(talla_sentado / tallaCm * 100, 1) : null;
      res.env_talla = (envergadura > 0 && tallaCm > 0) ? round(envergadura / tallaCm, 3) : null;

      // ── Dinamometría
      const hg_d = ff("hg_der"), hg_i = ff("hg_izq"), imtp = ff("imtp_n");
      const sj = ff("sj_cm"), cmj = ff("cmj_cm"), abk = ff("abk_cm");
      const legext = ff("leg_ext_n"), legflex = ff("leg_flex_n");
      const asim = (a, b) => { const mx = Math.max(a, b); return mx > 0 ? round(Math.abs(a - b) / mx * 100, 1) : null; };
      if (hg_d > 0 || hg_i > 0) {
        res.hg_total = round(hg_d + hg_i, 1);
        res.hg_asimetria = asim(hg_d, hg_i);
        res.hg_relativo = peso > 0 ? round((hg_d + hg_i) / peso, 2) : null;
      } else { res.hg_total = res.hg_asimetria = res.hg_relativo = null; }
      res.imtp_rel = imtp > 0 ? (peso > 0 ? round(imtp / peso, 2) : null) : null;
      res.bosco_ie = (sj > 0 && cmj > 0) ? round((cmj - sj) / sj * 100, 1) : null;
      res.bosco_brazos = (cmj > 0 && abk > 0) ? round((abk - cmj) / cmj * 100, 1) : null;
      res.hq_ratio = (legext > 0 && legflex > 0) ? round(legflex / legext * 100, 1) : null;
      ["i", "y", "t"].forEach(pos => {
        const a = ff("ash_" + pos + "_d"), b = ff("ash_" + pos + "_i");
        res["ash_" + pos + "_asim"] = (a > 0 || b > 0) ? asim(a, b) : null;
      });

    } catch (e) {
      res._error = String(e && e.message ? e.message : e);
    }
    return res;
  }
  window.calcular = calcular;
})();
