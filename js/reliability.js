/* ==========================================================================
   AYATSIL VIEWER - ESP (BEC) Reliability & Maintainability Module
   Renders the full failure-cause / repair-time analysis from
   RELIABILITY_DATA (js/reliability_data.js) into #reliabilityRoot.
   Bilingual (ES/EN) via I18N; charts via Chart.js 3.x.
   ========================================================================== */

const ReliabilityModule = (() => {
  const D = (typeof RELIABILITY_DATA !== 'undefined') ? RELIABILITY_DATA : null;

  /* ---------------------------------------------------------------------
     Translations (merged into I18N at load so data-i18n keys also work)
     --------------------------------------------------------------------- */
  const TX = {
    es: {
      tab_reliability: 'Confiabilidad & Mantenibilidad BEC',
      rel_title: 'Confiabilidad & Mantenibilidad de Sistemas BEC',
      rel_subtitle: 'Causas de falla, KPI de confiabilidad (λ, MTBF, Weibull), tiempos de reparación (MTTR, P50/P90), producción diferida y oportunidades de mejora priorizadas.',
      rel_tab_summary: 'Resumen', rel_tab_failures: 'Causas de Falla', rel_tab_repair: 'Reparación (TTR)',
      rel_tab_deferred: 'Producción Diferida', rel_tab_weibull: 'Weibull & Cohortes', rel_tab_context: 'Contexto & Acciones',
      rel_tab_opps: 'Oportunidades & Simulador',
      rel_hero_kicker: 'Análisis de Confiabilidad BEC · Campo Ayatsil (incl. Tekel en Ayatsil-C)',
      rel_hero_text: '197 corridas BEC (163 salidas por falla + 34 en operación) con corte al 03-06-2026. Indicadores calculados por exposición equipo-año y Weibull MLE con censura.',
      rel_download: 'Libro fuente',
      rel_kpi_exits: 'Salidas por falla', rel_kpi_exits_sub: '197 corridas · 34 censuradas',
      rel_kpi_lambda: 'Tasa de falla λ', rel_kpi_lambda_sub: 'fallas/equipo-año · 225.8 eq-año',
      rel_kpi_mtbf: 'MTBF', rel_kpi_mtbf_sub: '2023-25: 588 d (λ 0.62)',
      rel_kpi_mttr: 'MTTR', rel_kpi_mttr_sub: 'P50 42 d · P90 110 d · n=93',
      rel_kpi_avail: 'Disponibilidad inherente', rel_kpi_avail_sub: 'A = MTBF/(MTBF+MTTR)',
      rel_kpi_prem: 'Fallas prematuras', rel_kpi_prem_sub: '<1 año · infantil (<90 d) 12%',
      rel_kpi_ba: 'Bad actors (≥5 salidas)', rel_kpi_ba_sub: '13 pozos = 84 salidas',
      rel_kpi_beta: 'Weibull global', rel_kpi_beta_sub: 'η 520 d · MTTF 477 d',
      rel_kpi_lost: 'Días-pozo perdidos', rel_kpi_lost_sub: 'Σ TTR válido · 25% >60 d',
      rel_kpi_deferred: 'Producción diferida', rel_kpi_deferred_sub: 'Mbd·d 2024-26 · 26 eventos con TTR',
      rel_ins_title: 'Hallazgos clave',
      rel_ins_1: '<b>Falla eléctrica = 72%</b> de las salidas; empalme en penetrador de cápsula + cable MLE ≈ <b>47%</b> del total.',
      rel_ins_2: '<b>45%</b> de las fallas ocurren antes de 1 año y <b>12%</b> antes de 90 días: calidad de instalación/arranque.',
      rel_ins_3: '<b>13 pozos bad actor</b> concentran el <b>52%</b> de las salidas (A-127, A-157, A-DL1…).',
      rel_ins_4: 'MTTR <b>53 d</b> con cola larga (P90 110 d): eventos >90 d = <b>33%</b> de los días perdidos; Ayatsil-C MTTR 98 d.',
      rel_ins_5: 'Weibull β = <b>1.34</b> (eléctrica 1.52): desgaste/degradación temprana; la cohorte ≥2023 mejora (η 703 d).',
      rel_ins_6: 'Simulador: −30% eléctricas y −15 d MTTR ⇒ <b>≈478 días-pozo</b> y <b>≈1,280 Mb/año</b> recuperados.',
      rel_c_pareto: 'Pareto de Modos de Falla', rel_c_pareto_sub: '163 salidas · % acumulado',
      rel_c_yearly: 'Salidas por Año y Modo vs. Tasa de Falla λ', rel_c_yearly_sub: 'λ = fallas / exposición equipo-año',
      rel_c_elec: 'Falla Eléctrica por Componente', rel_c_elec_sub: '% de eléctricas (PEMEX F1 lám. 4) · salidas est. base 118',
      rel_c_lambda: 'λ y MTBF por Año de Falla', rel_c_lambda_sub: 'Exposición incluye corridas censuradas',
      rel_c_prem: '% Fallas Prematuras e Infantiles por Año', rel_c_prem_sub: 'TTF <365 d y <90 d',
      rel_c_plat: 'Salidas por Plataforma y Modo', rel_c_plat_sub: 'λ · MTBF · % prematuras',
      rel_c_vendor: 'Desempeño por Fabricante', rel_c_vendor_sub: 'MTBF y mediana TTF [d] · % prematuras',
      rel_c_ttf: 'Rango de TTF × Modo', rel_c_ttf_sub: '% <1 año: eléctrica 41% · mecánica 61%',
      rel_c_ba: 'Pozos Bad Actor (≥5 salidas)', rel_c_ba_sub: '13 pozos = 84 salidas (52%)',
      rel_c_ttr_mode: 'TTR por Modo de Falla', rel_c_ttr_mode_sub: 'MTTR · P50 · P90 [d]',
      rel_c_ttr_vendor: 'TTR por Fabricante', rel_c_ttr_vendor_sub: 'MTTR · P50 · P90 [d]',
      rel_c_ttr_plat: 'TTR por Plataforma', rel_c_ttr_plat_sub: 'MTTR [d] · % eventos >60 d',
      rel_c_ttr_year: 'MTTR por Año de Falla', rel_c_ttr_year_sub: 'n intervalos válidos · 2026 sin datos',
      rel_c_ttr_hist: 'Distribución de TTR y Días Perdidos', rel_c_ttr_hist_sub: '93 intervalos · 4,915 días',
      rel_c_ttr_wells: 'Pareto de Días Perdidos por Pozo (Top 15)', rel_c_ttr_wells_sub: '% acumulado sobre 4,915 d',
      rel_c_def_mode: 'Producción Diferida por Modo', rel_c_def_mode_sub: 'Mbd·d (= Mb) · eventos 2024-26 vinculados',
      rel_c_def_top: 'Eventos con Mayor Producción Diferida', rel_c_def_top_sub: 'Mbd × TTR · *TTR estimado',
      rel_c_weib: 'Parámetro de Forma Weibull β por Subconjunto', rel_c_weib_sub: 'β<1 infantil · β≈1 aleatoria · β>1 desgaste',
      rel_c_weib_tbl: 'Parámetros Weibull (MLE con censura)', rel_c_weib_tbl_sub: 'Riesgos competitivos por modo',
      rel_c_cohort: 'Cohortes por Año de Arranque vs. Vida Promedio PEMEX', rel_c_cohort_sub: 'TTF prom. falladas · TV PEMEX F2 lám. 48',
      rel_c_actions: 'Acciones de Optimización para Prolongar la Vida BEC', rel_c_actions_sub: 'F2 lám. 38 (RMNE) · 152 alarmas en 2024',
      rel_c_sqz: 'Tratamientos Squeeze 2023-2026', rel_c_sqz_sub: '22 tratamientos · 9 con salida posterior (mediana 459 d)',
      rel_c_sqz_tbl: 'Detalle de Tratamientos Squeeze', rel_c_sqz_tbl_sub: 'Días a la siguiente salida (≥ si sin salida al corte)',
      rel_c_rmne: 'Índice de Salidas RMNE vs. λ Ayatsil', rel_c_rmne_sub: 'Nivel REGIONAL (incluye KMZ, Ek-Balam)',
      rel_c_tvp: 'Tiempo de Vida Promedio por Campo', rel_c_tvp_sub: 'F2 lám. 3 · días',
      rel_c_ops: 'Condiciones Operativas Ayatsil', rel_c_ops_sub: 'F2 lám. 22 · más severas que KMZ',
      rel_c_opps: 'Oportunidades de Mejora Priorizadas', rel_c_opps_sub: '12 hallazgos cuantificados · 8_Oportunidades',
      rel_c_sim: 'Simulador de Beneficio', rel_c_sim_sub: 'Base: promedio anual 2023-2025 · editable',
      rel_c_lim: 'Limitaciones de los Datos', rel_c_lim_sub: '9_Conciliacion',
      rel_mode_electrical: 'Eléctrica', rel_mode_mechanical: 'Mecánica', rel_mode_low_eff: 'Baja eficiencia',
      rel_mode_high_wc: 'Alto corte de agua', rel_mode_tbd: 'Por definir', rel_mode_other: 'Otras',
      rel_comp_splice: 'Empalme penetrador cápsula', rel_comp_mle: 'Cable MLE', rel_comp_motor: 'Motor',
      rel_comp_overcurrent: 'Sobrecorriente', rel_comp_penetrator_bc: 'Penetrador BC', rel_comp_undisclosed: 'No desglosado',
      rel_l_exits: 'Salidas', rel_l_cum: '% acumulado', rel_l_pemex: 'PEMEX F1', rel_l_lambda: 'λ [f/eq-año]',
      rel_l_mtbf: 'MTBF [d]', rel_l_prem: '% prematuras (<1 año)', rel_l_inf: '% infantil (<90 d)',
      rel_l_mttr: 'MTTR [d]', rel_l_p50: 'P50 [d]', rel_l_p90: 'P90 [d]', rel_l_n: 'n', rel_l_lost: 'Días perdidos',
      rel_l_over60: '% >60 d', rel_l_days: 'Días', rel_l_events: 'Eventos', rel_l_median_ttf: 'Mediana TTF [d]',
      rel_l_beta: 'β (forma)', rel_l_eta: 'η [d]', rel_l_mttf: 'MTTF [d]', rel_l_runs: 'Corridas', rel_l_fails: 'Fallas',
      rel_l_ttf_avg: 'TTF prom. falladas [d]', rel_l_tv_pemex: 'TV prom. PEMEX [d]', rel_l_pct_u1: '% falladas <1 año',
      rel_l_index: 'Índice RMNE [%]', rel_l_lambda_ay: 'λ Ayatsil', rel_l_avail: 'A [%]', rel_l_total: 'Total',
      rel_l_platform: 'Plataforma', rel_l_vendor: 'Fabricante', rel_l_mode: 'Modo', rel_l_well: 'Pozo', rel_l_month: 'Mes',
      rel_l_mbd: 'Mbd', rel_l_mbdd: 'Mbd·d', rel_l_pct: '%', rel_l_date: 'Fecha', rel_l_type: 'Tipo', rel_l_company: 'Cía.',
      rel_l_days_next: 'Días a sig. salida', rel_l_status: 'Situación', rel_l_subset: 'Subconjunto', rel_l_interp: 'Interpretación',
      rel_l_year: 'Año', rel_l_finding: 'Hallazgo', rel_l_evidence: 'Evidencia', rel_l_value: 'Valor', rel_l_action: 'Palanca / acción recomendada',
      rel_l_target: 'KPI meta', rel_l_priority: 'Prioridad', rel_l_corridas: 'Corridas', rel_l_elec: 'Eléc.', rel_l_mech: 'Mec.',
      rel_l_ttr: 'TTR [d]',
      rel_act_choke: 'Ajuste de estrangulador', rel_act_frequency: 'Ajuste de frecuencia', rel_act_cleaning: 'Bache de limpieza', rel_act_voltage: 'Optimización de voltaje',
      rel_sqz_ES: 'Estimulación + Squeeze', rel_sqz_S: 'Squeeze',
      rel_sqz_exit: 'Salida posterior', rel_sqz_noexit: 'Sin salida al corte',
      rel_w_all: 'Todas las causas', rel_w_infant: 'Mortalidad infantil', rel_w_random: 'Aleatoria', rel_w_wear: 'Desgaste',
      rel_w_g_mode: 'Modo', rel_w_g_vendor: 'Fabricante', rel_w_g_platform: 'Plataforma', rel_w_g_cohort: 'Cohorte arranque', rel_w_g_all: 'Global',
      rel_prio_high: 'Alta', rel_prio_medium: 'Media',
      rel_sim_elec_red: 'Reducción de salidas eléctricas', rel_sim_mttr_red: 'Reducción de MTTR', rel_sim_mbd: 'Mbd perdidos por salida',
      rel_sim_exits: 'Salidas/año actuales', rel_sim_elec: 'Eléctricas/año actuales', rel_sim_mttr: 'MTTR actual',
      rel_sim_avoided: 'Salidas evitadas/año', rel_sim_days_a: 'Días-pozo por salidas evitadas', rel_sim_days_b: 'Días-pozo por menor MTTR',
      rel_sim_days_tot: 'Total días-pozo recuperados/año', rel_sim_mb: 'Producción recuperada [Mb/año]', rel_sim_esp: 'Equipos BEC no consumidos/año',
      rel_sim_avail: 'Disponibilidad inherente estimada', rel_sim_reset: 'Restablecer',
      rel_sim_note: 'Orden de magnitud: supone que el pozo produce los Mbd perdidos durante todo el TTR evitado. Valorizar con precio/costo de intervención vigentes.',
      rel_ops_depth: 'Profundidad BEC', rel_ops_freq: 'Frecuencia', rel_ops_power: 'Potencia', rel_ops_temp: 'Temp. motor', rel_ops_h2s: 'H₂S', rel_ops_api: 'Densidad', rel_ops_visc: 'Viscosidad sup.',
      rel_note_regional: 'Datos RMNE regionales: contexto, no indicador sólo-Ayatsil.',
      rel_note_est: '*TTR estimado = (corte − días en operación) − fecha de salida; sólo se usa en producción diferida, no en los KPI de TTR.',
      rel_note_def: 'Mbd leídos de etiquetas de F2 lám. 6 (2024-2026). 40 salidas listadas, 39 vinculadas; 26 con TTR válido o estimado*. Promedio 2.68 Mbd por salida.',
      rel_note_vendor_unid: 'Fabricante no identificado: 2 salidas.',
      rel_sources: 'Fuente: libro Analisis_Causas_Fallas_y_Reparacion_BEC_Ayatsil.xlsx (carpetas "01. Mesas de trabajo Sierra Madre", "Info Sierra Madre", "Información Sierra M"). Corte 03-06-2026.',
      rel_glossary: 'λ = fallas / exposición (equipo-año) · MTBF = 365.25/λ · MTTR = promedio de TTR válido (≤365 d, arranque ≥2017) · A = MTBF/(MTBF+MTTR) · Weibull: β forma, η vida característica (63.2% fallado).'
    },
    en: {
      tab_reliability: 'ESP Reliability & Maintainability',
      rel_title: 'ESP System Reliability & Maintainability',
      rel_subtitle: 'Failure causes, reliability KPIs (λ, MTBF, Weibull), repair times (MTTR, P50/P90), deferred production and prioritized improvement opportunities.',
      rel_tab_summary: 'Summary', rel_tab_failures: 'Failure Causes', rel_tab_repair: 'Repair (TTR)',
      rel_tab_deferred: 'Deferred Production', rel_tab_weibull: 'Weibull & Cohorts', rel_tab_context: 'Context & Actions',
      rel_tab_opps: 'Opportunities & Simulator',
      rel_hero_kicker: 'ESP Reliability Analysis · Ayatsil Field (incl. Tekel at Ayatsil-C)',
      rel_hero_text: '197 ESP runs (163 failure exits + 34 running) with cut-off 2026-06-03. Indicators computed on equipment-year exposure and censored Weibull MLE.',
      rel_download: 'Source workbook',
      rel_kpi_exits: 'Failure exits', rel_kpi_exits_sub: '197 runs · 34 censored',
      rel_kpi_lambda: 'Failure rate λ', rel_kpi_lambda_sub: 'failures/equip-yr · 225.8 eq-yr',
      rel_kpi_mtbf: 'MTBF', rel_kpi_mtbf_sub: '2023-25: 588 d (λ 0.62)',
      rel_kpi_mttr: 'MTTR', rel_kpi_mttr_sub: 'P50 42 d · P90 110 d · n=93',
      rel_kpi_avail: 'Inherent availability', rel_kpi_avail_sub: 'A = MTBF/(MTBF+MTTR)',
      rel_kpi_prem: 'Premature failures', rel_kpi_prem_sub: '<1 yr · infant (<90 d) 12%',
      rel_kpi_ba: 'Bad actors (≥5 exits)', rel_kpi_ba_sub: '13 wells = 84 exits',
      rel_kpi_beta: 'Global Weibull', rel_kpi_beta_sub: 'η 520 d · MTTF 477 d',
      rel_kpi_lost: 'Lost well-days', rel_kpi_lost_sub: 'Σ valid TTR · 25% >60 d',
      rel_kpi_deferred: 'Deferred production', rel_kpi_deferred_sub: 'Mbd·d 2024-26 · 26 events with TTR',
      rel_ins_title: 'Key findings',
      rel_ins_1: '<b>Electrical failure = 72%</b> of exits; capsule-penetrator splice + MLE cable ≈ <b>47%</b> of the total.',
      rel_ins_2: '<b>45%</b> of failures occur within 1 year and <b>12%</b> within 90 days: installation/start-up quality.',
      rel_ins_3: '<b>13 bad-actor wells</b> account for <b>52%</b> of exits (A-127, A-157, A-DL1…).',
      rel_ins_4: 'MTTR <b>53 d</b> with a long tail (P90 110 d): events >90 d = <b>33%</b> of lost days; Ayatsil-C MTTR 98 d.',
      rel_ins_5: 'Weibull β = <b>1.34</b> (electrical 1.52): early wear-out/degradation; the ≥2023 cohort improves (η 703 d).',
      rel_ins_6: 'Simulator: −30% electrical and −15 d MTTR ⇒ <b>≈478 well-days</b> and <b>≈1,280 Mbbl/yr</b> recovered.',
      rel_c_pareto: 'Failure Mode Pareto', rel_c_pareto_sub: '163 exits · cumulative %',
      rel_c_yearly: 'Exits by Year and Mode vs. Failure Rate λ', rel_c_yearly_sub: 'λ = failures / equipment-year exposure',
      rel_c_elec: 'Electrical Failure by Component', rel_c_elec_sub: '% of electrical (PEMEX F1 sl. 4) · est. exits on base 118',
      rel_c_lambda: 'λ and MTBF by Failure Year', rel_c_lambda_sub: 'Exposure includes censored runs',
      rel_c_prem: '% Premature and Infant Failures by Year', rel_c_prem_sub: 'TTF <365 d and <90 d',
      rel_c_plat: 'Exits by Platform and Mode', rel_c_plat_sub: 'λ · MTBF · % premature',
      rel_c_vendor: 'Vendor Performance', rel_c_vendor_sub: 'MTBF and median TTF [d] · % premature',
      rel_c_ttf: 'TTF Range × Mode', rel_c_ttf_sub: '% <1 yr: electrical 41% · mechanical 61%',
      rel_c_ba: 'Bad-Actor Wells (≥5 exits)', rel_c_ba_sub: '13 wells = 84 exits (52%)',
      rel_c_ttr_mode: 'TTR by Failure Mode', rel_c_ttr_mode_sub: 'MTTR · P50 · P90 [d]',
      rel_c_ttr_vendor: 'TTR by Vendor', rel_c_ttr_vendor_sub: 'MTTR · P50 · P90 [d]',
      rel_c_ttr_plat: 'TTR by Platform', rel_c_ttr_plat_sub: 'MTTR [d] · % events >60 d',
      rel_c_ttr_year: 'MTTR by Failure Year', rel_c_ttr_year_sub: 'n valid intervals · no 2026 data',
      rel_c_ttr_hist: 'TTR Distribution and Lost Days', rel_c_ttr_hist_sub: '93 intervals · 4,915 days',
      rel_c_ttr_wells: 'Lost-Days Pareto by Well (Top 15)', rel_c_ttr_wells_sub: 'cumulative % of 4,915 d',
      rel_c_def_mode: 'Deferred Production by Mode', rel_c_def_mode_sub: 'Mbd·d (= Mbbl) · linked 2024-26 events',
      rel_c_def_top: 'Events with Highest Deferred Production', rel_c_def_top_sub: 'Mbd × TTR · *estimated TTR',
      rel_c_weib: 'Weibull Shape β by Subset', rel_c_weib_sub: 'β<1 infant · β≈1 random · β>1 wear-out',
      rel_c_weib_tbl: 'Weibull Parameters (censored MLE)', rel_c_weib_tbl_sub: 'Competing risks by mode',
      rel_c_cohort: 'Start-Year Cohorts vs. PEMEX Average Run Life', rel_c_cohort_sub: 'Avg TTF of failed · PEMEX RL F2 sl. 48',
      rel_c_actions: 'Optimization Actions to Extend ESP Life', rel_c_actions_sub: 'F2 sl. 38 (RMNE) · 152 alarms in 2024',
      rel_c_sqz: 'Squeeze Treatments 2023-2026', rel_c_sqz_sub: '22 treatments · 9 with later exit (median 459 d)',
      rel_c_sqz_tbl: 'Squeeze Treatment Detail', rel_c_sqz_tbl_sub: 'Days to next exit (≥ if no exit at cut-off)',
      rel_c_rmne: 'RMNE Exit Index vs. Ayatsil λ', rel_c_rmne_sub: 'REGIONAL level (includes KMZ, Ek-Balam)',
      rel_c_tvp: 'Average Run Life by Field', rel_c_tvp_sub: 'F2 sl. 3 · days',
      rel_c_ops: 'Ayatsil Operating Conditions', rel_c_ops_sub: 'F2 sl. 22 · harsher than KMZ',
      rel_c_opps: 'Prioritized Improvement Opportunities', rel_c_opps_sub: '12 quantified findings · 8_Oportunidades',
      rel_c_sim: 'Benefit Simulator', rel_c_sim_sub: 'Base: 2023-2025 annual average · editable',
      rel_c_lim: 'Data Limitations', rel_c_lim_sub: '9_Conciliacion',
      rel_mode_electrical: 'Electrical', rel_mode_mechanical: 'Mechanical', rel_mode_low_eff: 'Low efficiency',
      rel_mode_high_wc: 'High water cut', rel_mode_tbd: 'To be defined', rel_mode_other: 'Other',
      rel_comp_splice: 'Capsule penetrator splice', rel_comp_mle: 'MLE cable', rel_comp_motor: 'Motor',
      rel_comp_overcurrent: 'Overcurrent', rel_comp_penetrator_bc: 'BC penetrator', rel_comp_undisclosed: 'Not broken down',
      rel_l_exits: 'Exits', rel_l_cum: 'cumulative %', rel_l_pemex: 'PEMEX F1', rel_l_lambda: 'λ [f/eq-yr]',
      rel_l_mtbf: 'MTBF [d]', rel_l_prem: '% premature (<1 yr)', rel_l_inf: '% infant (<90 d)',
      rel_l_mttr: 'MTTR [d]', rel_l_p50: 'P50 [d]', rel_l_p90: 'P90 [d]', rel_l_n: 'n', rel_l_lost: 'Lost days',
      rel_l_over60: '% >60 d', rel_l_days: 'Days', rel_l_events: 'Events', rel_l_median_ttf: 'Median TTF [d]',
      rel_l_beta: 'β (shape)', rel_l_eta: 'η [d]', rel_l_mttf: 'MTTF [d]', rel_l_runs: 'Runs', rel_l_fails: 'Failures',
      rel_l_ttf_avg: 'Avg TTF failed [d]', rel_l_tv_pemex: 'PEMEX avg RL [d]', rel_l_pct_u1: '% failed <1 yr',
      rel_l_index: 'RMNE index [%]', rel_l_lambda_ay: 'Ayatsil λ', rel_l_avail: 'A [%]', rel_l_total: 'Total',
      rel_l_platform: 'Platform', rel_l_vendor: 'Vendor', rel_l_mode: 'Mode', rel_l_well: 'Well', rel_l_month: 'Month',
      rel_l_mbd: 'Mbd', rel_l_mbdd: 'Mbd·d', rel_l_pct: '%', rel_l_date: 'Date', rel_l_type: 'Type', rel_l_company: 'Co.',
      rel_l_days_next: 'Days to next exit', rel_l_status: 'Status', rel_l_subset: 'Subset', rel_l_interp: 'Interpretation',
      rel_l_year: 'Year', rel_l_finding: 'Finding', rel_l_evidence: 'Evidence', rel_l_value: 'Value', rel_l_action: 'Lever / recommended action',
      rel_l_target: 'Target KPI', rel_l_priority: 'Priority', rel_l_corridas: 'Runs', rel_l_elec: 'Elec.', rel_l_mech: 'Mech.',
      rel_l_ttr: 'TTR [d]',
      rel_act_choke: 'Choke adjustment', rel_act_frequency: 'Frequency adjustment', rel_act_cleaning: 'Cleaning batch', rel_act_voltage: 'Voltage optimization',
      rel_sqz_ES: 'Stimulation + Squeeze', rel_sqz_S: 'Squeeze',
      rel_sqz_exit: 'Later exit', rel_sqz_noexit: 'No exit at cut-off',
      rel_w_all: 'All causes', rel_w_infant: 'Infant mortality', rel_w_random: 'Random', rel_w_wear: 'Wear-out',
      rel_w_g_mode: 'Mode', rel_w_g_vendor: 'Vendor', rel_w_g_platform: 'Platform', rel_w_g_cohort: 'Start cohort', rel_w_g_all: 'Global',
      rel_prio_high: 'High', rel_prio_medium: 'Medium',
      rel_sim_elec_red: 'Electrical exit reduction', rel_sim_mttr_red: 'MTTR reduction', rel_sim_mbd: 'Lost Mbd per exit',
      rel_sim_exits: 'Current exits/yr', rel_sim_elec: 'Current electrical/yr', rel_sim_mttr: 'Current MTTR',
      rel_sim_avoided: 'Exits avoided/yr', rel_sim_days_a: 'Well-days from avoided exits', rel_sim_days_b: 'Well-days from lower MTTR',
      rel_sim_days_tot: 'Total well-days recovered/yr', rel_sim_mb: 'Recovered production [Mbbl/yr]', rel_sim_esp: 'ESP units not consumed/yr',
      rel_sim_avail: 'Estimated inherent availability', rel_sim_reset: 'Reset',
      rel_sim_note: 'Order of magnitude: assumes the well produces the lost Mbd during the whole avoided TTR. Value with current price/intervention cost.',
      rel_ops_depth: 'ESP depth', rel_ops_freq: 'Frequency', rel_ops_power: 'Power', rel_ops_temp: 'Motor temp.', rel_ops_h2s: 'H₂S', rel_ops_api: 'Gravity', rel_ops_visc: 'Surface viscosity',
      rel_note_regional: 'RMNE regional data: context only, not an Ayatsil-only indicator.',
      rel_note_est: '*Estimated TTR = (cut-off − days running) − exit date; used only for deferred production, not in TTR KPIs.',
      rel_note_def: 'Mbd read from F2 sl. 6 labels (2024-2026). 40 exits listed, 39 linked; 26 with valid or estimated* TTR. Average 2.68 Mbd per exit.',
      rel_note_vendor_unid: 'Unidentified vendor: 2 exits.',
      rel_sources: 'Source: workbook Analisis_Causas_Fallas_y_Reparacion_BEC_Ayatsil.xlsx (folders "01. Mesas de trabajo Sierra Madre", "Info Sierra Madre", "Información Sierra M"). Cut-off 2026-06-03.',
      rel_glossary: 'λ = failures / exposure (equipment-year) · MTBF = 365.25/λ · MTTR = mean valid TTR (≤365 d, start ≥2017) · A = MTBF/(MTBF+MTTR) · Weibull: β shape, η characteristic life (63.2% failed).'
    }
  };

  if (typeof I18N !== 'undefined' && I18N.translations) {
    Object.assign(I18N.translations.es, TX.es);
    Object.assign(I18N.translations.en, TX.en);
  }

  const lang = () => (typeof I18N !== 'undefined' ? I18N.currentLang : 'es');
  const t = (k) => {
    if (typeof I18N !== 'undefined') return I18N.t(k, TX.es[k] || k);
    return TX.es[k] || k;
  };
  const fmt = (v, d = 0) => (v === null || v === undefined || v === '') ? '—'
    : Number(v).toLocaleString(lang() === 'en' ? 'en-US' : 'es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* Palette (consistent with Technical Precision design tokens) */
  const C = {
    electrical: '#00687b', mechanical: '#00b8d9', low_eff: '#36b37e', high_wc: '#f59e0b', tbd: '#9aa5b1', other: '#9aa5b1',
    navy: '#001529', navy2: '#0f2a43', red: '#bf2600', amber: '#f59e0b', grid: 'rgba(0,21,41,0.07)',
    A: '#00687b', B: '#00b8d9', C: '#f59e0b', D: '#36b37e',
    SLB: '#0f2a43', BKH: '#00b8d9', ALK: '#36b37e'
  };
  const alpha = (hex, a) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  };

  let charts = {};
  let activeTab = 'summary';
  const TABS = [
    ['summary', 'ri-dashboard-3-line'], ['failures', 'ri-error-warning-line'], ['repair', 'ri-tools-line'],
    ['deferred', 'ri-drop-line'], ['weibull', 'ri-function-line'], ['context', 'ri-flask-line'], ['opps', 'ri-lightbulb-flash-line']
  ];

  /* ---------------------------------------------------------------------
     Small HTML helpers
     --------------------------------------------------------------------- */
  const panel = (icon, titleKey, subKey, body, extraCls = '') => `
    <div class="panel-card rel-panel ${extraCls}">
      <div class="panel-title">
        <span><i class="${icon}"></i> ${t(titleKey)}</span>
        <span class="rel-panel-sub">${subKey ? t(subKey) : ''}</span>
      </div>
      ${body}
    </div>`;
  const chartBox = (id, h) => `<div class="chart-container" style="${h ? `height:${h}px;` : ''}"><canvas id="${id}"></canvas></div>`;
  const kpi = (labelKey, value, unit, subKey, accent, icon) => `
    <div class="kpi-card rel-kpi ${accent || ''}">
      <div class="kpi-label"><i class="${icon}"></i> ${t(labelKey)}</div>
      <div class="kpi-value">${value}<span class="rel-kpi-unit">${unit || ''}</span></div>
      <div class="kpi-subtext">${t(subKey)}</div>
    </div>`;
  const table = (headers, rows, cls = '') => `
    <div class="table-responsive rel-table-wrap"><table class="tech-table rel-table ${cls}">
      <thead><tr>${headers.map(h => `<th class="${h[1] ? 'num' : ''}">${h[0]}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${headers[i] && headers[i][1] ? 'num' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  const modeName = (k) => t('rel_mode_' + k);
  const modeDot = (k) => `<span class="rel-dot" style="background:${C[k] || C.other}"></span>${modeName(k)}`;
  const heat = (v, lo, hi, invert) => {
    if (v === null || v === undefined) return '';
    let x = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    if (invert) x = 1 - x;
    return `background: rgba(191,38,0,${(0.06 + x * 0.28).toFixed(2)});`;
  };

  /* ---------------------------------------------------------------------
     Chart helpers
     --------------------------------------------------------------------- */
  const baseOpts = (extra = {}) => Object.assign({
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, font: { family: 'Inter', size: 11 } } },
      tooltip: { backgroundColor: 'rgba(0,21,41,0.92)', titleFont: { family: 'Hanken Grotesk', weight: '700' }, bodyFont: { family: 'JetBrains Mono', size: 11 }, padding: 10 }
    },
    scales: {
      x: { grid: { color: C.grid }, ticks: { font: { family: 'Inter', size: 11 } } },
      y: { grid: { color: C.grid }, ticks: { font: { family: 'JetBrains Mono', size: 10 } }, beginAtZero: true }
    }
  }, extra);
  const axisTitle = (txt) => ({ display: true, text: txt, font: { family: 'JetBrains Mono', size: 10 }, color: '#43474d' });
  const mk = (id, cfg) => {
    const el = document.getElementById(id);
    if (!el || typeof Chart === 'undefined') return;
    if (charts[id]) { try { charts[id].destroy(); } catch (e) { /* ignore */ } }
    const existing = Chart.getChart ? Chart.getChart(el) : null;
    if (existing) existing.destroy();
    charts[id] = new Chart(el.getContext('2d'), cfg);
  };
  const destroyAll = () => {
    Object.values(charts).forEach(c => { try { c.destroy(); } catch (e) { /* ignore */ } });
    charts = {};
  };

  /* ---------------------------------------------------------------------
     Tab bodies
     --------------------------------------------------------------------- */
  function htmlSummary() {
    const k = D.kpis;
    return `
      <div class="rel-kpi-grid">
        ${kpi('rel_kpi_exits', fmt(k.exits), '', 'rel_kpi_exits_sub', '', 'ri-alarm-warning-line')}
        ${kpi('rel_kpi_lambda', fmt(k.lambda, 2), '', 'rel_kpi_lambda_sub', 'cyan-accent', 'ri-pulse-line')}
        ${kpi('rel_kpi_mtbf', fmt(k.mtbf), ' d', 'rel_kpi_mtbf_sub', 'emerald-accent', 'ri-timer-line')}
        ${kpi('rel_kpi_mttr', fmt(k.mttr, 1), ' d', 'rel_kpi_mttr_sub', 'amber-accent', 'ri-tools-line')}
        ${kpi('rel_kpi_avail', fmt(k.availability, 1), '%', 'rel_kpi_avail_sub', 'emerald-accent', 'ri-shield-check-line')}
        ${kpi('rel_kpi_prem', fmt(k.premature), '%', 'rel_kpi_prem_sub', 'rel-danger', 'ri-error-warning-line')}
        ${kpi('rel_kpi_ba', fmt(k.badActorPct), '%', 'rel_kpi_ba_sub', 'rel-danger', 'ri-focus-3-line')}
        ${kpi('rel_kpi_beta', 'β ' + fmt(k.weibullBeta, 2), '', 'rel_kpi_beta_sub', 'cyan-accent', 'ri-function-line')}
        ${kpi('rel_kpi_lost', fmt(k.lostDays), ' d', 'rel_kpi_lost_sub', 'amber-accent', 'ri-calendar-close-line')}
        ${kpi('rel_kpi_deferred', fmt(D.deferred.mbdDaysTotal), ' Mb', 'rel_kpi_deferred_sub', '', 'ri-drop-line')}
      </div>
      <div class="rel-insights">
        <div class="rel-insights-title"><i class="ri-sparkling-2-line"></i> ${t('rel_ins_title')}</div>
        <div class="rel-insights-grid">
          ${[1, 2, 3, 4, 5, 6].map(i => `<div class="rel-insight"><span class="rel-insight-n">${i}</span><div>${t('rel_ins_' + i)}</div></div>`).join('')}
        </div>
      </div>
      <div class="grid-2col">
        ${panel('ri-bar-chart-2-line', 'rel_c_pareto', 'rel_c_pareto_sub', chartBox('relChartPareto'))}
        ${panel('ri-stack-line', 'rel_c_yearly', 'rel_c_yearly_sub', chartBox('relChartYearly'))}
      </div>
      <div class="rel-glossary"><i class="ri-book-2-line"></i> ${t('rel_glossary')}</div>`;
  }

  function chartsSummary() {
    const modes = D.modes;
    const tot = modes.reduce((s, m) => s + m.n, 0);
    let cum = 0;
    const cumPct = modes.map(m => { cum += m.n; return +(cum / tot * 100).toFixed(1); });
    mk('relChartPareto', {
      type: 'bar',
      data: {
        labels: modes.map(m => modeName(m.key)),
        datasets: [
          { type: 'line', label: t('rel_l_cum'), data: cumPct, yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, tension: 0.25, pointRadius: 4, borderWidth: 2 },
          { label: t('rel_l_exits'), data: modes.map(m => m.n), backgroundColor: modes.map(m => C[m.key]), borderRadius: 4 },
          { label: t('rel_l_pemex'), data: modes.map(m => m.pemex), backgroundColor: 'rgba(0,21,41,0.12)', borderColor: 'rgba(0,21,41,0.35)', borderWidth: 1, borderRadius: 4 }
        ]
      },
      options: baseOpts({
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: axisTitle(t('rel_l_exits')), grid: { color: C.grid } },
          y1: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } }
        }
      })
    });
    yearlyStack('relChartYearly', true);
  }

  function yearlyStack(id, withLambda) {
    const Y = D.byYear;
    const ds = ['electrical', 'mechanical', 'low_eff', 'high_wc', 'tbd'].map(k => ({
      label: modeName(k), data: Y[k], backgroundColor: C[k], stack: 's', borderRadius: 2
    }));
    if (withLambda) ds.unshift({ type: 'line', label: t('rel_l_lambda'), data: Y.lambda, yAxisID: 'y1', borderColor: C.navy, backgroundColor: C.navy, borderWidth: 2, pointRadius: 3, tension: 0.3 });
    mk(id, {
      type: 'bar', data: { labels: D.years, datasets: ds },
      options: baseOpts({
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, title: axisTitle(t('rel_l_exits')), grid: { color: C.grid } },
          y1: { display: !!withLambda, position: 'right', beginAtZero: true, grid: { display: false }, title: axisTitle('λ') }
        }
      })
    });
  }

  function htmlFailures() {
    const P = D.platforms, V = D.vendors;
    const platTbl = table(
      [[t('rel_l_platform')], [modeName('electrical'), 1], [modeName('mechanical'), 1], [modeName('low_eff'), 1], [modeName('high_wc'), 1], [modeName('tbd'), 1], [t('rel_l_total'), 1], [t('rel_l_lambda'), 1], [t('rel_l_mtbf'), 1], [t('rel_l_prem'), 1]],
      P.map(p => [`<b>Ayatsil-${p.key}</b>`, p.elec, p.mech, p.lowEff, p.highWc, p.tbd, `<b>${p.total}</b>`, fmt(p.lambda, 2), fmt(p.mtbf), `<span style="${heat(p.premature, 35, 70)}" class="rel-cell">${p.premature}%</span>`])
    );
    const vendTbl = table(
      [[t('rel_l_vendor')], [t('rel_l_exits'), 1], [t('rel_l_corridas'), 1], [t('rel_l_lambda'), 1], [t('rel_l_mtbf'), 1], [t('rel_l_median_ttf'), 1], [t('rel_l_prem'), 1], [t('rel_l_inf'), 1]],
      V.map(v => [`<span class="rel-dot" style="background:${C[v.key]}"></span><b>${v.name}</b>`, v.exits, v.runs, fmt(v.lambda, 2), fmt(v.mtbf), fmt(v.medianTtf), `${v.premature}%`, `${v.infant}%`])
    ) + `<div class="rel-note">${t('rel_note_vendor_unid')}</div>`;
    const baTbl = table(
      [[t('rel_l_well')], [t('rel_l_total'), 1], [t('rel_l_elec'), 1], [t('rel_l_mech'), 1], [t('rel_mode_other'), 1]],
      D.badActors.map(b => [`<b>${b.well}</b>`, `<b>${b.total}</b>`, b.elec, b.mech, b.other])
    );
    return `
      <div class="grid-2col">
        ${panel('ri-flashlight-line', 'rel_c_elec', 'rel_c_elec_sub', chartBox('relChartElec'))}
        ${panel('ri-pulse-line', 'rel_c_lambda', 'rel_c_lambda_sub', chartBox('relChartLambda'))}
      </div>
      <div class="grid-2col">
        ${panel('ri-stack-line', 'rel_c_yearly', 'rel_c_yearly_sub', chartBox('relChartYearly2'))}
        ${panel('ri-hourglass-line', 'rel_c_prem', 'rel_c_prem_sub', chartBox('relChartPrem'))}
      </div>
      <div class="grid-2col">
        ${panel('ri-building-4-line', 'rel_c_plat', 'rel_c_plat_sub', chartBox('relChartPlat', 260) + platTbl)}
        ${panel('ri-award-line', 'rel_c_vendor', 'rel_c_vendor_sub', chartBox('relChartVendor', 260) + vendTbl)}
      </div>
      <div class="grid-2col">
        ${panel('ri-time-line', 'rel_c_ttf', 'rel_c_ttf_sub', chartBox('relChartTtf'))}
        ${panel('ri-focus-3-line', 'rel_c_ba', 'rel_c_ba_sub', `<div class="rel-split">${chartBox('relChartBA', 380)}<div>${baTbl}</div></div>`)}
      </div>`;
  }

  function chartsFailures() {
    const E = D.elecComponents;
    const ec = ['#bf2600', '#e8590c', '#f59e0b', '#00687b', '#00b8d9', '#c3c6ce'];
    mk('relChartElec', {
      type: 'bar',
      data: { labels: E.map(e => t('rel_comp_' + e.key)), datasets: [{ label: '% ' + modeName('electrical'), data: E.map(e => e.pct), backgroundColor: ec, borderRadius: 4 }] },
      options: baseOpts({
        indexAxis: 'y',
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => ` ${E[c.dataIndex].pct}% · ≈${E[c.dataIndex].n} ${t('rel_l_exits').toLowerCase()}` } }
        },
        scales: { x: { beginAtZero: true, max: 50, ticks: { callback: v => v + '%' }, grid: { color: C.grid } }, y: { grid: { display: false } } }
      })
    });
    const Y = D.byYear;
    mk('relChartLambda', {
      type: 'line',
      data: {
        labels: D.years, datasets: [
          { label: t('rel_l_lambda'), data: Y.lambda, borderColor: C.red, backgroundColor: alpha(C.red, 0.1), fill: true, tension: 0.3, yAxisID: 'y', pointRadius: 3 },
          { label: t('rel_l_mtbf'), data: Y.mtbf, borderColor: C.electrical, backgroundColor: C.electrical, tension: 0.3, yAxisID: 'y1', borderDash: [5, 4], pointRadius: 3 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle('λ'), grid: { color: C.grid } }, y1: { position: 'right', beginAtZero: true, grid: { display: false }, title: axisTitle('MTBF [d]') } } })
    });
    yearlyStack('relChartYearly2', false);
    mk('relChartPrem', {
      type: 'line',
      data: {
        labels: D.years, datasets: [
          { label: t('rel_l_prem'), data: Y.pctPremature, borderColor: C.amber, backgroundColor: alpha(C.amber, 0.15), fill: true, tension: 0.3, pointRadius: 3 },
          { label: t('rel_l_inf'), data: Y.pctInfant, borderColor: C.red, backgroundColor: alpha(C.red, 0.12), fill: true, tension: 0.3, pointRadius: 3 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' }, grid: { color: C.grid } } } })
    });
    const P = D.platforms;
    mk('relChartPlat', {
      type: 'bar',
      data: {
        labels: P.map(p => 'Ayatsil-' + p.key), datasets: [
          { type: 'line', label: t('rel_l_lambda'), data: P.map(p => p.lambda), yAxisID: 'y1', borderColor: C.navy, backgroundColor: C.navy, pointRadius: 4, borderWidth: 2 },
          { label: modeName('electrical'), data: P.map(p => p.elec), backgroundColor: C.electrical, stack: 's' },
          { label: modeName('mechanical'), data: P.map(p => p.mech), backgroundColor: C.mechanical, stack: 's' },
          { label: modeName('low_eff'), data: P.map(p => p.lowEff), backgroundColor: C.low_eff, stack: 's' },
          { label: modeName('high_wc'), data: P.map(p => p.highWc), backgroundColor: C.high_wc, stack: 's' },
          { label: modeName('tbd'), data: P.map(p => p.tbd), backgroundColor: C.tbd, stack: 's' }
        ]
      },
      options: baseOpts({ scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: C.grid } }, y1: { position: 'right', min: 0, max: 1, grid: { display: false }, title: axisTitle('λ') } } })
    });
    const V = D.vendors;
    mk('relChartVendor', {
      type: 'bar',
      data: {
        labels: V.map(v => v.key), datasets: [
          { label: t('rel_l_mtbf'), data: V.map(v => v.mtbf), backgroundColor: V.map(v => C[v.key]), borderRadius: 4 },
          { label: t('rel_l_median_ttf'), data: V.map(v => v.medianTtf), backgroundColor: V.map(v => alpha(C[v.key], 0.4)), borderRadius: 4 },
          { type: 'line', label: t('rel_l_prem'), data: V.map(v => v.premature), yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, pointRadius: 5, borderWidth: 2 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_days')), grid: { color: C.grid } }, y1: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } } } })
    });
    const R = D.ttfRanges;
    mk('relChartTtf', {
      type: 'bar',
      data: {
        labels: R.map(r => lang() === 'en' ? r.label.replace(' a', ' yr') : r.label), datasets: [
          { label: modeName('electrical'), data: R.map(r => r.elec), backgroundColor: C.electrical, stack: 's' },
          { label: modeName('mechanical'), data: R.map(r => r.mech), backgroundColor: C.mechanical, stack: 's' },
          { label: t('rel_mode_other'), data: R.map(r => r.total - r.elec - r.mech), backgroundColor: C.tbd, stack: 's' }
        ]
      },
      options: baseOpts({ scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, title: axisTitle(t('rel_l_exits')), grid: { color: C.grid } } } })
    });
    const B = D.badActors;
    mk('relChartBA', {
      type: 'bar',
      data: {
        labels: B.map(b => b.well), datasets: [
          { label: modeName('electrical'), data: B.map(b => b.elec), backgroundColor: C.electrical, stack: 's' },
          { label: modeName('mechanical'), data: B.map(b => b.mech), backgroundColor: C.mechanical, stack: 's' },
          { label: t('rel_mode_other'), data: B.map(b => b.other), backgroundColor: C.tbd, stack: 's' }
        ]
      },
      options: baseOpts({ indexAxis: 'y', scales: { x: { stacked: true, beginAtZero: true, grid: { color: C.grid } }, y: { stacked: true, grid: { display: false } } } })
    });
  }

  function htmlRepair() {
    const G = D.ttr.global;
    const modeTbl = table(
      [[t('rel_l_mode')], [t('rel_l_n'), 1], [t('rel_l_mttr'), 1], [t('rel_l_p50'), 1], [t('rel_l_p90'), 1], [t('rel_l_lost'), 1], ['%', 1], [t('rel_l_mtbf'), 1], [t('rel_l_avail'), 1]],
      D.ttr.byMode.map(m => [modeDot(m.key), m.n, `<span class="rel-cell" style="${heat(m.mttr, 40, 75)}">${fmt(m.mttr, 1)}</span>`, fmt(m.p50, 1), fmt(m.p90, 1), fmt(m.lost), `${m.pctLost}%`, fmt(m.mtbf), m.avail ? fmt(m.avail, 1) + '%' : '—'])
        .concat([[`<b>${t('rel_l_total')}</b>`, `<b>${G.n}</b>`, `<b>${fmt(G.mttr, 1)}</b>`, `<b>${fmt(G.p50, 1)}</b>`, `<b>${fmt(G.p90, 1)}</b>`, `<b>${fmt(G.lostDays)}</b>`, '<b>100%</b>', `<b>${fmt(D.kpis.mtbf)}</b>`, `<b>${fmt(G.availability, 1)}%</b>`]])
    );
    const platTbl = table(
      [[t('rel_l_platform')], [t('rel_l_n'), 1], [t('rel_l_mttr'), 1], [t('rel_l_p50'), 1], [t('rel_l_p90'), 1], [t('rel_l_over60'), 1]],
      D.ttr.byPlatform.map(p => [`<b>Ayatsil-${p.key}</b>`, p.n, `<span class="rel-cell" style="${heat(p.mttr, 35, 100)}">${fmt(p.mttr, 1)}</span>`, fmt(p.p50), fmt(p.p90, 1), `<span class="rel-cell" style="${heat(p.over60, 0, 90)}">${p.over60}%</span>`])
    );
    const vendTbl = table(
      [[t('rel_l_vendor')], [t('rel_l_n'), 1], [t('rel_l_mttr'), 1], [t('rel_l_p50'), 1], [t('rel_l_p90'), 1]],
      D.ttr.byVendor.map(v => [`<span class="rel-dot" style="background:${C[v.key]}"></span><b>${v.key}</b>`, v.n, fmt(v.mttr, 1), fmt(v.p50, 1), fmt(v.p90, 1)])
    );
    return `
      <div class="rel-kpi-grid rel-kpi-grid-sm">
        ${kpi('rel_kpi_mttr', fmt(G.mttr, 1), ' d', 'rel_kpi_mttr_sub', 'amber-accent', 'ri-tools-line')}
        <div class="kpi-card rel-kpi cyan-accent"><div class="kpi-label"><i class="ri-arrow-left-right-line"></i> Min / Max</div><div class="kpi-value">${fmt(G.min, 1)} / ${fmt(G.max)}<span class="rel-kpi-unit"> d</span></div><div class="kpi-subtext">n = ${G.n} (${G.nNoYearFilter} ${lang() === 'en' ? 'without year filter' : 'sin filtro de año'})</div></div>
        ${kpi('rel_kpi_lost', fmt(G.lostDays), ' d', 'rel_kpi_lost_sub', 'rel-danger', 'ri-calendar-close-line')}
        ${kpi('rel_kpi_avail', fmt(G.availability, 1), '%', 'rel_kpi_avail_sub', 'emerald-accent', 'ri-shield-check-line')}
      </div>
      <div class="grid-2col">
        ${panel('ri-bar-chart-grouped-line', 'rel_c_ttr_mode', 'rel_c_ttr_mode_sub', chartBox('relChartTtrMode', 260) + modeTbl)}
        ${panel('ri-building-4-line', 'rel_c_ttr_plat', 'rel_c_ttr_plat_sub', chartBox('relChartTtrPlat', 260) + platTbl)}
      </div>
      <div class="grid-2col">
        ${panel('ri-award-line', 'rel_c_ttr_vendor', 'rel_c_ttr_vendor_sub', chartBox('relChartTtrVendor', 260) + vendTbl)}
        ${panel('ri-calendar-line', 'rel_c_ttr_year', 'rel_c_ttr_year_sub', chartBox('relChartTtrYear', 360))}
      </div>
      <div class="grid-2col">
        ${panel('ri-bar-chart-line', 'rel_c_ttr_hist', 'rel_c_ttr_hist_sub', chartBox('relChartTtrHist'))}
        ${panel('ri-sort-desc', 'rel_c_ttr_wells', 'rel_c_ttr_wells_sub', chartBox('relChartTtrWells'))}
      </div>`;
  }

  function chartsRepair() {
    const tripleBar = (id, labels, rows, colors) => mk(id, {
      type: 'bar',
      data: {
        labels, datasets: [
          { label: 'MTTR', data: rows.map(r => r.mttr), backgroundColor: colors.map(c => c), borderRadius: 4 },
          { label: 'P50', data: rows.map(r => r.p50), backgroundColor: colors.map(c => alpha(c, 0.45)), borderRadius: 4 },
          { label: 'P90', data: rows.map(r => r.p90), backgroundColor: 'rgba(191,38,0,0.75)', borderRadius: 4 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_days')), grid: { color: C.grid } } } })
    });
    const M = D.ttr.byMode;
    tripleBar('relChartTtrMode', M.map(m => modeName(m.key)), M, M.map(m => C[m.key]));
    const V = D.ttr.byVendor;
    tripleBar('relChartTtrVendor', V.map(v => v.key), V, V.map(v => C[v.key]));
    const P = D.ttr.byPlatform;
    mk('relChartTtrPlat', {
      type: 'bar',
      data: {
        labels: P.map(p => 'Ayatsil-' + p.key), datasets: [
          { type: 'line', label: t('rel_l_over60'), data: P.map(p => p.over60), yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, pointRadius: 5, borderWidth: 2 },
          { label: 'MTTR', data: P.map(p => p.mttr), backgroundColor: P.map(p => C[p.key]), borderRadius: 4 },
          { label: 'P90', data: P.map(p => p.p90), backgroundColor: P.map(p => alpha(C[p.key], 0.35)), borderRadius: 4 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_days')), grid: { color: C.grid } }, y1: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } } } })
    });
    const Y = D.ttr.byYear;
    mk('relChartTtrYear', {
      type: 'bar',
      data: {
        labels: Y.years, datasets: [
          { type: 'line', label: t('rel_l_mttr'), data: Y.mttr, yAxisID: 'y1', borderColor: C.red, backgroundColor: alpha(C.red, 0.1), fill: true, tension: 0.3, pointRadius: 4, borderWidth: 2 },
          { label: t('rel_l_n'), data: Y.n, backgroundColor: alpha(C.navy2, 0.75), borderRadius: 4 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle('n'), grid: { color: C.grid } }, y1: { position: 'right', beginAtZero: true, grid: { display: false }, title: axisTitle('MTTR [d]') } } })
    });
    const H = D.ttr.histogram;
    mk('relChartTtrHist', {
      type: 'bar',
      data: {
        labels: H.map(h => h.label + ' d'), datasets: [
          { type: 'line', label: t('rel_l_lost'), data: H.map(h => h.days), yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, pointRadius: 4, borderWidth: 2, tension: 0.25 },
          { label: t('rel_l_events'), data: H.map(h => h.n), backgroundColor: H.map(h => parseInt(h.label, 10) >= 90 ? C.red : (parseInt(h.label, 10) >= 60 ? C.amber : C.electrical)), borderRadius: 4 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_events')), grid: { color: C.grid } }, y1: { position: 'right', beginAtZero: true, grid: { display: false }, title: axisTitle(t('rel_l_lost')) } } })
    });
    const W = D.ttr.topWellsLost;
    const total = D.ttr.global.lostDays;
    let cum = 0;
    const cumPct = W.map(w => { cum += w[1]; return +(cum / total * 100).toFixed(1); });
    const baSet = new Set(D.badActors.map(b => b.well));
    mk('relChartTtrWells', {
      type: 'bar',
      data: {
        labels: W.map(w => w[0]), datasets: [
          { type: 'line', label: t('rel_l_cum'), data: cumPct, yAxisID: 'y1', borderColor: C.navy, backgroundColor: C.navy, pointRadius: 3, borderWidth: 2, tension: 0.2 },
          { label: t('rel_l_lost'), data: W.map(w => w[1]), backgroundColor: W.map(w => baSet.has(w[0]) ? C.red : C.electrical), borderRadius: 4 }
        ]
      },
      options: baseOpts({
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } }, tooltip: { callbacks: { afterLabel: (c) => (c.datasetIndex === 1 && baSet.has(W[c.dataIndex][0])) ? '  ▲ bad actor' : '' } } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_days')), grid: { color: C.grid } }, y1: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } } }
      })
    });
  }

  function htmlDeferred() {
    const F = D.deferred;
    const modeTbl = table(
      [[t('rel_l_mode')], [t('rel_l_events'), 1], [t('rel_l_mbd'), 1], [t('rel_l_mbdd'), 1], ['%', 1]],
      F.byMode.map(m => [modeDot(m.key), m.events, fmt(m.mbd, 1), fmt(m.mbdDays), fmt(m.pct, 1) + '%'])
    );
    const topTbl = table(
      [[t('rel_l_month')], [t('rel_l_well')], [t('rel_l_mode')], [t('rel_l_mbd'), 1], [t('rel_l_ttr'), 1], [t('rel_l_mbdd'), 1]],
      F.topEvents.map(e => [e.month, `<b>${e.well}</b>`, modeDot(e.mode), fmt(e.mbd, 1), fmt(e.ttr) + (e.est ? '*' : ''), `<b>${fmt(e.mbdDays, 1)}</b>`])
    );
    return `
      <div class="rel-kpi-grid rel-kpi-grid-sm">
        <div class="kpi-card rel-kpi"><div class="kpi-label"><i class="ri-list-check-2"></i> ${lang() === 'en' ? 'Exits listed 2024-26' : 'Salidas listadas 2024-26'}</div><div class="kpi-value">${F.listed}</div><div class="kpi-subtext">${F.matched} ${lang() === 'en' ? 'linked to event base' : 'vinculadas a la base'}</div></div>
        <div class="kpi-card rel-kpi cyan-accent"><div class="kpi-label"><i class="ri-drop-line"></i> ${lang() === 'en' ? 'Lost rate (sum)' : 'Gasto perdido (suma)'}</div><div class="kpi-value">${fmt(F.mbdTotal, 1)}<span class="rel-kpi-unit"> Mbd</span></div><div class="kpi-subtext">${fmt(F.mbdPerExit, 2)} Mbd / ${lang() === 'en' ? 'exit' : 'salida'}</div></div>
        <div class="kpi-card rel-kpi rel-danger"><div class="kpi-label"><i class="ri-oil-line"></i> ${lang() === 'en' ? 'Deferred production' : 'Producción diferida'}</div><div class="kpi-value">${fmt(F.mbdDaysTotal)}<span class="rel-kpi-unit"> Mb</span></div><div class="kpi-subtext">${F.withTtr} ${lang() === 'en' ? 'events with TTR' : 'eventos con TTR'} · Σ TTR ${fmt(F.ttrDaysTotal)} d</div></div>
        <div class="kpi-card rel-kpi amber-accent"><div class="kpi-label"><i class="ri-scales-3-line"></i> ${lang() === 'en' ? 'Average per event' : 'Promedio por evento'}</div><div class="kpi-value">${fmt(F.mbdDaysPerEvent)}<span class="rel-kpi-unit"> Mb</span></div><div class="kpi-subtext">Mbd·d / ${lang() === 'en' ? 'event' : 'evento'}</div></div>
      </div>
      <div class="grid-2col">
        ${panel('ri-pie-chart-2-line', 'rel_c_def_mode', 'rel_c_def_mode_sub', chartBox('relChartDefMode', 280) + modeTbl)}
        ${panel('ri-file-list-3-line', 'rel_c_def_top', 'rel_c_def_top_sub', chartBox('relChartDefTop', 280) + topTbl)}
      </div>
      <div class="rel-note-box"><i class="ri-information-line"></i> ${t('rel_note_def')}<br>${t('rel_note_est')}</div>`;
  }

  function chartsDeferred() {
    const F = D.deferred;
    mk('relChartDefMode', {
      type: 'doughnut',
      data: { labels: F.byMode.map(m => modeName(m.key)), datasets: [{ data: F.byMode.map(m => m.mbdDays), backgroundColor: F.byMode.map(m => C[m.key]), borderColor: '#fff', borderWidth: 2 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: {
          legend: { position: 'right', labels: { boxWidth: 12, font: { family: 'Inter', size: 11 } } },
          tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.raw)} Mbd·d (${fmt(F.byMode[c.dataIndex].pct, 1)}%)` } }
        }
      }
    });
    const E = F.topEvents;
    mk('relChartDefTop', {
      type: 'bar',
      data: { labels: E.map(e => `${e.well} (${e.month})`), datasets: [{ label: t('rel_l_mbdd'), data: E.map(e => e.mbdDays), backgroundColor: E.map(e => e.est ? alpha(C[e.mode], 0.5) : C[e.mode]), borderColor: E.map(e => C[e.mode]), borderWidth: 1, borderRadius: 4 }] },
      options: baseOpts({ indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: C.grid } }, y: { grid: { display: false } } } })
    });
  }

  const wInterp = (b) => b < 0.95 ? ['rel_w_infant', 'badge-warning'] : (b <= 1.05 ? ['rel_w_random', 'badge-info'] : ['rel_w_wear', 'badge-danger']);
  const wLabel = (w) => {
    if (w.group === 'all') return t('rel_w_all');
    if (w.group === 'mode') return modeName(w.label);
    return w.label;
  };

  function htmlWeibull() {
    const W = D.weibull;
    const tbl = table(
      [[t('rel_l_subset')], [t('rel_l_runs'), 1], [t('rel_l_fails'), 1], [t('rel_l_beta'), 1], [t('rel_l_eta'), 1], [t('rel_l_mttf'), 1], [t('rel_l_interp')]],
      W.map(w => { const ip = wInterp(w.beta); return [`<span class="rel-group">${t('rel_w_g_' + w.group)}</span> <b>${wLabel(w)}</b>`, w.runs, w.fails, `<b>${fmt(w.beta, 2)}</b>`, fmt(w.eta), fmt(w.mttf), `<span class="badge ${ip[1]}">${t(ip[0])}</span>`]; })
    );
    const Co = D.cohorts;
    const cTbl = table(
      [[t('rel_l_year')], [t('rel_l_runs'), 1], [t('rel_l_fails'), 1], [t('rel_l_ttf_avg'), 1], [t('rel_l_pct_u1'), 1], [t('rel_l_tv_pemex'), 1]],
      Co.years.map((y, i) => [`<b>${y}</b>`, Co.runs[i], Co.failed[i], fmt(Co.ttfAvg[i]), `${Co.pctUnder1[i]}%`, Co.tvPemex[i]])
    );
    return `
      <div class="grid-2col">
        ${panel('ri-function-line', 'rel_c_weib', 'rel_c_weib_sub', chartBox('relChartWeib', 380))}
        ${panel('ri-table-line', 'rel_c_weib_tbl', 'rel_c_weib_tbl_sub', tbl)}
      </div>
      <div class="grid-2col">
        ${panel('ri-line-chart-line', 'rel_c_cohort', 'rel_c_cohort_sub', chartBox('relChartCohort', 340))}
        ${panel('ri-group-line', 'rel_c_cohort', 'rel_c_cohort_sub', cTbl + `<div class="rel-note">${lang() === 'en' ? 'Recent cohorts (2023+): average TTF biased low (many runs still operating).' : 'Cohortes recientes (2023+): TTF promedio sesgado a la baja (muchas corridas aún en operación).'}</div>`)}
      </div>`;
  }

  function chartsWeibull() {
    const W = D.weibull;
    const gc = { all: C.navy, mode: C.electrical, vendor: C.mechanical, platform: C.low_eff, cohort: C.amber };
    mk('relChartWeib', {
      type: 'bar',
      data: {
        labels: W.map(w => wLabel(w)), datasets: [
          { type: 'line', label: 'β = 1', data: W.map(() => 1), borderColor: C.red, borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0, fill: false },
          { label: 'β', data: W.map(w => w.beta), backgroundColor: W.map(w => gc[w.group]), borderRadius: 4 }
        ]
      },
      options: baseOpts({
        indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => c.datasetIndex === 1 ? ` β ${fmt(W[c.dataIndex].beta, 3)} · η ${fmt(W[c.dataIndex].eta)} d · MTTF ${fmt(W[c.dataIndex].mttf)} d` : ' β = 1' } } },
        scales: { x: { beginAtZero: true, max: 2, grid: { color: C.grid } }, y: { grid: { display: false } } }
      })
    });
    const Co = D.cohorts;
    mk('relChartCohort', {
      type: 'bar',
      data: {
        labels: Co.years, datasets: [
          { type: 'line', label: t('rel_l_tv_pemex'), data: Co.tvPemex, borderColor: C.navy, backgroundColor: C.navy, pointRadius: 3, borderWidth: 2, tension: 0.3 },
          { type: 'line', label: t('rel_l_pct_u1'), data: Co.pctUnder1, yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, borderDash: [4, 4], pointRadius: 3, borderWidth: 1.5 },
          { label: t('rel_l_ttf_avg'), data: Co.ttfAvg, backgroundColor: Co.years.map(y => y >= 2023 ? alpha(C.electrical, 0.4) : C.electrical), borderRadius: 4 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: axisTitle(t('rel_l_days')), grid: { color: C.grid } }, y1: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } } } })
    });
  }

  function htmlContext() {
    const S = D.squeeze;
    const sTbl = table(
      [[t('rel_l_platform')], [t('rel_l_well')], [t('rel_l_date')], [t('rel_l_type')], [t('rel_l_company')], [t('rel_l_days_next'), 1], [t('rel_l_status')]],
      S.rows.map(r => [r[0], `<b>${r[1]}</b>`, r[2], t('rel_sqz_' + r[3]), r[4], (r[6] ? '' : '≥ ') + r[5], r[6] ? `<span class="badge badge-warning">${t('rel_sqz_exit')}</span>` : `<span class="badge badge-success">${t('rel_sqz_noexit')}</span>`])
    );
    const O = D.operating;
    const ops = [
      ['rel_ops_depth', fmt(O.depth) + ' m', 'ri-arrow-down-line'], ['rel_ops_freq', O.hz + ' Hz', 'ri-pulse-line'], ['rel_ops_power', O.kw + ' kW', 'ri-flashlight-line'],
      ['rel_ops_temp', O.motorTemp + ' °C', 'ri-temp-hot-line'], ['rel_ops_h2s', O.h2s + '%', 'ri-skull-2-line'], ['rel_ops_api', fmt(O.api, 1) + ' °API', 'ri-drop-line'], ['rel_ops_visc', fmt(O.visc) + ' cp', 'ri-contrast-drop-line']
    ];
    return `
      <div class="grid-2col">
        ${panel('ri-equalizer-line', 'rel_c_actions', 'rel_c_actions_sub', chartBox('relChartActions'))}
        ${panel('ri-flask-line', 'rel_c_sqz', 'rel_c_sqz_sub', chartBox('relChartSqz'))}
      </div>
      ${panel('ri-table-line', 'rel_c_sqz_tbl', 'rel_c_sqz_tbl_sub', `<div class="rel-scroll">${sTbl}</div>`, 'rel-mb')}
      <div class="grid-3col">
        ${panel('ri-global-line', 'rel_c_rmne', 'rel_c_rmne_sub', chartBox('relChartRmne', 280) + `<div class="rel-note"><i class="ri-alert-line"></i> ${t('rel_note_regional')}</div>`)}
        ${panel('ri-timer-flash-line', 'rel_c_tvp', 'rel_c_tvp_sub', chartBox('relChartTvp', 280))}
        ${panel('ri-temp-hot-line', 'rel_c_ops', 'rel_c_ops_sub', `<div class="rel-ops">${ops.map(o => `<div class="rel-op"><i class="${o[2]}"></i><span>${t(o[0])}</span><b>${o[1]}</b></div>`).join('')}</div>`)}
      </div>`;
  }

  function chartsContext() {
    const A = D.actions;
    const ac = [C.navy2, C.electrical, C.mechanical, C.low_eff];
    mk('relChartActions', {
      type: 'bar',
      data: {
        labels: A.years, datasets: A.rows.map((r, i) => ({ label: t('rel_act_' + r.key), data: r.v, backgroundColor: ac[i], stack: 's' }))
          .concat([{ type: 'line', label: t('rel_l_total'), data: A.total, borderColor: C.red, backgroundColor: C.red, pointRadius: 4, borderWidth: 2 }])
      },
      options: baseOpts({ scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: C.grid } } } })
    });
    const S = D.squeeze;
    const yrs = S.byYear.years;
    const cnt = (type, y) => S.rows.filter(r => r[3] === type && r[2].startsWith(String(y))).length;
    mk('relChartSqz', {
      type: 'bar',
      data: {
        labels: yrs, datasets: [
          { label: t('rel_sqz_ES'), data: yrs.map(y => cnt('ES', y)), backgroundColor: C.electrical, stack: 's', borderRadius: 2 },
          { label: t('rel_sqz_S'), data: yrs.map(y => cnt('S', y)), backgroundColor: C.mechanical, stack: 's', borderRadius: 2 }
        ]
      },
      options: baseOpts({ scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: C.grid } } } })
    });
    const R = D.rmne;
    mk('relChartRmne', {
      type: 'line',
      data: {
        labels: R.years, datasets: [
          { label: t('rel_l_index'), data: R.index, borderColor: C.navy, backgroundColor: alpha(C.navy, 0.08), fill: true, tension: 0.3, pointRadius: 3 },
          { label: t('rel_l_lambda_ay'), data: R.lambdaAy, yAxisID: 'y1', borderColor: C.red, backgroundColor: C.red, borderDash: [5, 4], tension: 0.3, pointRadius: 3 }
        ]
      },
      options: baseOpts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { callback: v => v + '%' }, grid: { color: C.grid } }, y1: { position: 'right', beginAtZero: true, grid: { display: false } } } })
    });
    const T = D.tvpByField;
    mk('relChartTvp', {
      type: 'bar',
      data: { labels: T.map(f => f.field), datasets: [{ label: t('rel_l_days'), data: T.map(f => f.days), backgroundColor: [C.red, C.electrical, C.low_eff], borderRadius: 4 }] },
      options: baseOpts({ plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: C.grid } } } })
    });
  }

  function htmlOpps() {
    const L = lang() === 'en' ? 'en' : 'es';
    const cards = D.opportunities.map(o => `
      <div class="rel-opp rel-opp-${o.prio}">
        <div class="rel-opp-head">
          <span class="rel-opp-id">${o.id}</span>
          <span class="rel-opp-title">${o[L].f}</span>
          <span class="badge ${o.prio === 'high' ? 'badge-danger' : 'badge-warning'}">${t('rel_prio_' + o.prio)}</span>
        </div>
        <div class="rel-opp-ev"><i class="ri-bar-chart-box-line"></i> ${o[L].e} ${o.value !== '—' ? `<b class="rel-opp-val">${o.value}</b>` : ''}</div>
        <div class="rel-opp-act">${o[L].a}</div>
        <div class="rel-opp-kpi"><i class="ri-flag-2-line"></i> ${t('rel_l_target')}: <b>${o[L].k}</b></div>
      </div>`).join('');
    const S = D.simulator;
    const lim = D.limitations[L].map(x => `<li>${x}</li>`).join('');
    return `
      ${panel('ri-lightbulb-flash-line', 'rel_c_opps', 'rel_c_opps_sub', `<div class="rel-opp-grid">${cards}</div>`, 'rel-mb')}
      <div class="grid-2col">
        ${panel('ri-calculator-line', 'rel_c_sim', 'rel_c_sim_sub', `
          <div class="rel-sim">
            <div class="rel-sim-base">
              <div><span>${t('rel_sim_exits')}</span><b>${fmt(S.exitsYr, 1)}</b></div>
              <div><span>${t('rel_sim_elec')}</span><b>${fmt(S.elecYr, 2)}</b></div>
              <div><span>${t('rel_sim_mttr')}</span><b>${fmt(S.mttr, 2)} d</b></div>
            </div>
            <label class="rel-sim-row"><span>${t('rel_sim_elec_red')}</span><input type="range" id="relSimElec" min="0" max="80" step="5" value="${S.elecReduction}"><output id="relSimElecOut"></output></label>
            <label class="rel-sim-row"><span>${t('rel_sim_mttr_red')}</span><input type="range" id="relSimMttr" min="0" max="35" step="1" value="${S.mttrReduction}"><output id="relSimMttrOut"></output></label>
            <label class="rel-sim-row"><span>${t('rel_sim_mbd')}</span><input type="range" id="relSimMbd" min="0.5" max="5" step="0.01" value="${S.mbd}"><output id="relSimMbdOut"></output></label>
            <div class="rel-sim-results" id="relSimResults"></div>
            <div class="rel-sim-foot"><button class="rel-btn" id="relSimReset"><i class="ri-refresh-line"></i> ${t('rel_sim_reset')}</button><span>${t('rel_sim_note')}</span></div>
          </div>`)}
        ${panel('ri-alert-line', 'rel_c_lim', 'rel_c_lim_sub', `<ol class="rel-lim">${lim}</ol><div class="rel-sources"><i class="ri-file-excel-2-line"></i> ${t('rel_sources')}</div>`)}
      </div>`;
  }

  function simUpdate() {
    const S = D.simulator;
    const g = (id) => document.getElementById(id);
    if (!g('relSimElec')) return;
    const red = parseFloat(g('relSimElec').value) / 100;
    const dM = parseFloat(g('relSimMttr').value);
    const mbd = parseFloat(g('relSimMbd').value);
    g('relSimElecOut').textContent = Math.round(red * 100) + '%';
    g('relSimMttrOut').textContent = dM + ' d';
    g('relSimMbdOut').textContent = fmt(mbd, 2);
    const avoided = S.elecYr * red;
    const daysA = avoided * S.mttr;
    const daysB = (S.exitsYr - avoided) * dM;
    const days = daysA + daysB;
    const mb = days * mbd;
    // Inherent availability with scaled MTBF (λ ∝ remaining exits) and reduced MTTR
    const mtbf2 = D.kpis.mtbf * S.exitsYr / Math.max(S.exitsYr - avoided, 0.0001);
    const mttr2 = Math.max(S.mttr - dM, 0);
    const A2 = mtbf2 / (mtbf2 + mttr2) * 100;
    const cell = (k, v, cls) => `<div class="rel-sim-res ${cls || ''}"><span>${t(k)}</span><b>${v}</b></div>`;
    g('relSimResults').innerHTML =
      cell('rel_sim_avoided', fmt(avoided, 1)) +
      cell('rel_sim_days_a', fmt(daysA, 1)) +
      cell('rel_sim_days_b', fmt(daysB, 1)) +
      cell('rel_sim_days_tot', fmt(days, 1), 'rel-sim-hl') +
      cell('rel_sim_mb', fmt(mb), 'rel-sim-hl2') +
      cell('rel_sim_esp', fmt(avoided, 1)) +
      cell('rel_sim_avail', `${fmt(D.kpis.availability, 1)}% → ${fmt(A2, 1)}%`);
  }

  function bindSim() {
    ['relSimElec', 'relSimMttr', 'relSimMbd'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', simUpdate);
    });
    const rs = document.getElementById('relSimReset');
    if (rs) rs.addEventListener('click', () => {
      const S = D.simulator;
      document.getElementById('relSimElec').value = S.elecReduction;
      document.getElementById('relSimMttr').value = S.mttrReduction;
      document.getElementById('relSimMbd').value = S.mbd;
      simUpdate();
    });
    simUpdate();
  }

  const BODY = { summary: htmlSummary, failures: htmlFailures, repair: htmlRepair, deferred: htmlDeferred, weibull: htmlWeibull, context: htmlContext, opps: htmlOpps };
  const CHARTS = { summary: chartsSummary, failures: chartsFailures, repair: chartsRepair, deferred: chartsDeferred, weibull: chartsWeibull, context: chartsContext, opps: bindSim };

  /* ---------------------------------------------------------------------
     Public API
     --------------------------------------------------------------------- */
  function render() {
    const root = document.getElementById('reliabilityRoot');
    if (!root || !D) return;
    destroyAll();
    root.innerHTML = `
      <div class="rel-hero">
        <div class="rel-hero-left">
          <div class="rel-hero-kicker"><i class="ri-shield-check-line"></i> ${t('rel_hero_kicker')}</div>
          <div class="rel-hero-text">${t('rel_hero_text')}</div>
        </div>
        <div class="rel-hero-right">
          <div class="rel-hero-stat"><b>${fmt(D.kpis.mtbf)}</b><span>MTBF [d]</span></div>
          <div class="rel-hero-stat"><b>${fmt(D.kpis.mttr, 1)}</b><span>MTTR [d]</span></div>
          <div class="rel-hero-stat"><b>${fmt(D.kpis.availability, 1)}%</b><span>A</span></div>
          <a class="rel-hero-file" href="../${D.meta.workbook}" target="_blank" title="${D.meta.workbook}"><i class="ri-file-excel-2-line"></i> ${t('rel_download')}</a>
        </div>
      </div>
      <div class="rel-subtabs" role="tablist">
        ${TABS.map(([k, ic]) => `<button class="rel-subtab ${k === activeTab ? 'active' : ''}" data-reltab="${k}" id="relTab_${k}" role="tab"><i class="${ic}"></i> ${t('rel_tab_' + k)}</button>`).join('')}
      </div>
      <div class="rel-body" id="relBody">${BODY[activeTab]()}</div>`;
    root.querySelectorAll('.rel-subtab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.reltab)));
    requestAnimationFrame(() => { try { CHARTS[activeTab](); } catch (e) { console.error('Reliability chart error:', e); } });
  }

  function setTab(tab) {
    if (!BODY[tab]) return;
    activeTab = tab;
    document.querySelectorAll('#reliabilityRoot .rel-subtab').forEach(b => b.classList.toggle('active', b.dataset.reltab === tab));
    destroyAll();
    const body = document.getElementById('relBody');
    if (!body) return render();
    body.innerHTML = BODY[tab]();
    body.classList.remove('rel-anim'); void body.offsetWidth; body.classList.add('rel-anim');
    requestAnimationFrame(() => { try { CHARTS[tab](); } catch (e) { console.error('Reliability chart error:', e); } });
  }

  return { render, setTab, simUpdate };
})();
