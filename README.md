# CORPUS — Ficha de Evaluación Antropométrica (web)

Aplicación **web estática** de cineantropometría: composición corporal, somatotipo, proporcionalidad y rendimiento neuromuscular. Versión web de la app de escritorio CORPUS.

🔗 **App:** https://vgarrido1995.github.io/corpus-antropometria/

## Acceso

La app está protegida por una pantalla de contraseña. El acceso queda registrado en la sesión del navegador.

> ⚠️ **Nota de seguridad:** al ser un sitio estático (GitHub Pages, sin servidor), la verificación de contraseña es **del lado del cliente** (hash SHA-256 en el código). Disuade el acceso casual pero **no es seguridad real** — no introduzcas datos sensibles de pacientes que requieran protección legal.

## Funcionalidades

- **Pliegues con protocolo ISAK** de 1ª/2ª/3ª medición (error >5% → pide 3ª, usa el promedio de las dos más próximas).
- **Composición corporal:** 2C (bicompartimental), 4C (Matiegka/Faulkner), **5C Phantom (Kerr)**.
- **Somatotipo de Heath-Carter** con **somatocarta** (triángulo de Reuleaux + referencias por deporte).
- **Índices:** IMC, ICC, Σ6/Σ8, percentiles por edad/sexo, BSA (Du Bois), índice ponderal, **IMO** (músculo-óseo), proporcionalidad (córmico, envergadura/talla).
- **Metabolismo:** TMB (Harris-Benedict, Mifflin, OMS/FAO, Cunningham, Katch-McArdle, Kleiber, **Oxford/Henry 2005**), GET, **disponibilidad energética** (RED-S).
- **Dinamometría/rendimiento:** handgrip, IMTP, batería de Bosco, leg ext/flex (H/Q), ASH (hombro).
- **Exportar** a CSV y PDF.

## Estructura

```
index.html      · estructura + pantalla de acceso
css/styles.css  · tema teal
js/data.js      · datos de referencia (ISAK / Holway)
js/calc.js      · motor de cálculo
js/charts.js    · gráficos (Canvas)
js/app.js       · interfaz, exportación y control de acceso
```

Sin dependencias de build. PDF vía [jsPDF](https://github.com/parallax/jsPDF) (CDN).

## Referencias

ISAK · Heath & Carter (1990) · Kerr (1988, Phantom de Ross & Wilson) · Henry/Oxford (2005) · Durnin & Womersley (1974) · Du Bois (1916). Datos de referencia de la planilla ISAK de **Francis Holway**.

> Las constantes Phantom del fraccionamiento de 5 componentes provienen de la literatura publicada; conviene validarlas contra una planilla de referencia.
