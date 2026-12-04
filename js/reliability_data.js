/* ==========================================================================
   AYATSIL VIEWER - ESP (BEC) Reliability & Maintainability Dataset
   Source: Analisis_Causas_Fallas_y_Reparacion_BEC_Ayatsil.xlsx (sheets 2-9)
   Event base cut-off: 2026-06-03 | 197 runs (163 failed + 34 censored)
   All values transcribed from the workbook (recalculated, 0 formula errors).
   ========================================================================== */

const RELIABILITY_DATA = {
  meta: {
    workbook: 'Analisis_Causas_Fallas_y_Reparacion_BEC_Ayatsil.xlsx',
    companion: 'Soporte_Fuentes_TTF_TTR_BEC_Ayatsil.xlsx',
    cutoff: '2026-06-03',
    runs: 197, failed: 163, censored: 34,
    params: { ttrMax: 365, ttrMinYear: 2017, prematureDays: 365, infantDays: 90, badActorMin: 5, mbdPerExit: 2.68 }
  },

  kpis: {
    exits: 163, lambda: 0.72, mtbf: 506, exposure: 225.8,
    mttr: 52.8, ttrP50: 42.0, ttrP90: 110.2, ttrN: 93, lostDays: 4915, pctOver60: 25,
    availability: 90.5, premature: 45, infant: 12,
    badActors: 13, badActorExits: 84, badActorPct: 52,
    weibullBeta: 1.34, weibullEta: 520, mttf: 477,
    avg2325: { lambda: 0.62, mtbf: 588, exitsYr: 21.0, elecYr: 14.33 }
  },

  /* Failure modes (Pareto) - base vs PEMEX F1 lám. 4 */
  modes: [
    { key: 'electrical', n: 118, pemex: 119 },
    { key: 'mechanical', n: 31, pemex: 31 },
    { key: 'low_eff', n: 8, pemex: 7 },
    { key: 'high_wc', n: 4, pemex: 4 },
    { key: 'tbd', n: 2, pemex: 2 }
  ],

  /* Electrical failure by component (% of electrical, F1 lám. 4; counts estimated on base 118) */
  elecComponents: [
    { key: 'splice', pct: 43, n: 51 },
    { key: 'mle', pct: 22, n: 26 },
    { key: 'motor', pct: 15, n: 18 },
    { key: 'overcurrent', pct: 2, n: 2 },
    { key: 'penetrator_bc', pct: 1, n: 1 },
    { key: 'undisclosed', pct: 17, n: 20 }
  ],

  years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
  byYear: {
    total:      [3, 5, 6, 9, 6, 18, 27, 20, 25, 15, 23, 6],
    electrical: [1, 2, 2, 5, 4, 18, 24, 13, 18, 7, 18, 6],
    mechanical: [2, 3, 4, 4, 2, 0, 1, 6, 5, 4, 0, 0],
    low_eff:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0],
    high_wc:    [0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 1, 0],
    tbd:        [0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    exposure:   [0.73, 3.92, 7.7, 9.61, 16.52, 22.83, 25.3, 22.7, 28.26, 36.6, 36.62, 14.96],
    lambda:     [4.11, 1.28, 0.78, 0.94, 0.36, 0.79, 1.07, 0.88, 0.88, 0.41, 0.63, 0.40],
    mtbf:       [89, 286, 469, 390, 1006, 463, 342, 415, 413, 891, 582, 911],
    pctPremature: [100, 100, 83, 56, 50, 50, 44, 55, 44, 33, 13, 33],
    pctInfant:    [67, 20, 50, 11, 0, 11, 19, 10, 8, 7, 0, 0]
  },

  platforms: [
    { key: 'A', elec: 30, mech: 10, lowEff: 2, highWc: 0, tbd: 0, total: 42, lambda: 0.63, mtbf: 578, premature: 45 },
    { key: 'B', elec: 41, mech: 9, lowEff: 0, highWc: 1, tbd: 0, total: 51, lambda: 0.79, mtbf: 459, premature: 39 },
    { key: 'C', elec: 12, mech: 3, lowEff: 1, highWc: 2, tbd: 0, total: 18, lambda: 0.74, mtbf: 491, premature: 67 },
    { key: 'D', elec: 35, mech: 9, lowEff: 5, highWc: 1, tbd: 2, total: 52, lambda: 0.73, mtbf: 498, premature: 44 }
  ],

  vendors: [
    { key: 'SLB', name: 'Schlumberger (SLB)', exits: 68, runs: 82, lambda: 0.74, mtbf: 494, medianTtf: 401, premature: 47, infant: 12 },
    { key: 'BKH', name: 'Baker Hughes (BKH)', exits: 84, runs: 99, lambda: 0.70, mtbf: 522, medianTtf: 443, premature: 42, infant: 12 },
    { key: 'ALK', name: 'Alkhorayef (ALK)', exits: 9, runs: 14, lambda: 0.77, mtbf: 471, medianTtf: 231, premature: 67, infant: 0 }
  ],
  vendorUnidentified: 2,

  ttfRanges: [
    { label: '0–90 d', total: 19, elec: 11, mech: 5 },
    { label: '90–365 d', total: 55, elec: 37, mech: 14 },
    { label: '1–2 a', total: 68, elec: 51, mech: 11 },
    { label: '2–3 a', total: 18, elec: 16, mech: 1 },
    { label: '>3 a', total: 3, elec: 3, mech: 0 }
  ],
  pctUnder1yr: { elec: 41, mech: 61 },

  badActors: [
    { well: 'A-127', total: 9, elec: 8, mech: 1, other: 0 },
    { well: 'A-157', total: 9, elec: 5, mech: 3, other: 1 },
    { well: 'A-DL1', total: 8, elec: 3, mech: 5, other: 0 },
    { well: 'A-155', total: 7, elec: 7, mech: 0, other: 0 },
    { well: 'A-186', total: 7, elec: 6, mech: 1, other: 0 },
    { well: 'A-1', total: 6, elec: 1, mech: 5, other: 0 },
    { well: 'A-133', total: 6, elec: 4, mech: 2, other: 0 },
    { well: 'A-139', total: 6, elec: 5, mech: 0, other: 1 },
    { well: 'A-161', total: 6, elec: 6, mech: 0, other: 0 },
    { well: 'A-11', total: 5, elec: 2, mech: 2, other: 1 },
    { well: 'A-152', total: 5, elec: 5, mech: 0, other: 0 },
    { well: 'A-179', total: 5, elec: 3, mech: 1, other: 1 },
    { well: 'A-208', total: 5, elec: 4, mech: 1, other: 0 }
  ],

  /* ---------------- Maintainability (TTR) ---------------- */
  ttr: {
    global: { n: 93, nNoYearFilter: 107, mttr: 52.8, p50: 42.0, p90: 110.2, min: 15.7, max: 154, lostDays: 4915, pctOver60: 25, availability: 90.5 },
    byMode: [
      { key: 'electrical', n: 71, mttr: 49.4, p50: 41.0, p90: 102.0, lost: 3509, pctLost: 71, mtbf: 699, avail: 93.4 },
      { key: 'mechanical', n: 16, mttr: 71.4, p50: 59.9, p90: 115.0, lost: 1143, pctLost: 23, mtbf: 2660, avail: 97.4 },
      { key: 'low_eff', n: 4, mttr: 41.5, p50: 36.5, p90: 62.2, lost: 166, pctLost: 3, mtbf: null, avail: null },
      { key: 'tbd', n: 2, mttr: 48.5, p50: null, p90: null, lost: 97, pctLost: 2, mtbf: null, avail: null }
    ],
    byVendor: [
      { key: 'SLB', n: 40, mttr: 44.2, p50: 39.4, p90: 70.5 },
      { key: 'BKH', n: 46, mttr: 60.2, p50: 47.5, p90: 119.0 },
      { key: 'ALK', n: 7, mttr: 53.7, p50: 35.0, p90: 105.6 }
    ],
    byPlatform: [
      { key: 'A', n: 23, mttr: 38.6, p50: 34, p90: 56, over60: 9 },
      { key: 'B', n: 25, mttr: 57.7, p50: 46, p90: 117, over60: 32 },
      { key: 'C', n: 7, mttr: 97.7, p50: 102, p90: 128.8, over60: 86 },
      { key: 'D', n: 38, mttr: 50.0, p50: 43, p90: 91.3, over60: 18 }
    ],
    byYear: {
      years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
      n:     [3, 6, 5, 17, 15, 16, 20, 7, 4],
      mttr:  [79.0, 30.2, 32.8, 41.7, 53.3, 74.9, 52.8, 61.0, 36.0]
    },
    histogram: [
      { label: '0–15', n: 0, days: 0 },
      { label: '15–30', n: 20, days: 477 },
      { label: '30–45', n: 29, days: 1063 },
      { label: '45–60', n: 21, days: 1033 },
      { label: '60–90', n: 10, days: 742 },
      { label: '90–180', n: 13, days: 1600 },
      { label: '180–365', n: 0, days: 0 }
    ],
    topWellsLost: [
      ['A-155', 375], ['A-139', 358], ['A-11', 309], ['A-127', 303], ['A-157', 300],
      ['A-166', 230], ['A-8', 229], ['A-152', 228], ['A-186', 215], ['A-208', 213],
      ['A-161', 201], ['A-300', 195], ['A-287', 189], ['A-256', 164], ['A-283', 154]
    ]
  },

  /* ---------------- Deferred production 2024-2026 (F2 lám. 6) ---------------- */
  deferred: {
    listed: 40, matched: 39, withTtr: 26, mbdTotal: 107.2, mbdPerExit: 2.68,
    ttrDaysTotal: 1348, mbdDaysTotal: 4031, mbdDaysPerEvent: 155,
    byMode: [
      { key: 'electrical', events: 28, mbd: 72.8, mbdDays: 2467, pct: 61.2 },
      { key: 'mechanical', events: 4, mbd: 12.3, mbdDays: 775, pct: 19.2 },
      { key: 'low_eff', events: 7, mbd: 20.6, mbdDays: 788, pct: 19.6 }
    ],
    /* Top events by Mbd·d (TTR válido / *estimado) */
    topEvents: [
      { month: '2025-12', well: 'T-121', mode: 'electrical', mbd: 3.8, ttr: 135, mbdDays: 513, est: true },
      { month: '2025-06', well: 'A-153', mode: 'low_eff', mbd: 4.4, ttr: 85, mbdDays: 374, est: true },
      { month: '2024-12', well: 'T-121', mode: 'mechanical', mbd: 3.2, ttr: 112, mbdDays: 358.4, est: false },
      { month: '2024-10', well: 'A-166', mode: 'mechanical', mbd: 3.0, ttr: 111, mbdDays: 333, est: false },
      { month: '2024-04', well: 'A-414', mode: 'electrical', mbd: 2.3, ttr: 99, mbdDays: 227.7, est: true },
      { month: '2025-12', well: 'A-179', mode: 'electrical', mbd: 3.9, ttr: 54, mbdDays: 210.6, est: true },
      { month: '2024-05', well: 'A-11', mode: 'low_eff', mbd: 2.7, ttr: 70, mbdDays: 189, est: false },
      { month: '2024-11', well: 'A-155', mode: 'electrical', mbd: 3.4, ttr: 52, mbdDays: 176.8, est: false }
    ]
  },

  /* ---------------- Weibull MLE with censoring ---------------- */
  weibull: [
    { group: 'all', label: 'all', runs: 197, fails: 163, beta: 1.344, eta: 520.1, mttf: 477.3 },
    { group: 'mode', label: 'electrical', runs: 197, fails: 118, beta: 1.515, eta: 655.0, mttf: 590.6 },
    { group: 'mode', label: 'mechanical', runs: 197, fails: 31, beta: 0.995, eta: 2679, mttf: 2684 },
    { group: 'mode', label: 'low_eff', runs: 197, fails: 8, beta: 1.809, eta: 2890, mttf: 2569 },
    { group: 'vendor', label: 'SLB', runs: 82, fails: 68, beta: 1.316, eta: 508.5, mttf: 468.5 },
    { group: 'vendor', label: 'BKH', runs: 99, fails: 84, beta: 1.384, eta: 539.8, mttf: 492.9 },
    { group: 'vendor', label: 'ALK', runs: 14, fails: 9, beta: 1.875, eta: 443.2, mttf: 393.4 },
    { group: 'platform', label: 'Ayatsil-A', runs: 52, fails: 42, beta: 1.481, eta: 590.8, mttf: 534.2 },
    { group: 'platform', label: 'Ayatsil-B', runs: 56, fails: 51, beta: 1.264, eta: 477.6, mttf: 443.8 },
    { group: 'platform', label: 'Ayatsil-C', runs: 26, fails: 18, beta: 0.989, eta: 491.2, mttf: 493.5 },
    { group: 'platform', label: 'Ayatsil-D', runs: 63, fails: 52, beta: 1.513, eta: 519.9, mttf: 468.9 },
    { group: 'cohort', label: '< 2020', runs: 49, fails: 49, beta: 1.048, eta: 443.5, mttf: 435.3 },
    { group: 'cohort', label: '2020–2022', runs: 70, fails: 70, beta: 1.418, eta: 397.0, mttf: 361.1 },
    { group: 'cohort', label: '≥ 2023', runs: 78, fails: 44, beta: 1.876, eta: 703.3, mttf: 624.4 }
  ],

  /* Start-year cohorts (TTF of failed runs) vs PEMEX average run life (F2 lám. 48) */
  cohorts: {
    years:      [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    runs:       [5, 9, 8, 15, 12, 25, 20, 25, 30, 20, 23],
    failed:     [5, 9, 8, 15, 12, 25, 20, 25, 27, 10, 7],
    ttfAvg:     [73.5, 466.5, 236.7, 531.6, 578.9, 361.0, 341.3, 380.9, 526.8, 401.8, 255.3],
    pctUnder1:  [100, 44, 75, 33, 25, 48, 60, 52, 22, 30, 71],
    tvPemex:    [50, 80, 175, 210, 270, 310, 330, 360, 375, 383, 417]
  },

  /* ---------------- Context ---------------- */
  actions: {
    years: [2022, 2023, 2024],
    rows: [
      { key: 'choke', v: [2, 3, 3] },
      { key: 'frequency', v: [17, 35, 104] },
      { key: 'cleaning', v: [12, 35, 70] },
      { key: 'voltage', v: [10, 20, 37] }
    ],
    total: [41, 93, 214],
    alarms2024: 152
  },
  squeeze: {
    total: 22, stimSqueeze: 16, squeezeOnly: 6,
    byPlatform: { A: 7, B: 3, C: 3, D: 9 },
    byYear: { years: [2023, 2024, 2025, 2026], v: [3, 8, 9, 2] },
    withLaterExit: 9, medianDaysToExit: 459,
    rows: [
      ['Ayatsil-D', 'A-157', '2023-08-19', 'ES', 'CHEM', 593, true],
      ['Ayatsil-D', 'A-256', '2023-11-25', 'S', 'CHEM', 459, true],
      ['Ayatsil-B', 'A-322', '2023-11-30', 'S', 'CHEM', 385, true],
      ['Ayatsil-A', 'A-453', '2024-02-09', 'ES', 'CHEM', 552, true],
      ['Ayatsil-D', 'A-179', '2024-05-17', 'ES', 'CHEM', 556, true],
      ['Ayatsil-A', 'A-151', '2024-06-09', 'S', 'CHEM', 724, false],
      ['Ayatsil-D', 'A-457', '2024-06-10', 'ES', 'CHEM', 641, true],
      ['Ayatsil-D', 'A-11', '2024-07-12', 'ES', 'CHEM', 409, true],
      ['Ayatsil-B', 'A-414', '2024-07-25', 'ES', 'CHEM', 678, false],
      ['Ayatsil-C', 'A-285', '2024-10-01', 'ES', 'CHEM', 610, false],
      ['Ayatsil-D', 'A-157', '2024-10-29', 'S', 'HLB', 156, true],
      ['Ayatsil-B', 'A-66', '2025-02-28', 'ES', 'HLB', 460, false],
      ['Ayatsil-C', 'A-287', '2025-04-22', 'ES', 'HLB', 407, false],
      ['Ayatsil-A', 'A-24', '2025-05-13', 'S', 'CHEM', 386, false],
      ['Ayatsil-D', 'A-157', '2025-07-30', 'ES', 'HLB', 308, false],
      ['Ayatsil-A', 'A-453', '2025-09-03', 'ES', 'HLB', 242, true],
      ['Ayatsil-D', 'A-11', '2025-09-13', 'ES', 'HLB', 263, false],
      ['Ayatsil-C', 'A-48', '2025-10-16', 'ES', 'HLB', 230, false],
      ['Ayatsil-A', 'A-22', '2025-11-02', 'ES', 'HLB', 213, false],
      ['Ayatsil-A', 'A-4', '2025-12-12', 'S', 'HLB', 173, false],
      ['Ayatsil-D', 'A-179', '2026-01-06', 'ES', 'HLB', 148, false],
      ['Ayatsil-A', 'A-453', '2026-05-24', 'ES', 'HLB', 10, false]
    ]
  },
  /* RMNE regional exit index (F2 lám. 4) - REGIONAL, not Ayatsil only */
  rmne: {
    years:     [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    exits:     [31, 34, 48, 54, 32, 32, 32, 40],
    wells:     [61, 70, 81, 81, 78, 84, 92, 85],
    index:     [50.8, 48.6, 59.3, 66.7, 41.0, 38.1, 34.8, 45.0],
    ayatsil:   [9, 6, 18, 27, 20, 25, 15, 23],
    lambdaAy:  [0.94, 0.36, 0.79, 1.07, 0.88, 0.88, 0.41, 0.63]
  },
  tvpByField: [
    { field: 'Ayatsil-Tekel', days: 406 },
    { field: 'Maloob-Zaap', days: 482 },
    { field: 'Ek-Balam-Takin', days: 907 }
  ],
  operating: { depth: 2544, hz: 53, kw: 440, motorTemp: 176, h2s: 19, api: 10.3, visc: 9031 },

  /* ---------------- Opportunities (8_Oportunidades) ---------------- */
  opportunities: [
    { id: 1, prio: 'high', value: '72.4%',
      es: { f: 'Falla eléctrica es la causa dominante', e: 'Eléctricas: 118 de 163 salidas', a: 'Weibull eléctrica β≈1.5, η≈655 d: degradación acelerada, no aleatoria. Programa de confiabilidad eléctrica de fondo: QA/QC de empalme (cabina, procedimiento certificado, prueba megger/hipot antes y después de bajar), penetrador de cápsula hermético, MLE encapsulado; RCA/DIFA obligatorio de cada eléctrica.', k: '−30% salidas eléctricas/año' },
      en: { f: 'Electrical failure is the dominant cause', e: 'Electrical: 118 of 163 exits', a: 'Electrical Weibull β≈1.5, η≈655 d: accelerated, non-random degradation. Downhole electrical reliability program: splice QA/QC (splicing cabin, certified procedure, megger/hipot before and after RIH), hermetic capsule penetrator, encapsulated MLE; mandatory RCA/DIFA for every electrical failure.', k: '−30% electrical exits/yr' } },
    { id: 2, prio: 'high', value: '47.2%',
      es: { f: 'Empalme en penetrador de cápsula + cable MLE', e: '65% de las eléctricas (F1 lám.4) ≈ 77 salidas est.', a: 'Concentrar el RCA en el punto de conexión motor-cable: temperatura de motor (176 °C) y H2S 19% exceden la experiencia KMZ → especificar MLE para alta temperatura/H2S, barrera de plomo, y auditar al 100% los empalmes en campo.', k: 'Empalme <20% de eléctricas' },
      en: { f: 'Capsule-penetrator splice + MLE cable', e: '65% of electrical (F1 sl.4) ≈ 77 est. exits', a: 'Focus RCA on the motor–cable connection: motor temperature (176 °C) and 19% H2S exceed KMZ experience → specify high-temperature/H2S MLE, lead barrier, and audit 100% of field splices.', k: 'Splice <20% of electrical' } },
    { id: 3, prio: 'high', value: '45.4%',
      es: { f: 'Mortalidad infantil y fallas prematuras', e: 'Prematuras (<1 año): 45%; infantil (<90 d): 12%', a: 'Las fallas tempranas apuntan a instalación/arranque/diseño: checklist de instalación auditado, arranque asistido con ventanas operativas, validación de diseño (±10%), y reclamo de garantía (garantía 1 año) para cada falla <365 d.', k: 'Prematuras <30%; infantil <5%' },
      en: { f: 'Infant mortality and premature failures', e: 'Premature (<1 yr): 45%; infant (<90 d): 12%', a: 'Early failures point to installation/start-up/design: audited installation checklist, assisted start-up with operating windows, design validation (±10%), and warranty claim (1-yr warranty) for every failure <365 d.', k: 'Premature <30%; infant <5%' } },
    { id: 4, prio: 'high', value: '51.5%',
      es: { f: 'Pozos bad actor concentran salidas', e: '13 pozos concentran 52% de las salidas', a: 'RCA específico por pozo (≥5 salidas): trayectoria/dogleg en zona de asentamiento, cercanía a fracturas (A-127/A-186), incrustación, régimen operativo; considerar cambio de diseño o de sistema.', k: '−50% salidas en bad actors' },
      en: { f: 'Bad-actor wells concentrate exits', e: '13 wells account for 52% of exits', a: 'Well-specific RCA (≥5 exits): trajectory/dogleg at setting depth, proximity to fractures (A-127/A-186), scaling, operating regime; consider design or lift-system change.', k: '−50% bad-actor exits' } },
    { id: 5, prio: 'high', value: '52.8 d',
      es: { f: 'Tiempo de reparación largo', e: 'MTTR 53 d; P50 42 d; P90 110 d', a: 'Reducir el TTR atacando la cola (P90): equipo BEC de respaldo en almacén por plataforma, contrato marco de equipo de reparación con disponibilidad garantizada, kit de empalme/cable pre-posicionado, programación de RBEC al detectar alarma (no después de la salida).', k: 'MTTR ≤ 45 d; P90 ≤ 90 d' },
      en: { f: 'Long repair time', e: 'MTTR 53 d; P50 42 d; P90 110 d', a: 'Cut TTR by attacking the tail (P90): backup ESP in warehouse per platform, framework contract for workover rig with guaranteed availability, pre-positioned splice/cable kit, schedule ESP replacement upon alarm (not after the exit).', k: 'MTTR ≤ 45 d; P90 ≤ 90 d' } },
    { id: 6, prio: 'medium', value: '32.6%',
      es: { f: 'Intervalos >90 d dominan los días perdidos', e: 'TTR>90 d: 13 eventos = 33% de los días', a: 'Gestión de cola: revisión semanal de pozos sin BEC > 60 d con causa de espera (material, equipo, decisión técnica, presupuesto) y escalamiento; registrar fecha de RMA/RME para descomponer el TTR.', k: '0 eventos >180 d' },
      en: { f: 'Intervals >90 d dominate lost days', e: 'TTR>90 d: 13 events = 33% of days', a: 'Queue management: weekly review of wells without ESP > 60 d with waiting cause (material, rig, technical decision, budget) and escalation; record RMA/RME dates to break down TTR.', k: '0 events >180 d' } },
    { id: 7, prio: 'medium', value: '90.5%',
      es: { f: 'Disponibilidad inherente del sistema', e: 'A = MTBF/(MTBF+MTTR) = 90.5%', a: 'Cada 10 días de MTTR reducidos o 100 días de MTBF ganados elevan la disponibilidad; usar el simulador para priorizar.', k: 'A ≥ 92%' },
      en: { f: 'Inherent system availability', e: 'A = MTBF/(MTBF+MTTR) = 90.5%', a: 'Every 10 days of MTTR reduced or 100 days of MTBF gained raise availability; use the simulator to prioritize.', k: 'A ≥ 92%' } },
    { id: 8, prio: 'medium', value: '19.0%',
      es: { f: 'Falla mecánica concentrada al inicio de cada plataforma', e: 'Mecánicas: 31 salidas; MTTR mecánica 71 d', a: 'PEMEX las asocia al inicio de producción (A-1, A-133, A-DL1, A-127, A-186), pero la base muestra repunte 2022-2024 (6, 5 y 4/año) y su MTTR es ~45% mayor que el de las eléctricas → DIFA de cada mecánica (sólidos/arena, incrustación, ejes), control de sólidos en arranque y verificar efecto de ejes 1.18" y bujes de carburo (2024).', k: '≤ 2 mecánicas/año' },
      en: { f: 'Mechanical failure concentrated at each platform start-up', e: 'Mechanical: 31 exits; mechanical MTTR 71 d', a: 'PEMEX links them to production start-up (A-1, A-133, A-DL1, A-127, A-186), but the base shows a 2022-2024 rebound (6, 5 and 4/yr) and their MTTR is ~45% higher than electrical → DIFA for each mechanical failure (solids/sand, scale, shafts), solids control at start-up and verify effect of 1.18" shafts and carbide bushings (2024).', k: '≤ 2 mechanical/yr' } },
    { id: 9, prio: 'medium', value: '97.7 d',
      es: { f: 'TTR muy superior en Ayatsil-C y en equipos BKH', e: 'MTTR Ayatsil-C 98 d (global 53 d); BKH 60 d vs SLB 44 d', a: 'Revisar la logística específica de Ayatsil-C (plataforma con pozos Tekel; 86% de sus TTR > 60 d) y los tiempos de entrega por fabricante; acordar SLA de suministro de equipo de reemplazo y stock mínimo por fabricante.', k: 'MTTR por plataforma ≤ 50 d' },
      en: { f: 'Much higher TTR at Ayatsil-C and on BKH units', e: 'MTTR Ayatsil-C 98 d (global 53 d); BKH 60 d vs SLB 44 d', a: 'Review Ayatsil-C specific logistics (platform with Tekel wells; 86% of its TTR > 60 d) and lead times per vendor; agree replacement-equipment supply SLA and minimum stock per vendor.', k: 'MTTR per platform ≤ 50 d' } },
    { id: 10, prio: 'medium', value: '—',
      es: { f: 'Diferencias entre fabricantes', e: 'MTBF y % prematuras por fabricante', a: 'Usar MTBF y % prematuras por fabricante (normalizados por época) en la evaluación de desempeño contractual y en el protocolo de selección (F2 lám. 23).', k: 'Scorecard anual por fabricante' },
      en: { f: 'Differences between vendors', e: 'MTBF and % premature per vendor', a: 'Use MTBF and % premature per vendor (normalized by installation era) in contractual performance evaluation and in the selection protocol (F2 sl. 23).', k: 'Annual vendor scorecard' } },
    { id: 11, prio: 'medium', value: '—',
      es: { f: 'Incrustación / limpieza', e: '21 squeeze en 16 pozos (2023-26); baches de limpieza 12→70 (2022-24)', a: 'Medir efecto: comparar TTF antes/después de squeeze en los 16 pozos; estandarizar frecuencia de bache de limpieza por pozo según tendencia de corriente.', k: 'TTF post-squeeze > pre' },
      en: { f: 'Scaling / cleaning', e: '21 squeezes in 16 wells (2023-26); cleaning batches 12→70 (2022-24)', a: 'Measure effect: compare TTF before/after squeeze in the 16 wells; standardize cleaning-batch frequency per well based on current trend.', k: 'Post-squeeze TTF > pre' } },
    { id: 12, prio: 'high', value: '—',
      es: { f: 'Brechas de datos para RCA', e: 'Sin subcausa/DIFA por evento; sin fecha RMA/RME', a: 'Crear registro único de salidas: causa raíz (DIFA), componente, fabricante, fechas salida→RMA→llegada equipo→arranque, Mbd perdidos; permite Pareto por componente y TTR descompuesto.', k: '100% eventos con DIFA' },
      en: { f: 'Data gaps for RCA', e: 'No sub-cause/DIFA per event; no RMA/RME dates', a: 'Create a single exit register: root cause (DIFA), component, vendor, dates exit→RMA→equipment arrival→start-up, lost Mbd; enables component Pareto and decomposed TTR.', k: '100% events with DIFA' } }
  ],

  /* Benefit simulator defaults (8_Oportunidades) */
  simulator: { exitsYr: 21.0, elecYr: 14.33, elecReduction: 30, mttr: 52.85, mttrReduction: 15, mbd: 2.68 },

  limitations: {
    es: [
      'No existe un registro de causa raíz (DIFA/desensamble) a nivel evento: el desglose por componente eléctrico es el % agregado de PEMEX (F1 lám. 4) y suma 83%.',
      'El TTR es el intervalo salida → arranque del siguiente equipo; no se puede descomponer (espera de equipo, material, ejecución) porque no hay fechas RMA/RME por evento.',
      'Mbd perdidos sólo disponibles para 2024-2026 (F2 lám. 6), leídos de etiquetas en gráfica; la producción diferida es parcial.',
      '30 corridas en operación no tienen fecha de arranque explícita: se estimó como corte − días operados (afecta sólo exposición/censura).',
      'El índice de salidas RMNE incluye KMZ y Ek-Balam: se presenta sólo como contexto regional.',
      'Las comparaciones entre fabricantes/plataformas no controlan época, severidad del pozo ni diseño: usar como indicio, no como conclusión contractual.',
      'Totales PEMEX por modo difieren ±1-2 entre la gráfica de campo (119/31/4/2/7) y la suma por plataforma; la base (118/31/4/2/8) se ubica entre ambas.',
      'Los KPI de TTR usan sólo intervalos con siguiente arranque explícito (93 con arranque ≥ 2017): 2024-2026 quedan subrepresentados.'
    ],
    en: [
      'No event-level root-cause record (DIFA/teardown) exists: the electrical component breakdown is PEMEX aggregate % (F1 sl. 4) and sums to 83%.',
      'TTR is the exit → next-unit start-up interval; it cannot be decomposed (rig wait, material, execution) since there are no RMA/RME dates per event.',
      'Lost Mbd available only for 2024-2026 (F2 sl. 6), read from chart labels; deferred production is partial.',
      '30 running units lack an explicit start date: estimated as cut-off − days run (affects exposure/censoring only).',
      'The RMNE exit index includes KMZ and Ek-Balam: shown only as regional context.',
      'Vendor/platform comparisons do not control for era, well severity or design: treat as indicative, not as contractual conclusions.',
      'PEMEX totals by mode differ ±1-2 between the field chart (119/31/4/2/7) and the platform sum; the event base (118/31/4/2/8) lies in between.',
      'TTR KPIs use only intervals with an explicit next start-up (93 with start ≥ 2017): 2024-2026 are under-represented.'
    ]
  }
};
