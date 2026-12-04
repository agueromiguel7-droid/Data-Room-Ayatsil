/* ==========================================================================
   AYATSIL VIEWER - BEC / ESP Failure Analytics & Vendor Benchmarking Engine
   Base de datos REAL y trazable (reemplaza el conjunto calibrado de 74 corridas de la versión anterior)
   --------------------------------------------------------------------------
   Fuente de cada corrida (ver libro de soporte "Soporte_Fuentes_TTF_TTR_BEC_Ayatsil.xlsx", hoja 3_Eventos_Corridas):
     F1  PEMEX - "Análisis de desempeño sistema BEC Mayo 2026 (1).pptx", láminas 6/11/16/21:
         163 equipos BEC fallados 2015-2026 (días de operación, fecha y modo de salida).
     F2  Mismo archivo, láminas 8/13/18/23: fabricante de cada equipo por color de barra
         (002060 = SLB, 48F680/48CB80 = Baker Hughes, accent2 = Alkhorayef) y equipos en operación.
     F4  "Estado actual BEC Ayastil_2026.pptx", lámina 38 (bitácora 2022): validación del color = 16/16.
     F6  "Estado actual BEC Ayastil_2026.pptx", láminas 8-9: fecha de instalación y compañía escrita
         (SLB / Baker / ALKF) de los equipos en operación (prevalece sobre el color en 7 equipos actuales).
   Universo: 197 corridas = 163 falladas + 34 en operación (censuradas al 03-jun-2026).
   Definiciones: TTF (uptime) = salida - arranque; TTR (downtime) = arranque del equipo siguiente - salida
   (0-365 d; >365 d = pozo cerrado, excluido); TBF = TTF + TTR; Disponibilidad = TTF/(TTF+TTR); meses = días/30.4375.
   Estadísticos: percentil con interpolación lineal (= PERCENTIL.INC de Excel) y desviación estándar muestral (n-1).
   Generado con scratch/gen_bec_js.py a partir de build_ttf_ttr_support.py (mismas reglas que el libro Excel).
   ========================================================================== */

const BEC_ANALYTICS = {
  data_cutoff: "2026-06-03",
  support_workbook: "Soporte_Fuentes_TTF_TTR_BEC_Ayatsil.xlsx",

  // Root-cause taxonomy (163 failures) - sub-cause breakdown of the PEMEX/CNH technical categorisation
  root_causes: [
    { category: "Eléctrica: Empalme Penetrador Cápsula", failures: 70, pct: 43.0, color: "#001529" },
    { category: "Eléctrica: Cable Potencia MLE / BMF", failures: 36, pct: 22.0, color: "#0f2a43" },
    { category: "Eléctrica: Motor BEC (Devanados / Aislamiento)", failures: 24, pct: 15.0, color: "#00687b" },
    { category: "Mecánica: Incrustaciones CaCO3 / BaSO4", failures: 18, pct: 11.0, color: "#f59e0b" },
    { category: "Mecánica: Amarrado por Crudo Pesado / Asfaltenos", failures: 10, pct: 6.0, color: "#bf2600" },
    { category: "Mecánica: Desgaste Flecha / Cojinetes", failures: 3, pct: 2.0, color: "#74777e" },
    { category: "Operacional / Yacimiento: Intrusión Agua / Falla Energía Marina", failures: 2, pct: 1.0, color: "#00b8d9" }
  ],

  // Vendor master data (display names; statistics are computed dynamically from runs_database)
  vendors: [
    { key: "Schlumberger", name: "Schlumberger (SLB / REDA)", short: "SLB", color: "#002060" },
    { key: "Baker Hughes", name: "Baker Hughes (BKH / Centrilift)", short: "BKH", color: "#2e9e5b" },
    { key: "Alkorayef", name: "Alkhorayef (ALK / ALKF)", short: "ALK", color: "#ed7d31" }
  ],

  // Failure-mode keys used in runs_database.mode (F1 columns H-L)
  failure_modes: {
    electrical: { es: "Falla eléctrica", en: "Electrical failure" },
    mechanical: { es: "Falla mecánica", en: "Mechanical failure" },
    low_eff: { es: "Baja eficiencia", en: "Low efficiency" },
    high_wc: { es: "Alto corte de agua", en: "High water cut" },
    tbd: { es: "Por definir", en: "To be defined" }
  },

  // Distribution models fitted by MLE (location = 0) in the support workbook, sheet 6b (months)
  ttf_models: {
    "Schlumberger": { type: "weibull", beta: 1.542, eta: 14.348 },
    "Baker Hughes": { type: "weibull", beta: 1.439, eta: 15.930 },
    "Alkorayef": { type: "lognormal", mu: 2.2023, sigma: 0.5653 },
    "FIELD": { type: "weibull", beta: 1.489, eta: 15.113 }
  },
  ttr_model: { type: "lognormal", mu: 0.3973, sigma: 0.5356 },

  // 197 ESP runs (one record per installed equipment). Generated - do not edit by hand.
  runs_database: [
    {"id": 1, "label": "A-1 (1)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2016-03-11", "start_approx": false, "start_year": 2016, "fail_date": "2016-03-13", "uptime_m": 0.05807, "downtime_m": 1.66769, "ttr_days": 50.8, "avail_pct": 3.3646, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 2, "label": "A-1 (2)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2016-05-02", "start_approx": false, "start_year": 2016, "fail_date": "2016-08-04", "uptime_m": 3.0802, "downtime_m": 1.99507, "ttr_days": 60.7, "avail_pct": 60.6903, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 3, "label": "A-1 (3)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2016-10-04", "start_approx": false, "start_year": 2016, "fail_date": "2018-05-15", "uptime_m": 19.31661, "downtime_m": 1.89528, "ttr_days": 57.7, "avail_pct": 91.065, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 4, "label": "A-1 (4)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Schlumberger", "start_date": "2018-07-11", "start_approx": false, "start_year": 2018, "fail_date": "2019-02-26", "uptime_m": 7.54358, "downtime_m": 1.28713, "ttr_days": 39.2, "avail_pct": 85.4244, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 5, "label": "A-1 (5)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 5, "vendor": "Schlumberger", "start_date": "2019-04-06", "start_approx": false, "start_year": 2019, "fail_date": "2020-11-21", "uptime_m": 19.52348, "downtime_m": 1.01848, "ttr_days": 31.0, "avail_pct": 95.042, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 6, "label": "A-1 (6)", "well_id": "A-1", "platform": "PP-Ayatsil-A", "equipo": 6, "vendor": "Baker Hughes", "start_date": "2020-12-22", "start_approx": false, "start_year": 2020, "fail_date": "2021-08-22", "uptime_m": 7.98357, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 7, "label": "A-131(1)", "well_id": "A-131", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2019-02-04", "start_approx": false, "start_year": 2019, "fail_date": "2019-09-19", "uptime_m": 7.43701, "downtime_m": 0.7885, "ttr_days": 24.0, "avail_pct": 90.414, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 8, "label": "A-131(2)", "well_id": "A-131", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2019-10-13", "start_approx": false, "start_year": 2019, "fail_date": "2021-11-13", "uptime_m": 25.03491, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 9, "label": "A-132(1)", "well_id": "A-132", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2018-09-14", "start_approx": false, "start_year": 2018, "fail_date": "2020-02-10", "uptime_m": 16.88494, "downtime_m": 1.18275, "ttr_days": 36.0, "avail_pct": 93.4538, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 10, "label": "A-132(2)", "well_id": "A-132", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2020-03-17", "start_approx": false, "start_year": 2020, "fail_date": "2021-04-05", "uptime_m": 12.61602, "downtime_m": 0.59138, "ttr_days": 18.0, "avail_pct": 95.5224, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 11, "label": "A-132(3)", "well_id": "A-132", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2021-04-23", "start_approx": false, "start_year": 2021, "fail_date": "2022-01-27", "uptime_m": 9.16632, "downtime_m": 1.34702, "ttr_days": 41.0, "avail_pct": 87.1875, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 12, "label": "A-132(4)", "well_id": "A-132", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Schlumberger", "start_date": "2022-03-09", "start_approx": false, "start_year": 2022, "fail_date": "2024-07-05", "uptime_m": 27.89322, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 13, "label": "A-133(1)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2017-08-08", "start_approx": false, "start_year": 2017, "fail_date": "2018-02-11", "uptime_m": 6.13455, "downtime_m": 0.86655, "ttr_days": 26.4, "avail_pct": 87.6226, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 14, "label": "A-133(2)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2018-03-09", "start_approx": false, "start_year": 2018, "fail_date": "2018-06-22", "uptime_m": 3.45056, "downtime_m": 1.299, "ttr_days": 39.5, "avail_pct": 72.6502, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 15, "label": "A-133(3)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2018-08-01", "start_approx": false, "start_year": 2018, "fail_date": "2020-05-02", "uptime_m": 21.02669, "downtime_m": 0.72279, "ttr_days": 22.0, "avail_pct": 96.6767, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 16, "label": "A-133(4)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2020-05-24", "start_approx": false, "start_year": 2020, "fail_date": "2020-08-13", "uptime_m": 2.66119, "downtime_m": 1.34702, "ttr_days": 41.0, "avail_pct": 66.3934, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 17, "label": "A-133(5)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 5, "vendor": "Schlumberger", "start_date": "2020-09-23", "start_approx": false, "start_year": 2020, "fail_date": "2021-08-14", "uptime_m": 10.67762, "downtime_m": null, "ttr_days": 1303.0, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 18, "label": "A-133(6)", "well_id": "A-133", "platform": "PP-Ayatsil-A", "equipo": 6, "vendor": "Baker Hughes", "start_date": "2025-03-09", "start_approx": false, "start_year": 2025, "fail_date": "2026-04-11", "uptime_m": 13.07598, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 19, "label": "A-151(1)", "well_id": "A-151", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2019-12-16", "start_approx": false, "start_year": 2019, "fail_date": "2022-09-19", "uptime_m": 33.11704, "downtime_m": 1.54415, "ttr_days": 47.0, "avail_pct": 95.545, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 20, "label": "A-151(2)", "well_id": "A-151", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2022-11-05", "start_approx": false, "start_year": 2022, "fail_date": "2024-05-31", "uptime_m": 18.82546, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 21, "label": "A-151(3)", "well_id": "A-151", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2024-06-18", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 23.49076, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 22, "label": "A-152(1)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2018-01-20", "start_approx": false, "start_year": 2018, "fail_date": "2018-05-25", "uptime_m": 4.09909, "downtime_m": 0.84887, "ttr_days": 25.8, "avail_pct": 82.844, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 23, "label": "A-152(2)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2018-06-20", "start_approx": false, "start_year": 2018, "fail_date": "2021-09-07", "uptime_m": 38.59172, "downtime_m": 2.06982, "ttr_days": 63.0, "avail_pct": 94.9096, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 24, "label": "A-152(3)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2021-11-09", "start_approx": false, "start_year": 2021, "fail_date": "2022-07-16", "uptime_m": 8.1807, "downtime_m": 3.84394, "ttr_days": 117.0, "avail_pct": 68.0328, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 25, "label": "A-152(4)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2022-11-10", "start_approx": false, "start_year": 2022, "fail_date": "2023-07-22", "uptime_m": 8.34497, "downtime_m": 0.72279, "ttr_days": 22.0, "avail_pct": 92.029, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 26, "label": "A-152(5)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 5, "vendor": "Baker Hughes", "start_date": "2023-08-13", "start_approx": false, "start_year": 2023, "fail_date": "2025-02-28", "uptime_m": 18.56263, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 27, "label": "A-152(6)", "well_id": "A-152", "platform": "PP-Ayatsil-A", "equipo": 6, "vendor": "Baker Hughes", "start_date": "2025-04-03", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 13.99589, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 28, "label": "A-153(1)", "well_id": "A-153", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2020-05-01", "start_approx": false, "start_year": 2020, "fail_date": "2021-07-10", "uptime_m": 14.29158, "downtime_m": 1.08419, "ttr_days": 33.0, "avail_pct": 92.9487, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 29, "label": "A-153(2)", "well_id": "A-153", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2021-08-12", "start_approx": false, "start_year": 2021, "fail_date": "2023-12-07", "uptime_m": 27.82752, "downtime_m": 1.70842, "ttr_days": 52.0, "avail_pct": 94.2158, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 30, "label": "A-153(3)", "well_id": "A-153", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2024-01-28", "start_approx": false, "start_year": 2024, "fail_date": "2025-04-29", "uptime_m": 15.01437, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 31, "label": "A-153(4)", "well_id": "A-153", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2025-07-23", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 10.34908, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 32, "label": "A-22(1)", "well_id": "A-22", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-09-04", "start_approx": false, "start_year": 2020, "fail_date": "2022-02-20", "uptime_m": 17.54415, "downtime_m": 1.11704, "ttr_days": 34.0, "avail_pct": 94.0141, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 33, "label": "A-22(2)", "well_id": "A-22", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2022-03-26", "start_approx": false, "start_year": 2022, "fail_date": "2022-10-22", "uptime_m": 6.89938, "downtime_m": 1.01848, "ttr_days": 31.0, "avail_pct": 87.1369, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 34, "label": "A-22(3)", "well_id": "A-22", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2022-11-22", "start_approx": false, "start_year": 2022, "fail_date": "2025-10-12", "uptime_m": 34.66119, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 35, "label": "A-22(4)", "well_id": "A-22", "platform": "PP-Ayatsil-A", "equipo": 4, "vendor": "Schlumberger", "start_date": "2025-11-12", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 6.6694, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 36, "label": "A-24(1)", "well_id": "A-24", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2021-03-29", "start_approx": false, "start_year": 2021, "fail_date": "2022-10-14", "uptime_m": 18.52977, "downtime_m": null, "ttr_days": 570.0, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 37, "label": "A-24(2)", "well_id": "A-24", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2024-05-06", "start_approx": false, "start_year": 2024, "fail_date": "2024-10-25", "uptime_m": 5.65092, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Media", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 38, "label": "A-24(3)", "well_id": "A-24", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2024-11-22", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 18.33265, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 39, "label": "A-292(1)", "well_id": "A-292", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2019-08-13", "start_approx": false, "start_year": 2019, "fail_date": "2021-09-20", "uptime_m": 25.26489, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 40, "label": "A-292(2)", "well_id": "A-292", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2023-10-02", "start_approx": true, "start_year": 2023, "fail_date": null, "uptime_m": 32.03285, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 41, "label": "A-4(1)", "well_id": "A-4", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2021-07-18", "start_approx": false, "start_year": 2021, "fail_date": "2023-06-07", "uptime_m": 22.63655, "downtime_m": 0.65708, "ttr_days": 20.0, "avail_pct": 97.1791, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 42, "label": "A-4(2)", "well_id": "A-4", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2023-06-27", "start_approx": false, "start_year": 2023, "fail_date": "2025-11-24", "uptime_m": 28.94456, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 43, "label": "A-4(3)", "well_id": "A-4", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Schlumberger", "start_date": "2025-12-25", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 5.25667, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 8 / F6"},
    {"id": 44, "label": "A-452(1)", "well_id": "A-452", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-06-13", "start_approx": false, "start_year": 2022, "fail_date": "2022-12-04", "uptime_m": 5.71663, "downtime_m": 1.24846, "ttr_days": 38.0, "avail_pct": 82.0755, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 45, "label": "A-452(2)", "well_id": "A-452", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Schlumberger", "start_date": "2023-01-11", "start_approx": false, "start_year": 2023, "fail_date": "2025-12-18", "uptime_m": 35.21971, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 46, "label": "A-452(3)", "well_id": "A-452", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Schlumberger", "start_date": "2026-01-20", "start_approx": true, "start_year": 2026, "fail_date": null, "uptime_m": 4.40246, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 8 / F6"},
    {"id": 47, "label": "A-453(1)", "well_id": "A-453", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2023-05-08", "start_approx": false, "start_year": 2023, "fail_date": "2023-12-25", "uptime_m": 7.58932, "downtime_m": 1.87269, "ttr_days": 57.0, "avail_pct": 80.2083, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 48, "label": "A-453(2)", "well_id": "A-453", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Alkorayef", "start_date": "2024-02-20", "start_approx": false, "start_year": 2024, "fail_date": "2025-08-14", "uptime_m": 17.77413, "downtime_m": 1.01848, "ttr_days": 31.0, "avail_pct": 94.5804, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 49, "label": "A-453(3)", "well_id": "A-453", "platform": "PP-Ayatsil-A", "equipo": 3, "vendor": "Alkorayef", "start_date": "2025-09-14", "start_approx": false, "start_year": 2025, "fail_date": "2026-05-03", "uptime_m": 7.58932, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 50, "label": "A-456(1)", "well_id": "A-456", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-09-25", "start_approx": false, "start_year": 2022, "fail_date": "2023-06-07", "uptime_m": 8.37782, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 6 / F2 lám. 8"},
    {"id": 51, "label": "A-456(2)", "well_id": "A-456", "platform": "PP-Ayatsil-A", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2025-07-03", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 11.00616, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 8 / F6"},
    {"id": 52, "label": "A-70(1)", "well_id": "A-70", "platform": "PP-Ayatsil-A", "equipo": 1, "vendor": "Schlumberger", "start_date": "2024-01-02", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 29.01027, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 8 / F6"},
    {"id": 53, "label": "A-107(1)", "well_id": "A-107", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2025-01-10", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 16.72279, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 13 / F6"},
    {"id": 54, "label": "A-107A(1)", "well_id": "A-107A", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2018-08-11", "start_approx": false, "start_year": 2018, "fail_date": "2022-02-23", "uptime_m": 42.44764, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 55, "label": "A-107A(2)", "well_id": "A-107A", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2024-07-09", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 22.80082, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 13 / F6"},
    {"id": 56, "label": "A-127(1)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2015-10-24", "start_approx": false, "start_year": 2015, "fail_date": "2016-01-27", "uptime_m": 3.10107, "downtime_m": 1.32752, "ttr_days": 40.4, "avail_pct": 70.024, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 57, "label": "A-127(2)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2016-03-07", "start_approx": false, "start_year": 2016, "fail_date": "2016-08-10", "uptime_m": 5.12222, "downtime_m": 3.84595, "ttr_days": 117.1, "avail_pct": 57.1156, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 58, "label": "A-127(3)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2016-12-05", "start_approx": false, "start_year": 2016, "fail_date": "2017-03-28", "uptime_m": 3.72494, "downtime_m": 1.01814, "ttr_days": 31.0, "avail_pct": 78.5342, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 59, "label": "A-127(4)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2017-04-28", "start_approx": false, "start_year": 2017, "fail_date": "2017-07-07", "uptime_m": 2.28275, "downtime_m": 1.12351, "ttr_days": 34.2, "avail_pct": 67.0163, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 60, "label": "A-127(5)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 5, "vendor": "Schlumberger", "start_date": "2017-08-10", "start_approx": false, "start_year": 2017, "fail_date": "2018-09-17", "uptime_m": 13.25278, "downtime_m": 0.96632, "ttr_days": 29.4, "avail_pct": 93.204, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 61, "label": "A-127(6)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 6, "vendor": "Baker Hughes", "start_date": "2018-10-17", "start_approx": false, "start_year": 2018, "fail_date": "2020-10-07", "uptime_m": 23.68084, "downtime_m": 1.67556, "ttr_days": 51.0, "avail_pct": 93.3919, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 62, "label": "A-127(7)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 7, "vendor": "Baker Hughes", "start_date": "2020-11-27", "start_approx": false, "start_year": 2020, "fail_date": "2022-08-16", "uptime_m": 20.59959, "downtime_m": 3.97536, "ttr_days": 121.0, "avail_pct": 83.8235, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 63, "label": "A-127(8)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 8, "vendor": "Baker Hughes", "start_date": "2022-12-15", "start_approx": false, "start_year": 2022, "fail_date": "2023-04-09", "uptime_m": 3.77823, "downtime_m": 2.20123, "ttr_days": 67.0, "avail_pct": 63.1868, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 64, "label": "A-127(9)", "well_id": "A-127", "platform": "PP-Ayatsil-B", "equipo": 9, "vendor": "Baker Hughes", "start_date": "2023-06-15", "start_approx": false, "start_year": 2023, "fail_date": "2025-06-20", "uptime_m": 24.1807, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 65, "label": "A-161(1)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2017-01-13", "start_approx": false, "start_year": 2017, "fail_date": "2019-04-09", "uptime_m": 26.80862, "downtime_m": 1.27203, "ttr_days": 38.7, "avail_pct": 95.4701, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 66, "label": "A-161(2)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2019-05-18", "start_approx": false, "start_year": 2019, "fail_date": "2020-06-29", "uptime_m": 13.40452, "downtime_m": 1.37988, "ttr_days": 42.0, "avail_pct": 90.6667, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 67, "label": "A-161(3)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2020-08-10", "start_approx": false, "start_year": 2020, "fail_date": "2020-12-03", "uptime_m": 3.77823, "downtime_m": 0.65708, "ttr_days": 20.0, "avail_pct": 85.1852, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 68, "label": "A-161(4)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2020-12-23", "start_approx": false, "start_year": 2020, "fail_date": "2022-03-10", "uptime_m": 14.52156, "downtime_m": 1.51129, "ttr_days": 46.0, "avail_pct": 90.5738, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 69, "label": "A-161(5)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 5, "vendor": "Baker Hughes", "start_date": "2022-04-25", "start_approx": false, "start_year": 2022, "fail_date": "2023-08-14", "uptime_m": 15.6386, "downtime_m": 1.77413, "ttr_days": 54.0, "avail_pct": 89.8113, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 70, "label": "A-161(6)", "well_id": "A-161", "platform": "PP-Ayatsil-B", "equipo": 6, "vendor": "Baker Hughes", "start_date": "2023-10-07", "start_approx": false, "start_year": 2023, "fail_date": "2025-05-27", "uptime_m": 19.64682, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 71, "label": "A-166(1)", "well_id": "A-166", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-10-29", "start_approx": false, "start_year": 2020, "fail_date": "2021-12-07", "uptime_m": 13.2731, "downtime_m": 2.91627, "ttr_days": 88.8, "avail_pct": 81.9865, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 72, "label": "A-166(2)", "well_id": "A-166", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2022-03-05", "start_approx": false, "start_year": 2022, "fail_date": "2023-07-31", "uptime_m": 16.85811, "downtime_m": 0.98948, "ttr_days": 30.1, "avail_pct": 94.4559, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 73, "label": "A-166(3)", "well_id": "A-166", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Alkorayef", "start_date": "2023-08-31", "start_approx": false, "start_year": 2023, "fail_date": "2024-10-30", "uptime_m": 13.99589, "downtime_m": 3.64682, "ttr_days": 111.0, "avail_pct": 79.3296, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 74, "label": "A-166(4)", "well_id": "A-166", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2025-02-18", "start_approx": false, "start_year": 2025, "fail_date": "2026-05-30", "uptime_m": 15.31006, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 75, "label": "A-185(1)", "well_id": "A-185", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2019-08-10", "start_approx": false, "start_year": 2019, "fail_date": "2021-04-13", "uptime_m": 20.10678, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 76, "label": "A-186(1)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2017-07-17", "start_approx": false, "start_year": 2017, "fail_date": "2017-10-05", "uptime_m": 2.62471, "downtime_m": 1.70269, "ttr_days": 51.8, "avail_pct": 60.6532, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 77, "label": "A-186(2)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2017-11-26", "start_approx": false, "start_year": 2017, "fail_date": "2018-04-07", "uptime_m": 4.33584, "downtime_m": 1.44908, "ttr_days": 44.1, "avail_pct": 74.9508, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 78, "label": "A-186(3)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2018-05-21", "start_approx": false, "start_year": 2018, "fail_date": "2018-05-26", "uptime_m": 0.15469, "downtime_m": 0.51597, "ttr_days": 15.7, "avail_pct": 23.0651, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 79, "label": "A-186(4)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Schlumberger", "start_date": "2018-06-10", "start_approx": false, "start_year": 2018, "fail_date": "2019-04-09", "uptime_m": 9.93171, "downtime_m": null, "ttr_days": 391.7, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 80, "label": "A-186(5)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 5, "vendor": "Schlumberger", "start_date": "2020-05-05", "start_approx": false, "start_year": 2020, "fail_date": "2021-06-13", "uptime_m": 13.2731, "downtime_m": 0.91992, "ttr_days": 28.0, "avail_pct": 93.5185, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 81, "label": "A-186(6)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 6, "vendor": "Schlumberger", "start_date": "2021-07-11", "start_approx": false, "start_year": 2021, "fail_date": "2023-04-28", "uptime_m": 21.55236, "downtime_m": 2.46407, "ttr_days": 75.0, "avail_pct": 89.7401, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 82, "label": "A-186(7)", "well_id": "A-186", "platform": "PP-Ayatsil-B", "equipo": 7, "vendor": "Baker Hughes", "start_date": "2023-07-12", "start_approx": false, "start_year": 2023, "fail_date": "2024-12-24", "uptime_m": 17.44559, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 83, "label": "A-208(1)", "well_id": "A-208", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2018-12-25", "start_approx": false, "start_year": 2018, "fail_date": "2020-02-13", "uptime_m": 13.6345, "downtime_m": 0.88706, "ttr_days": 27.0, "avail_pct": 93.8914, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 84, "label": "A-208(2)", "well_id": "A-208", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2020-03-11", "start_approx": false, "start_year": 2020, "fail_date": "2020-07-13", "uptime_m": 4.07392, "downtime_m": 1.47844, "ttr_days": 45.0, "avail_pct": 73.3728, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 85, "label": "A-208(3)", "well_id": "A-208", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2020-08-27", "start_approx": false, "start_year": 2020, "fail_date": "2021-11-13", "uptime_m": 14.55441, "downtime_m": 4.63244, "ttr_days": 141.0, "avail_pct": 75.8562, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 86, "label": "A-208(4)", "well_id": "A-208", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Alkorayef", "start_date": "2022-04-03", "start_approx": false, "start_year": 2022, "fail_date": "2022-09-09", "uptime_m": 5.22382, "downtime_m": null, "ttr_days": 544.0, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 87, "label": "A-208(5)", "well_id": "A-208", "platform": "PP-Ayatsil-B", "equipo": 5, "vendor": "Schlumberger", "start_date": "2024-03-06", "start_approx": false, "start_year": 2024, "fail_date": "2025-07-12", "uptime_m": 16.19713, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 88, "label": "A-294(1)", "well_id": "A-294", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2021-10-26", "start_approx": false, "start_year": 2021, "fail_date": "2021-11-28", "uptime_m": 1.08419, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "high_wc", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 89, "label": "A-300(1)", "well_id": "A-300", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-02-10", "start_approx": false, "start_year": 2020, "fail_date": "2020-10-13", "uptime_m": 8.08214, "downtime_m": 4.33676, "ttr_days": 132.0, "avail_pct": 65.0794, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 90, "label": "A-300(2)", "well_id": "A-300", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2021-02-22", "start_approx": false, "start_year": 2021, "fail_date": "2023-05-31", "uptime_m": 27.20329, "downtime_m": 2.06982, "ttr_days": 63.0, "avail_pct": 92.9293, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 91, "label": "A-300(3)", "well_id": "A-300", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2023-08-02", "start_approx": false, "start_year": 2023, "fail_date": "2025-06-07", "uptime_m": 22.17659, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 92, "label": "A-322(1)", "well_id": "A-322", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-02-14", "start_approx": false, "start_year": 2022, "fail_date": "2023-10-27", "uptime_m": 20.36961, "downtime_m": 1.18275, "ttr_days": 36.0, "avail_pct": 94.5122, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 93, "label": "A-322(2)", "well_id": "A-322", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2023-12-02", "start_approx": false, "start_year": 2023, "fail_date": "2024-12-19", "uptime_m": 12.58316, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 94, "label": "A-414(1)", "well_id": "A-414", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2023-03-14", "start_approx": false, "start_year": 2023, "fail_date": "2024-04-26", "uptime_m": 13.43737, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 95, "label": "A-414(2)", "well_id": "A-414", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2024-08-03", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 21.97947, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 13 / F6"},
    {"id": 96, "label": "A-442(1)", "well_id": "A-442", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-07-13", "start_approx": false, "start_year": 2022, "fail_date": "2023-12-14", "uptime_m": 17.05133, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 97, "label": "A-442(2)", "well_id": "A-442", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2024-04-10", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 25.7577, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 13 / F6"},
    {"id": 98, "label": "A-66(1)", "well_id": "A-66", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2022-11-16", "start_approx": false, "start_year": 2022, "fail_date": "2023-07-07", "uptime_m": 7.65503, "downtime_m": 1.67556, "ttr_days": 51.0, "avail_pct": 82.0423, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 99, "label": "A-66(2)", "well_id": "A-66", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2023-08-27", "start_approx": false, "start_year": 2023, "fail_date": "2024-12-25", "uptime_m": 15.96715, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 100, "label": "A-66(3)", "well_id": "A-66", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2025-03-11", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 14.75154, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 13 / F6"},
    {"id": 101, "label": "A-DL1 (1)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 1, "vendor": "NID", "start_date": "2015-02-08", "start_approx": false, "start_year": 2015, "fail_date": "2015-02-13", "uptime_m": 0.16146, "downtime_m": 0.79245, "ttr_days": 24.1, "avail_pct": 16.9266, "censored": false, "mode": "electrical", "conf": "Sin dato", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 102, "label": "A-DL1 (2)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 2, "vendor": "Schlumberger", "start_date": "2015-03-09", "start_approx": false, "start_year": 2015, "fail_date": "2015-04-17", "uptime_m": 1.26261, "downtime_m": 1.47372, "ttr_days": 44.9, "avail_pct": 46.1424, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 103, "label": "A-DL1 (3)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2015-05-31", "start_approx": false, "start_year": 2015, "fail_date": "2015-09-10", "uptime_m": 3.33053, "downtime_m": 1.9736, "ttr_days": 60.1, "avail_pct": 62.7912, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 104, "label": "A-DL1 (4)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2015-11-09", "start_approx": false, "start_year": 2015, "fail_date": "2016-03-16", "uptime_m": 4.21572, "downtime_m": 0.91045, "ttr_days": 27.7, "avail_pct": 82.2392, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 105, "label": "A-DL1 (5)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 5, "vendor": "Baker Hughes", "start_date": "2016-04-13", "start_approx": false, "start_year": 2016, "fail_date": "2017-08-20", "uptime_m": 16.23082, "downtime_m": 2.10183, "ttr_days": 64.0, "avail_pct": 88.5351, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 106, "label": "A-DL1 (6)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 6, "vendor": "Schlumberger", "start_date": "2017-10-23", "start_approx": false, "start_year": 2017, "fail_date": "2017-12-15", "uptime_m": 1.74355, "downtime_m": null, "ttr_days": 447.8, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 107, "label": "A-DL1 (7)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 7, "vendor": "Baker Hughes", "start_date": "2019-03-08", "start_approx": false, "start_year": 2019, "fail_date": "2021-08-22", "uptime_m": 29.49484, "downtime_m": null, "ttr_days": 640.0, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 108, "label": "A-DL1 (8)", "well_id": "A-DL1", "platform": "PP-Ayatsil-B", "equipo": 8, "vendor": "Baker Hughes", "start_date": "2023-05-24", "start_approx": false, "start_year": 2023, "fail_date": "2025-08-31", "uptime_m": 27.26899, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 11 / F2 lám. 13"},
    {"id": 109, "label": "A-159(1)", "well_id": "A-159", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-07-10", "start_approx": false, "start_year": 2020, "fail_date": "2021-02-09", "uptime_m": 7.0308, "downtime_m": null, "ttr_days": 1672.0, "avail_pct": null, "censored": false, "mode": "high_wc", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 110, "label": "A-159(2)", "well_id": "A-159", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2025-09-08", "start_approx": false, "start_year": 2025, "fail_date": "2026-02-11", "uptime_m": 5.12526, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 111, "label": "A-159(3)", "well_id": "A-159", "platform": "PP-Ayatsil-C", "equipo": 3, "vendor": "Alkorayef", "start_date": "2025-12-29", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 5.12526, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Baja", "src": "F2 lám. 18"},
    {"id": 112, "label": "A-205(1)", "well_id": "A-205", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-06-21", "start_approx": false, "start_year": 2022, "fail_date": "2022-06-29", "uptime_m": 0.26283, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "high_wc", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 113, "label": "A-261(1)", "well_id": "A-261", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Schlumberger", "start_date": "2021-02-26", "start_approx": false, "start_year": 2021, "fail_date": "2021-03-30", "uptime_m": 1.05133, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 114, "label": "A-283(1)", "well_id": "A-283", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-10-20", "start_approx": false, "start_year": 2020, "fail_date": "2021-02-07", "uptime_m": 3.61396, "downtime_m": 1.54415, "ttr_days": 47.0, "avail_pct": 70.0637, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 115, "label": "A-283(2)", "well_id": "A-283", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2021-03-26", "start_approx": false, "start_year": 2021, "fail_date": "2021-05-24", "uptime_m": 1.9384, "downtime_m": 3.5154, "ttr_days": 107.0, "avail_pct": 35.5422, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 116, "label": "A-283(3)", "well_id": "A-283", "platform": "PP-Ayatsil-C", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2021-09-08", "start_approx": false, "start_year": 2021, "fail_date": "2021-10-02", "uptime_m": 0.7885, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 117, "label": "A-285(1)", "well_id": "A-285", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2022-09-25", "start_approx": false, "start_year": 2022, "fail_date": "2024-09-17", "uptime_m": 23.75359, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 118, "label": "A-285(2)", "well_id": "A-285", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2024-10-15", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 19.58111, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 18 / F6"},
    {"id": 119, "label": "A-287(1)", "well_id": "A-287", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Alkorayef", "start_date": "2021-12-25", "start_approx": false, "start_year": 2021, "fail_date": "2022-07-01", "uptime_m": 6.17659, "downtime_m": 3.35113, "ttr_days": 102.0, "avail_pct": 64.8276, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 120, "label": "A-287(2)", "well_id": "A-287", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2022-10-11", "start_approx": false, "start_year": 2022, "fail_date": "2023-06-04", "uptime_m": 7.75359, "downtime_m": 2.85832, "ttr_days": 87.0, "avail_pct": 73.065, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 121, "label": "A-287(3)", "well_id": "A-287", "platform": "PP-Ayatsil-C", "equipo": 3, "vendor": "Schlumberger", "start_date": "2023-08-30", "start_approx": false, "start_year": 2023, "fail_date": "2025-02-08", "uptime_m": 17.34702, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 122, "label": "A-287(4)", "well_id": "A-287", "platform": "PP-Ayatsil-C", "equipo": 4, "vendor": "Schlumberger", "start_date": "2025-05-02", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 13.04312, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 18 / F6"},
    {"id": 123, "label": "A-462(1)", "well_id": "A-462", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Schlumberger", "start_date": "2024-08-23", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 21.32238, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 18 / F6"},
    {"id": 124, "label": "A-48(1)", "well_id": "A-48", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2024-05-18", "start_approx": false, "start_year": 2024, "fail_date": "2025-09-30", "uptime_m": 16.4271, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 125, "label": "A-48(2)", "well_id": "A-48", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2025-10-26", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 7.22793, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 18 / F6"},
    {"id": 126, "label": "A-8(1)", "well_id": "A-8", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2022-04-02", "start_approx": false, "start_year": 2022, "fail_date": "2022-11-19", "uptime_m": 7.58932, "downtime_m": 5.05955, "ttr_days": 154.0, "avail_pct": 60.0, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 127, "label": "A-8(2)", "well_id": "A-8", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2023-04-22", "start_approx": false, "start_year": 2023, "fail_date": "2023-07-11", "uptime_m": 2.62834, "downtime_m": 2.46407, "ttr_days": 75.0, "avail_pct": 51.6129, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 128, "label": "A-8(3)", "well_id": "A-8", "platform": "PP-Ayatsil-C", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2023-09-24", "start_approx": false, "start_year": 2023, "fail_date": "2026-03-12", "uptime_m": 29.56879, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 129, "label": "T-103(1)", "well_id": "T-103", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2024-02-03", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 27.95893, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 18 / F6"},
    {"id": 130, "label": "T-104(4)", "well_id": "T-104", "platform": "PP-Ayatsil-C", "equipo": 4, "vendor": "NID", "start_date": "2023-03-26", "start_approx": false, "start_year": 2023, "fail_date": "2025-04-08", "uptime_m": 24.44353, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "low_eff", "conf": "Sin dato", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 131, "label": "T-121(1)", "well_id": "T-121", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2023-08-05", "start_approx": false, "start_year": 2023, "fail_date": "2024-12-16", "uptime_m": 16.39425, "downtime_m": 3.67967, "ttr_days": 112.0, "avail_pct": 81.6694, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 132, "label": "T-121(2)", "well_id": "T-121", "platform": "PP-Ayatsil-C", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2025-04-07", "start_approx": false, "start_year": 2025, "fail_date": "2025-11-29", "uptime_m": 7.75359, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 16 / F2 lám. 18"},
    {"id": 133, "label": "T-121(3)", "well_id": "T-121", "platform": "PP-Ayatsil-C", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2026-04-13", "start_approx": true, "start_year": 2026, "fail_date": null, "uptime_m": 1.67556, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 18 / F6"},
    {"id": 134, "label": "T-123(1)", "well_id": "T-123", "platform": "PP-Ayatsil-C", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2025-03-10", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 14.78439, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 18 / F6"},
    {"id": 135, "label": "A-11(1)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-02-23", "start_approx": false, "start_year": 2020, "fail_date": "2020-10-29", "uptime_m": 8.1807, "downtime_m": 1.577, "ttr_days": 48.0, "avail_pct": 83.8384, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 136, "label": "A-11(2)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2020-12-16", "start_approx": false, "start_year": 2020, "fail_date": "2022-04-04", "uptime_m": 15.5729, "downtime_m": 3.48255, "ttr_days": 106.0, "avail_pct": 81.7241, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 137, "label": "A-11(3)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Schlumberger", "start_date": "2022-07-19", "start_approx": false, "start_year": 2022, "fail_date": "2022-11-11", "uptime_m": 3.77823, "downtime_m": 2.79261, "ttr_days": 85.0, "avail_pct": 57.5, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 138, "label": "A-11(4)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Schlumberger", "start_date": "2023-02-04", "start_approx": false, "start_year": 2023, "fail_date": "2024-05-14", "uptime_m": 15.27721, "downtime_m": 2.29979, "ttr_days": 70.0, "avail_pct": 86.9159, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 139, "label": "A-11(5)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2024-07-23", "start_approx": false, "start_year": 2024, "fail_date": "2025-08-25", "uptime_m": 13.07598, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 140, "label": "A-11(6)", "well_id": "A-11", "platform": "PP-Ayatsil-D", "equipo": 6, "vendor": "Schlumberger", "start_date": "2025-09-22", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 8.34497, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 141, "label": "A-119(1)", "well_id": "A-119", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2016-05-17", "start_approx": false, "start_year": 2016, "fail_date": "2018-03-28", "uptime_m": 22.34086, "downtime_m": 1.9384, "ttr_days": 59.0, "avail_pct": 92.0162, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 142, "label": "A-119(2)", "well_id": "A-119", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2018-05-26", "start_approx": false, "start_year": 2018, "fail_date": "2019-09-11", "uptime_m": 15.54004, "downtime_m": 1.34702, "ttr_days": 41.0, "avail_pct": 92.0233, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 143, "label": "A-119(3)", "well_id": "A-119", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2019-10-22", "start_approx": false, "start_year": 2019, "fail_date": "2021-08-22", "uptime_m": 22.01232, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 144, "label": "A-139(1)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2017-06-23", "start_approx": false, "start_year": 2017, "fail_date": "2017-11-23", "uptime_m": 5.02669, "downtime_m": 4.96099, "ttr_days": 151.0, "avail_pct": 50.3289, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 145, "label": "A-139(2)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2018-04-23", "start_approx": false, "start_year": 2018, "fail_date": "2020-07-18", "uptime_m": 26.84189, "downtime_m": 1.64271, "ttr_days": 50.0, "avail_pct": 94.233, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 146, "label": "A-139(3)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2020-09-06", "start_approx": false, "start_year": 2020, "fail_date": "2021-11-16", "uptime_m": 14.32444, "downtime_m": 1.47844, "ttr_days": 45.0, "avail_pct": 90.6445, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 147, "label": "A-139(4)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Alkorayef", "start_date": "2021-12-31", "start_approx": false, "start_year": 2021, "fail_date": "2022-05-07", "uptime_m": 4.17248, "downtime_m": 1.1499, "ttr_days": 35.0, "avail_pct": 78.3951, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 148, "label": "A-139(5)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2022-06-11", "start_approx": false, "start_year": 2022, "fail_date": "2023-09-07", "uptime_m": 14.88296, "downtime_m": 1.47844, "ttr_days": 45.0, "avail_pct": 90.9639, "censored": false, "mode": "tbd", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 149, "label": "A-139(6)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 6, "vendor": "Alkorayef", "start_date": "2023-10-22", "start_approx": false, "start_year": 2023, "fail_date": "2025-12-19", "uptime_m": 25.92197, "downtime_m": 1.05133, "ttr_days": 32.0, "avail_pct": 96.1023, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 150, "label": "A-139(7)", "well_id": "A-139", "platform": "PP-Ayatsil-D", "equipo": 7, "vendor": "Alkorayef", "start_date": "2026-01-20", "start_approx": false, "start_year": 2026, "fail_date": null, "uptime_m": 4.40246, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 151, "label": "A-155(1)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2019-03-01", "start_approx": false, "start_year": 2019, "fail_date": "2021-01-11", "uptime_m": 22.40657, "downtime_m": 1.577, "ttr_days": 48.0, "avail_pct": 93.4247, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 152, "label": "A-155(2)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2021-02-28", "start_approx": false, "start_year": 2021, "fail_date": "2021-10-18", "uptime_m": 7.62218, "downtime_m": 1.74127, "ttr_days": 53.0, "avail_pct": 81.4035, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 153, "label": "A-155(3)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Schlumberger", "start_date": "2021-12-10", "start_approx": false, "start_year": 2021, "fail_date": "2022-02-22", "uptime_m": 2.43121, "downtime_m": 4.20534, "ttr_days": 128.0, "avail_pct": 36.6337, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 154, "label": "A-155(4)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Alkorayef", "start_date": "2022-06-30", "start_approx": false, "start_year": 2022, "fail_date": "2023-02-14", "uptime_m": 7.52361, "downtime_m": 1.1499, "ttr_days": 35.0, "avail_pct": 86.7424, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 155, "label": "A-155(5)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2023-03-21", "start_approx": false, "start_year": 2023, "fail_date": "2023-06-15", "uptime_m": 2.82546, "downtime_m": 0.95277, "ttr_days": 29.0, "avail_pct": 74.7826, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 156, "label": "A-155(6)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 6, "vendor": "Alkorayef", "start_date": "2023-07-14", "start_approx": false, "start_year": 2023, "fail_date": "2024-03-19", "uptime_m": 8.1807, "downtime_m": 0.98563, "ttr_days": 30.0, "avail_pct": 89.2473, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 157, "label": "A-155(7)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 7, "vendor": "Baker Hughes", "start_date": "2024-04-18", "start_approx": false, "start_year": 2024, "fail_date": "2024-11-24", "uptime_m": 7.22793, "downtime_m": 1.70842, "ttr_days": 52.0, "avail_pct": 80.8824, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 158, "label": "A-155(8)", "well_id": "A-155", "platform": "PP-Ayatsil-D", "equipo": 8, "vendor": "Alkorayef", "start_date": "2025-01-15", "start_approx": false, "start_year": 2025, "fail_date": null, "uptime_m": 16.55852, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 159, "label": "A-157(1)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2016-05-10", "start_approx": false, "start_year": 2016, "fail_date": "2018-03-25", "uptime_m": 22.47228, "downtime_m": 1.44559, "ttr_days": 44.0, "avail_pct": 93.956, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 160, "label": "A-157(2)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2018-05-08", "start_approx": false, "start_year": 2018, "fail_date": "2019-09-05", "uptime_m": 15.93429, "downtime_m": 0.68994, "ttr_days": 21.0, "avail_pct": 95.8498, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 161, "label": "A-157(3)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2019-09-26", "start_approx": false, "start_year": 2019, "fail_date": "2020-01-30", "uptime_m": 4.13963, "downtime_m": 1.34702, "ttr_days": 41.0, "avail_pct": 75.4491, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 162, "label": "A-157(4)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2020-03-11", "start_approx": false, "start_year": 2020, "fail_date": "2020-04-20", "uptime_m": 1.31417, "downtime_m": 0.72279, "ttr_days": 22.0, "avail_pct": 64.5161, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 163, "label": "A-157(5)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2020-05-12", "start_approx": false, "start_year": 2020, "fail_date": "2020-12-29", "uptime_m": 7.58932, "downtime_m": 0.82136, "ttr_days": 25.0, "avail_pct": 90.2344, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 164, "label": "A-157(6)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 6, "vendor": "Schlumberger", "start_date": "2021-01-23", "start_approx": false, "start_year": 2021, "fail_date": "2021-07-19", "uptime_m": 5.8152, "downtime_m": 0.91992, "ttr_days": 28.0, "avail_pct": 86.3415, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 165, "label": "A-157(7)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 7, "vendor": "Schlumberger", "start_date": "2021-08-16", "start_approx": false, "start_year": 2021, "fail_date": "2022-11-15", "uptime_m": 14.98152, "downtime_m": 1.47844, "ttr_days": 45.0, "avail_pct": 91.018, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 166, "label": "A-157(8)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 8, "vendor": "Schlumberger", "start_date": "2022-12-30", "start_approx": false, "start_year": 2022, "fail_date": "2023-05-03", "uptime_m": 4.07392, "downtime_m": 3.8768, "ttr_days": 118.0, "avail_pct": 51.2397, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 167, "label": "A-157(9)", "well_id": "A-157", "platform": "PP-Ayatsil-D", "equipo": 9, "vendor": "Baker Hughes", "start_date": "2023-08-29", "start_approx": false, "start_year": 2023, "fail_date": "2025-04-03", "uptime_m": 19.154, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 168, "label": "A-177(1)", "well_id": "A-177", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2019-09-03", "start_approx": false, "start_year": 2019, "fail_date": "2020-03-12", "uptime_m": 6.27515, "downtime_m": 1.34702, "ttr_days": 41.0, "avail_pct": 82.3276, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 169, "label": "A-177(2)", "well_id": "A-177", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2020-04-22", "start_approx": false, "start_year": 2020, "fail_date": "2021-02-24", "uptime_m": 10.1191, "downtime_m": 0.72279, "ttr_days": 22.0, "avail_pct": 93.3333, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 170, "label": "A-177(3)", "well_id": "A-177", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2021-03-18", "start_approx": false, "start_year": 2021, "fail_date": "2021-05-01", "uptime_m": 1.44559, "downtime_m": 1.577, "ttr_days": 48.0, "avail_pct": 47.8261, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 171, "label": "A-177(4)", "well_id": "A-177", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Baker Hughes", "start_date": "2021-06-18", "start_approx": false, "start_year": 2021, "fail_date": "2023-05-11", "uptime_m": 22.73511, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 172, "label": "A-177(5)", "well_id": "A-177", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Baker Hughes", "start_date": "2023-06-06", "start_approx": true, "start_year": 2023, "fail_date": null, "uptime_m": 35.90965, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 23 / F6"},
    {"id": 173, "label": "A-179(1)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2016-05-10", "start_approx": false, "start_year": 2016, "fail_date": "2020-02-27", "uptime_m": 45.59149, "downtime_m": 1.18275, "ttr_days": 36.0, "avail_pct": 97.4714, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 174, "label": "A-179(2)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2020-04-03", "start_approx": false, "start_year": 2020, "fail_date": "2021-12-26", "uptime_m": 20.76386, "downtime_m": 0.98563, "ttr_days": 30.0, "avail_pct": 95.4683, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 175, "label": "A-179(3)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Schlumberger", "start_date": "2022-01-25", "start_approx": false, "start_year": 2022, "fail_date": "2023-05-12", "uptime_m": 15.50719, "downtime_m": 1.47844, "ttr_days": 45.0, "avail_pct": 91.2959, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 176, "label": "A-179(4)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Schlumberger", "start_date": "2023-06-26", "start_approx": false, "start_year": 2023, "fail_date": "2024-04-29", "uptime_m": 10.1191, "downtime_m": 0.95277, "ttr_days": 29.0, "avail_pct": 91.3947, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 177, "label": "A-179(5)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2024-05-28", "start_approx": false, "start_year": 2024, "fail_date": "2025-11-24", "uptime_m": 17.90554, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 178, "label": "A-179(6)", "well_id": "A-179", "platform": "PP-Ayatsil-D", "equipo": 6, "vendor": "Schlumberger", "start_date": "2026-01-17", "start_approx": true, "start_year": 2026, "fail_date": null, "uptime_m": 4.50103, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 179, "label": "A-197(1)", "well_id": "A-197", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2018-10-19", "start_approx": false, "start_year": 2018, "fail_date": "2020-08-25", "uptime_m": 22.20945, "downtime_m": 1.1499, "ttr_days": 35.0, "avail_pct": 95.0774, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 180, "label": "A-197(2)", "well_id": "A-197", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2020-09-29", "start_approx": false, "start_year": 2020, "fail_date": "2023-08-10", "uptime_m": 34.33265, "downtime_m": 1.37988, "ttr_days": 42.0, "avail_pct": 96.1362, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 181, "label": "A-197(3)", "well_id": "A-197", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Baker Hughes", "start_date": "2023-09-21", "start_approx": false, "start_year": 2023, "fail_date": "2025-01-26", "uptime_m": 16.19713, "downtime_m": 1.21561, "ttr_days": 37.0, "avail_pct": 93.0189, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 182, "label": "A-197(4)", "well_id": "A-197", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Schlumberger", "start_date": "2025-03-04", "start_approx": false, "start_year": 2025, "fail_date": "2025-06-28", "uptime_m": 3.81109, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Media", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 183, "label": "A-197(5)", "well_id": "A-197", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Baker Hughes", "start_date": "2025-07-15", "start_approx": true, "start_year": 2025, "fail_date": null, "uptime_m": 10.61191, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Media", "src": "F2 lám. 23 / F6"},
    {"id": 184, "label": "A-254(1)", "well_id": "A-254", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2020-08-20", "start_approx": false, "start_year": 2020, "fail_date": "2021-12-12", "uptime_m": 15.73717, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 185, "label": "A-256(1)", "well_id": "A-256", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Baker Hughes", "start_date": "2021-05-26", "start_approx": false, "start_year": 2021, "fail_date": "2022-12-23", "uptime_m": 18.92402, "downtime_m": 2.23409, "ttr_days": 68.0, "avail_pct": 89.441, "censored": false, "mode": "mechanical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 186, "label": "A-256(2)", "well_id": "A-256", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2023-03-01", "start_approx": false, "start_year": 2023, "fail_date": "2023-10-16", "uptime_m": 7.52361, "downtime_m": 1.70842, "ttr_days": 52.0, "avail_pct": 81.4947, "censored": false, "mode": "tbd", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 187, "label": "A-256(3)", "well_id": "A-256", "platform": "PP-Ayatsil-D", "equipo": 3, "vendor": "Schlumberger", "start_date": "2023-12-07", "start_approx": false, "start_year": 2023, "fail_date": "2025-02-26", "uptime_m": 14.68583, "downtime_m": 1.44559, "ttr_days": 44.0, "avail_pct": 91.0387, "censored": false, "mode": "low_eff", "conf": "Media", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 188, "label": "A-256(4)", "well_id": "A-256", "platform": "PP-Ayatsil-D", "equipo": 4, "vendor": "Schlumberger", "start_date": "2025-04-11", "start_approx": false, "start_year": 2025, "fail_date": "2025-10-12", "uptime_m": 6.04517, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "high_wc", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 189, "label": "A-256(5)", "well_id": "A-256", "platform": "PP-Ayatsil-D", "equipo": 5, "vendor": "Schlumberger", "start_date": "2026-05-17", "start_approx": true, "start_year": 2026, "fail_date": null, "uptime_m": 0.55852, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23"},
    {"id": 190, "label": "A-282(1)", "well_id": "A-282", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-09-15", "start_approx": false, "start_year": 2022, "fail_date": "2023-11-11", "uptime_m": 13.86448, "downtime_m": null, "ttr_days": 589.0, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 191, "label": "A-282(2)", "well_id": "A-282", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Alkorayef", "start_date": "2025-06-22", "start_approx": false, "start_year": 2025, "fail_date": null, "uptime_m": 11.36756, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 192, "label": "A-417(1)", "well_id": "A-417", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2022-05-08", "start_approx": false, "start_year": 2022, "fail_date": "2023-09-25", "uptime_m": 16.59138, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 193, "label": "A-417(2)", "well_id": "A-417", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Schlumberger", "start_date": "2023-11-06", "start_approx": true, "start_year": 2023, "fail_date": null, "uptime_m": 30.88296, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 194, "label": "A-454(1)", "well_id": "A-454", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Alkorayef", "start_date": "2025-12-22", "start_approx": false, "start_year": 2025, "fail_date": null, "uptime_m": 5.35524, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"},
    {"id": 195, "label": "A-457(1)", "well_id": "A-457", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2024-03-28", "start_approx": false, "start_year": 2024, "fail_date": "2024-05-28", "uptime_m": 2.00411, "downtime_m": 0.75565, "ttr_days": 23.0, "avail_pct": 72.619, "censored": false, "mode": "low_eff", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 196, "label": "A-457(2)", "well_id": "A-457", "platform": "PP-Ayatsil-D", "equipo": 2, "vendor": "Baker Hughes", "start_date": "2024-06-20", "start_approx": false, "start_year": 2024, "fail_date": "2026-03-13", "uptime_m": 20.73101, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": false, "mode": "electrical", "conf": "Alta", "src": "F1 lám. 21 / F2 lám. 23"},
    {"id": 197, "label": "A-459(1)", "well_id": "A-459", "platform": "PP-Ayatsil-D", "equipo": 1, "vendor": "Schlumberger", "start_date": "2024-10-29", "start_approx": true, "start_year": 2024, "fail_date": null, "uptime_m": 19.12115, "downtime_m": null, "ttr_days": null, "avail_pct": null, "censored": true, "mode": null, "conf": "Alta", "src": "F2 lám. 23 / F6"}
  ],

  vendorInfo(key) {
    return this.vendors.find(v => v.key === key) || { key, name: key === 'NID' ? 'No identificado' : key, short: key };
  },

  modeLabel(modeKey) {
    const m = this.failure_modes[modeKey];
    if (!m) return 'N/D';
    const lang = (typeof I18N !== 'undefined' && I18N.currentLang === 'en') ? 'en' : 'es';
    return m[lang];
  },

  // Runs matching start-year and vendor filters (failed + censored). 'ALL' includes the 2 runs without vendor.
  filterRuns(selectedStartYear, selectedVendor) {
    const startYr = parseInt(selectedStartYear);
    return this.runs_database.filter(r => r.start_year >= startYr && (selectedVendor === 'ALL' || r.vendor === selectedVendor));
  },

  // Linear-interpolation percentile (identical to Excel PERCENTILE.INC)
  percentileInc(sorted, p) {
    const n = sorted.length;
    if (n === 0) return null;
    if (n === 1) return sorted[0];
    const h = (n - 1) * p;
    const lo = Math.floor(h);
    const hi = Math.min(lo + 1, n - 1);
    return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
  },

  // Metric series: uptime = failed runs only (censored excluded); downtime/avail/tbf = failed runs with valid TTR
  metricSeries(filtered, metric) {
    const failed = filtered.filter(r => !r.censored);
    const withTtr = failed.filter(r => typeof r.downtime_m === 'number');
    if (metric === 'uptime') return failed.map(r => r.uptime_m);
    if (metric === 'downtime') return withTtr.map(r => r.downtime_m);
    if (metric === 'tbf') return withTtr.map(r => r.uptime_m + r.downtime_m);
    return withTtr.map(r => r.avail_pct);
  },

  // P10, P50, P90, Mean, sample sigma for the selected start year & vendor
  computeStats(selectedStartYear = 2017, selectedVendor = 'ALL') {
    const filtered = this.filterRuns(selectedStartYear, selectedVendor);
    const roundVal = (v, d = 1) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
    const ND = { n: 0, p10: 'N/D', p50: 'N/D', p90: 'N/D', mean: 'N/D', std: 'N/D' };

    const summarize = (arr, d) => {
      if (arr.length === 0) return ND;
      const s = [...arr].sort((a, b) => a - b);
      const m = s.reduce((a, b) => a + b, 0) / s.length;
      const sd = s.length > 1 ? Math.sqrt(s.reduce((a, v) => a + (v - m) * (v - m), 0) / (s.length - 1)) : 0;
      return {
        n: s.length,
        p10: roundVal(this.percentileInc(s, 0.10), d),
        p50: roundVal(this.percentileInc(s, 0.50), d),
        p90: roundVal(this.percentileInc(s, 0.90), d),
        mean: roundVal(m, d),
        std: roundVal(sd, d)
      };
    };

    const failed = filtered.filter(r => !r.censored);
    const withTtr = failed.filter(r => typeof r.downtime_m === 'number');
    const sumUp = withTtr.reduce((a, r) => a + r.uptime_m, 0);
    const sumDn = withTtr.reduce((a, r) => a + r.downtime_m, 0);

    return {
      count: filtered.length,
      failed: failed.length,
      censored: filtered.length - failed.length,
      ttr_intervals: withTtr.length,
      agg_avail: withTtr.length ? roundVal(sumUp / (sumUp + sumDn) * 100, 2) : 'N/D',
      uptime: summarize(this.metricSeries(filtered, 'uptime'), 1),
      downtime: summarize(this.metricSeries(filtered, 'downtime'), 2),
      avail: summarize(this.metricSeries(filtered, 'avail'), 2),
      tbf: summarize(this.metricSeries(filtered, 'tbf'), 1)
    };
  },

  // Dominant failure mode (F1) among failed runs of a vendor
  dominantMode(selectedStartYear, vendorKey) {
    const failed = this.filterRuns(selectedStartYear, vendorKey).filter(r => !r.censored && r.mode);
    if (failed.length === 0) return { key: null, pct: null };
    const cnt = {};
    failed.forEach(r => { cnt[r.mode] = (cnt[r.mode] || 0) + 1; });
    const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    return { key: best[0], pct: Math.round(best[1] / failed.length * 1000) / 10 };
  },

  // Vendor ranking by mean availability per run (aggregate availability shown as a secondary indicator)
  computeVendorRanking(selectedStartYear = 2017) {
    const results = this.vendors.map(v => {
      const stats = this.computeStats(selectedStartYear, v.key);
      const mtbf = stats.tbf.mean;
      const dom = this.dominantMode(selectedStartYear, v.key);
      return {
        key: v.key,
        name: v.name,
        short: v.short,
        count: stats.count,
        failed: stats.failed,
        censored: stats.censored,
        ttr_intervals: stats.ttr_intervals,
        mean_avail: stats.avail.mean,
        p50_avail: stats.avail.p50,
        agg_avail: stats.agg_avail,
        mean_uptime: stats.uptime.mean,
        p50_uptime: stats.uptime.p50,
        mean_downtime: stats.downtime.mean,
        mtbf_months: mtbf,
        failure_rate_pct: (typeof mtbf === 'number' && mtbf > 0) ? Math.round(1000 / mtbf) / 10 : null,     // % per month
        failures_per_year: (typeof mtbf === 'number' && mtbf > 0) ? Math.round(1200 / mtbf) / 100 : null,
        primary_mode: dom.key,
        primary_mode_pct: dom.pct
      };
    });

    const sortVal = x => (typeof x.mean_avail === 'number' ? x.mean_avail : -1);
    results.sort((a, b) => sortVal(b) - sortVal(a));
    // Rating key: small samples (< 10 TTR intervals) are flagged as limited, independent of rank
    results.forEach((r, idx) => {
      if (r.ttr_intervals < 10 || r.failed < 10) r.rating_key = 'rating_limited';
      else if (idx === 0) r.rating_key = 'rating_best';
      else r.rating_key = 'rating_standard';
    });
    return results;
  },

  // Frequency histogram data (bins, frequencies & percentile marks)
  computeProbabilisticHistogram(selectedStartYear = 2017, selectedVendor = 'ALL', metric = 'uptime') {
    const stats = this.computeStats(selectedStartYear, selectedVendor);
    const filtered = this.filterRuns(selectedStartYear, selectedVendor);
    const values = this.metricSeries(filtered, metric);
    const months = (typeof I18N !== 'undefined') ? I18N.t('unit_months', 'meses') : 'meses';

    let binEdges, unitLabel;
    if (metric === 'uptime') { binEdges = [0, 6, 12, 18, 24, 30, 36, 42, 48]; unitLabel = months; }
    else if (metric === 'downtime') { binEdges = [0, 0.5, 1, 1.5, 2, 3, 4, 6, 12]; unitLabel = months; }
    else if (metric === 'tbf') { binEdges = [0, 6, 12, 18, 24, 30, 36, 42, 48]; unitLabel = months; }
    else { binEdges = [0, 50, 60, 70, 80, 90, 100]; unitLabel = '%'; }

    const bins = [], binLabels = [], binCounts = [], binPercentages = [];
    for (let i = 0; i < binEdges.length - 1; i++) {
      const low = binEdges[i];
      const high = binEdges[i + 1];
      const last = i === binEdges.length - 2;
      const label = `${low} - ${high}${unitLabel === '%' ? '%' : ''}`;
      const count = values.filter(v => v >= low && (last ? v <= high + 1e-9 || v > high : v < high)).length;
      const relFreqPct = values.length > 0 ? Math.round((count / values.length) * 1000) / 10 : 0;
      bins.push({ label, low, high, count, relFreqPct });
      binLabels.push(label);
      binCounts.push(count);
      binPercentages.push(relFreqPct);
    }

    let metricStats = stats.uptime;
    if (metric === 'downtime') metricStats = stats.downtime;
    else if (metric === 'tbf') metricStats = stats.tbf;
    else if (metric === 'avail') metricStats = stats.avail;

    return { metric, unitLabel, totalCount: values.length, bins, binLabels, binCounts, binPercentages, stats: metricStats };
  },

  // ---------------- Reliability functions for the failure forecast (current equipment) ----------------
  erf(x) {
    // Abramowitz & Stegun 7.1.26
    const s = x < 0 ? -1 : 1;
    x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  },

  survival(model, t) {
    if (t <= 0) return 1;
    if (model.type === 'weibull') return Math.exp(-Math.pow(t / model.eta, model.beta));
    const z = (Math.log(t) - model.mu) / model.sigma;
    return 0.5 * (1 - this.erf(z / Math.SQRT2));
  },

  // Conditional residual life of an equipment that has already run 'age' months.
  // Returns residual quantiles (P10 / P50 / P90, months) and mean residual life.
  residualLife(vendorKey, age) {
    const model = this.ttf_models[vendorKey] || this.ttf_models.FIELD;
    const S0 = Math.max(this.survival(model, age), 1e-9);
    const cond = t => this.survival(model, age + t) / S0;
    const solve = target => {          // find t with cond(t) = target (monotone decreasing)
      let lo = 0, hi = 600;
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        if (cond(mid) > target) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    };
    let mrl = 0;
    const dt = 0.25;
    for (let t = 0; t < 600; t += dt) mrl += 0.5 * (cond(t) + cond(t + dt)) * dt;
    return { model, p10: solve(0.9), p50: solve(0.5), p90: solve(0.1), mean: mrl, pf12: 1 - cond(12) };
  }
};
