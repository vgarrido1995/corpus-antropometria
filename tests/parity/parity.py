#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test de paridad Python <-> JavaScript del motor de cálculo de CORPUS.

Pasa una batería de perfiles representativos por el motor de escritorio
(Python, app.py / corpus_calc.py) y por el motor web (JS, js/calc.js vía Node)
y compara campo a campo con tolerancia. Cualquier divergencia se reporta.

Requisitos:
  - App de escritorio disponible (por defecto ../../../ficha_antropometrica,
    o variable de entorno CORPUS_DESKTOP).
  - Node.js en el PATH.

Uso:  python parity.py
Sale con código !=0 si hay divergencias.
"""
import os
import sys
import json
import math
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
DESKTOP = os.environ.get(
    "CORPUS_DESKTOP",
    os.path.normpath(os.path.join(HERE, "..", "..", "..", "ficha_antropometrica")),
)

# ── Importar el motor Python sin abrir la GUI ──
sys.path.insert(0, DESKTOP)
import matplotlib                      # noqa: E402
matplotlib.use("Agg")
_orig_use = matplotlib.use
matplotlib.use = lambda *a, **k: None  # evitar que app.py fuerce TkAgg
try:
    import corpus_calc as engine       # tras el split (paso 2)
except ImportError:
    import app as engine               # antes del split
matplotlib.use = _orig_use
calcular_py = engine.calcular

# ── Batería de perfiles ──
BASE = {
    "nombre": "Test", "ocupacion": "x", "edad": "33", "sexo": "Masculino",
    "peso": "79", "talla": "1.69", "fcr": "65", "pa": "110/60",
    "factor_actividad": "1.78 Moderada", "biotipo": "Mesomorfo",
    "bicipital_m1": "4", "tricipital_m1": "9", "subescapular_m1": "17",
    "suprailiaco_m1": "22", "supraespinal_m1": "12", "abdominal_m1": "21",
    "muslo_m1": "13", "pantorrilla_m1": "6",
    "humeral": "6.9", "femoral": "9.3", "muneca": "6.5",
    "brazo_relajado": "32.1", "brazo_tension": "34.4", "antebrazo": "24.3",
    "torax": "98.3", "cintura": "91.4", "c_umbilical": "93.1", "cadera": "103",
    "muslo_p": "50.1", "pantorrilla_p": "36",
    "biacromial": "40.4", "torax_transverso": "28.5", "torax_ap": "20.9",
    "biiliocrestideo": "28.2", "tobillo_d": "7.0",
    "talla_sentado": "89", "envergadura": "172",
    "acromial_radial": "33", "radial_estiloidea": "26",
    "hg_der": "48", "hg_izq": "44", "imtp_n": "2600",
    "sj_cm": "32", "cmj_cm": "38", "abk_cm": "44",
    "leg_ext_n": "700", "leg_flex_n": "420",
    "ash_i_d": "300", "ash_i_i": "270", "ash_y_d": "250", "ash_y_i": "260",
    "ash_t_d": "200", "ash_t_i": "190",
    "ingesta_kcal": "2800", "gasto_ejercicio_kcal": "600",
    "fc_post": "110", "fc_rec": "80",
}

profiles = []


def add(name, ov=None, cfg=None):
    d = dict(BASE)
    if ov:
        d.update(ov)
    profiles.append({"name": name, "datos": d, "config": cfg or {}})


add("base M 33 Oxford", {}, {"tmb": "Oxford / Henry (2005)"})
add("base F 28", {"sexo": "Femenino", "edad": "28"})
add("M 19", {"edad": "19"})
add("M 45", {"edad": "45"})
add("M 55", {"edad": "55"})
add("M 70", {"edad": "70"})
add("F 19", {"sexo": "Femenino", "edad": "19"})
add("F 45", {"sexo": "Femenino", "edad": "45"})
add("F 70", {"sexo": "Femenino", "edad": "70"})
add("kerr off (sin ISAK)", {"biacromial": "0", "tobillo_d": "0"})
add("pliegue 2da cercana", {"tricipital_m2": "9.3"})
add("pliegue 2da lejana (need3)", {"tricipital_m2": "12"})
add("pliegue 3ra medicion", {"tricipital_m2": "12", "tricipital_m3": "11.8"})
add("TMB Harris-Benedict", {}, {"tmb": "Harris-Benedict (1919)"})
add("TMB Mifflin", {}, {"tmb": "Mifflin-St Jeor (1990)"})
add("TMB OMS/FAO", {}, {"tmb": "OMS/FAO (1985)"})
add("TMB Cunningham", {}, {"tmb": "Cunningham (1991)"})
add("TMB Katch-McArdle", {}, {"tmb": "Katch-McArdle"})
add("TMB Kleiber", {}, {"tmb": "Kleiber (1975)"})
add("densidad Jackson M", {}, {"densidad": "Jackson & Pollock 3 pl. (♂)"})
add("densidad Jackson F", {"sexo": "Femenino"}, {"densidad": "Jackson & Pollock 3 pl. (♀)"})
add("grasa Brozek", {}, {"grasa_pct": "Brozek (1963)"})
add("fcm Tanaka", {}, {"fcm": "Tanaka — 208 − 0.7×edad"})
add("fcm Nes", {}, {"fcm": "Nes — 211 − 0.64×edad"})
_dyn0 = {k: "0" for k in ["hg_der", "hg_izq", "imtp_n", "sj_cm", "cmj_cm", "abk_cm",
                          "leg_ext_n", "leg_flex_n", "ash_i_d", "ash_i_i",
                          "ash_y_d", "ash_y_i", "ash_t_d", "ash_t_i"]}
add("sin dinamometria", _dyn0)
add("sin disponibilidad energetica", {"ingesta_kcal": "0", "gasto_ejercicio_kcal": "0"})
add("delgado joven", {"edad": "22", "peso": "62", "talla": "1.75",
                      "tricipital_m1": "6", "subescapular_m1": "8",
                      "abdominal_m1": "9", "muslo_m1": "7"})
add("robusto mayor", {"edad": "58", "peso": "104", "talla": "1.78",
                      "tricipital_m1": "20", "subescapular_m1": "28",
                      "abdominal_m1": "32", "muslo_m1": "24"})

# ── Resultados Python ──
py_results = [calcular_py(p["datos"], p["config"]) for p in profiles]

# ── Resultados JS (Node) ──
prof_path = os.path.join(HERE, "_profiles.json")
js_path = os.path.join(HERE, "_js_results.json")
with open(prof_path, "w", encoding="utf-8") as f:
    json.dump(profiles, f, ensure_ascii=False)
subprocess.run(["node", os.path.join(HERE, "run_js.cjs"), prof_path, js_path], check=True)
with open(js_path, "r", encoding="utf-8") as f:
    js_results = json.load(f)

# ── Comparación ──
ABS_TOL = 0.02     # absorbe diferencias de modo de redondeo (banker's vs half-up)
REL_TOL = 0.002    # 0.2 %
SKIP = {"_error"}  # claves internas a ignorar


def close(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if abs(a - b) <= ABS_TOL:
            return True
        denom = max(abs(a), abs(b), 1e-9)
        return abs(a - b) / denom <= REL_TOL
    return a == b


def norm_alerta(v):
    # _pliegues_alerta: lista de [label, err] -> set de labels
    try:
        return sorted(x[0] for x in v)
    except Exception:
        return v


total_keys = 0
diffs = []
for prof, rp, rj in zip(profiles, py_results, js_results):
    keys = (set(rp) | set(rj)) - SKIP
    for k in sorted(keys):
        a, b = rp.get(k), rj.get(k)
        if k == "_pliegues_alerta":
            a, b = norm_alerta(a), norm_alerta(b)
        total_keys += 1
        if not close(a, b):
            diffs.append((prof["name"], k, a, b))

print(f"Perfiles: {len(profiles)}  -  comparaciones de campo: {total_keys}")
if not diffs:
    print("\n[OK] Paridad TOTAL Python <-> JS. Sin divergencias.")
else:
    print(f"\n[FALLA] {len(diffs)} divergencia(s):\n")
    for name, k, a, b in diffs:
        print(f"  - {name:28s} {k:22s} PY={a!r}  JS={b!r}")

# limpieza
for p in (prof_path, js_path):
    try:
        os.remove(p)
    except OSError:
        pass

sys.exit(1 if diffs else 0)
