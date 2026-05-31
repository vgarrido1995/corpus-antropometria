# Test de paridad Python ↔ JavaScript

El motor de cálculo de CORPUS existe en dos implementaciones:

- **Escritorio (Python):** `ficha_antropometrica/corpus_calc.py`
- **Web (JavaScript):** `corpus-antropometria/js/calc.js`

Para evitar que diverjan al corregir una fórmula, este test pasa una batería de
perfiles representativos por **ambos motores** y compara el resultado **campo a
campo con tolerancia**. Cualquier diferencia se reporta y el test falla.

## Qué cubre

28 perfiles que combinan: hombre/mujer, varias edades (19–70), con y sin medidas
ISAK (con/sin fraccionamiento de Kerr), 1ª/2ª/3ª medición de pliegues, las 7
fórmulas de TMB, las variantes de densidad (Durnin & Womersley / Jackson ♂/♀),
grasa (Siri / Brozek), FCM (Fox / Tanaka / Nes), con y sin dinamometría y
disponibilidad energética, y casos extremos (delgado joven / robusto mayor).
≈2400 comparaciones de campo por corrida.

## Cómo ejecutarlo

Requisitos: **Python** con las dependencias del escritorio (matplotlib, fpdf2,
customtkinter, numpy) y **Node.js** en el PATH.

```bash
cd tests/parity
python parity.py
```

- Por defecto busca la app de escritorio en `../../../ficha_antropometrica`.
  Si está en otra ruta: `set CORPUS_DESKTOP=C:\ruta\ficha_antropometrica` (Windows)
  o `export CORPUS_DESKTOP=/ruta/ficha_antropometrica`.
- Sale con código `0` si hay paridad total, `1` si hay divergencias (las lista).

## Tolerancia

Se admite una diferencia absoluta ≤ 0.02 o relativa ≤ 0.2 % para absorber las
diferencias de **modo de redondeo** (Python usa "banker's rounding" y JavaScript
`Math.round` redondea 0.5 hacia arriba). Una divergencia real de fórmula produce
diferencias mayores y se detecta.

## Archivos

- `parity.py` — orquestador (define los perfiles, corre Python, invoca Node, compara).
- `run_js.cjs` — carga `js/data.js` + `js/calc.js` y calcula los perfiles con el motor web.
