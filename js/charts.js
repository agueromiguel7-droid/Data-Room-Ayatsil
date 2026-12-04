/* ==========================================================================
   AYATSIL VIEWER - Chart.js Visualization Engine
   Adds Interactive Decline Curve Renderer & Full BEC Failure Taxonomy / Histograms
   Includes 100% Bilingual (Spanish / English) i18n support via I18N.t()
   ========================================================================== */

const AyatsilCharts = {
  instances: {},

  initAllCharts() {
    this.renderProductionDeclineChart();
    this.renderPlatformProdChart();
    this.renderPvtPhaseEnvelopeChart();
    this.renderPvtViscosityChart();
    this.renderBecFailuresChart();
    this.renderBecHistogramChart('2017');
    this.renderBecVendorChart();
    this.renderEorProfileChart();
    this.renderReservesDistributionChart();
    this.renderWellDeclineInteractiveChart('field', 'ALL', 'A-452', false);
  },

  destroyChart(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  // 1. Full BEC Root Cause Failure Taxonomy Chart (All Sources)
  renderBecFailuresChart() {
    const ctx = document.getElementById('chartBecFailures');
    if (!ctx) return;
    this.destroyChart('chartBecFailures');

    const causes = BEC_ANALYTICS.root_causes;
    
    // Translated labels dynamically based on current language
    const labels = [
      I18N.t('bec_rc_electrical_splice', 'Eléctrica: Empalme Penetrador Cápsula'),
      I18N.t('bec_rc_electrical_cable', 'Eléctrica: Cable Potencia MLE / BMF'),
      I18N.t('bec_rc_electrical_motor', 'Eléctrica: Motor BEC (Devanados / Aislamiento)'),
      I18N.t('bec_rc_mechanical_scale', 'Mecánica: Incrustaciones CaCO3 / BaSO4'),
      I18N.t('bec_rc_mechanical_stuck', 'Mecánica: Amarrado por Crudo Pesado / Asfaltenos'),
      I18N.t('bec_rc_mechanical_wear', 'Mecánica: Desgaste Flecha / Cojinetes'),
      I18N.t('bec_rc_operational', 'Operacional / Yacimiento: Intrusión Agua / Falla Energía Marina')
    ];

    this.instances['chartBecFailures'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: causes.map(c => c.failures),
          backgroundColor: causes.map(c => c.color)
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { font: { family: 'Inter', size: 11 } } },
          tooltip: {
            callbacks: {
              label: function(context) {
                const item = causes[context.dataIndex];
                const catName = labels[context.dataIndex];
                const failWord = I18N.t('failures_word', 'fallas');
                return ` ${catName}: ${item.failures} ${failWord} (${item.pct}%)`;
              }
            }
          }
        }
      }
    });
  },

  // 2. BEC Uptime & Downtime Histogram Distribution Chart (Probabilistic Frequency Engine)
  renderBecHistogramChart(startYear = '2017', selectedVendor = 'ALL', selectedMetric = 'uptime') {
    const ctx = document.getElementById('chartBecHistogram');
    if (!ctx) return;
    this.destroyChart('chartBecHistogram');

    const histoData = BEC_ANALYTICS.computeProbabilisticHistogram(startYear, selectedVendor, selectedMetric);
    
    let metricTitle = '';
    if (selectedMetric === 'uptime') {
      metricTitle = I18N.t('chart_histo_uptime_title', 'Tiempo Operativo (Uptime - Meses)');
    } else if (selectedMetric === 'downtime') {
      metricTitle = I18N.t('chart_histo_downtime_title', 'Tiempo Fuera de Servicio (Downtime - Meses)');
    } else if (selectedMetric === 'tbf') {
      metricTitle = I18N.t('chart_histo_tbf_title', 'Tiempo Entre Fallas (TBF / MTBF - Meses)');
    } else {
      metricTitle = I18N.t('chart_histo_avail_title', 'Disponibilidad del Sistema (%)');
    }

    const vendorLabel = selectedVendor === 'ALL' ? I18N.t('chart_histo_all_vendors', 'Todos los Fabricantes (Campo Total)') : BEC_ANALYTICS.vendorInfo(selectedVendor).name;
    const stats = histoData.stats;

    // Main bar dataset (Frequency count)
    const mainDataset = {
      type: 'bar',
      label: `${I18N.t('chart_histo_freq_label', 'Frecuencia Ocurrencia')} (n = ${histoData.totalCount})`,
      data: histoData.binCounts || (histoData.bins ? histoData.bins.map(b => b.count) : []),
      backgroundColor: 'rgba(0, 184, 217, 0.75)',
      borderColor: '#00687b',
      borderWidth: 1.5,
      borderRadius: 4,
      yAxisID: 'y'
    };

    // Relative percentage curve overlay
    const pctDataset = {
      type: 'line',
      label: I18N.t('chart_histo_rel_pct_label', 'Frecuencia Probabilística Relativa (%)'),
      data: histoData.binPercentages || (histoData.bins ? histoData.bins.map(b => b.relFreqPct) : []),
      borderColor: '#001529',
      backgroundColor: 'transparent',
      borderWidth: 2.5,
      tension: 0.35,
      pointRadius: 4,
      pointBackgroundColor: '#001529',
      yAxisID: 'y1'
    };

    const keyStatsWord = I18N.t('chart_histo_key_stats', 'ESTADÍSTICOS CLAVE');
    const filterWord = I18N.t('chart_histo_filter', 'Filtro');
    const startYrWord = I18N.t('chart_histo_start_year', 'Año Inicio');
    const meanWord = I18N.t('chart_histo_mean', 'Media');

    this.instances['chartBecHistogram'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: histoData.binLabels || (histoData.bins ? histoData.bins.map(b => b.label) : []),
        datasets: [mainDataset, pctDataset]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `${metricTitle} [${filterWord}: ${vendorLabel} | ${startYrWord} ≥ ${startYear}]`,
            font: { family: 'Hanken Grotesk', size: 14, weight: '700' },
            color: '#001529'
          },
          subtitle: {
            display: true,
            text: `${keyStatsWord}: P10 = ${stats.p10} ${histoData.unitLabel}  |  P50 = ${stats.p50} ${histoData.unitLabel}  |  P90 = ${stats.p90} ${histoData.unitLabel}  |  ${meanWord} = ${stats.mean} ${histoData.unitLabel}`,
            font: { family: 'JetBrains Mono', size: 12, weight: '600' },
            color: '#00687b',
            padding: { bottom: 12 }
          },
          legend: { position: 'top', labels: { font: { family: 'Inter', size: 12 } } },
          tooltip: {
            callbacks: {
              afterBody: function(tooltipItems) {
                return `\n${keyStatsWord}:\n• P10: ${stats.p10} ${histoData.unitLabel}\n• P50: ${stats.p50} ${histoData.unitLabel}\n• P90: ${stats.p90} ${histoData.unitLabel}\n• ${meanWord}: ${stats.mean} ${histoData.unitLabel}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(0,0,0,0.05)' },
            title: { display: true, text: `${I18N.t('chart_histo_x_axis', 'Intervalos / Bins de')} ${metricTitle}`, font: { family: 'Inter', size: 12 } },
            ticks: { font: { family: 'JetBrains Mono', size: 11 } }
          },
          y: {
            type: 'linear',
            position: 'left',
            grid: { color: 'rgba(0,0,0,0.05)' },
            title: { display: true, text: I18N.t('chart_histo_y_count', 'Número de Sistemas / Corridas'), font: { family: 'Inter', size: 12 } },
            ticks: { font: { family: 'JetBrains Mono' }, stepSize: 1 }
          },
          y1: {
            type: 'linear',
            position: 'right',
            grid: { drawOnChartArea: false },
            title: { display: true, text: I18N.t('chart_histo_rel_pct_label', 'Frecuencia Probabilística Relativa (%)'), font: { family: 'Inter', size: 12 } },
            ticks: { font: { family: 'JetBrains Mono' } }
          }
        }
      }
    });
  },

  // 3. ESP Vendor Benchmarking Chart (MTBF & Failure Rate)
  renderBecVendorChart(year = 2017) {
    const ctx = document.getElementById('chartBecVendors');
    if (!ctx) return;
    this.destroyChart('chartBecVendors');

    const ranking = (typeof BEC_ANALYTICS !== 'undefined' && BEC_ANALYTICS.computeVendorRanking)
      ? BEC_ANALYTICS.computeVendorRanking(year)
      : (typeof BEC_ANALYTICS !== 'undefined' ? BEC_ANALYTICS.vendors : []);

    const vendors = ranking.length > 0 ? ranking : BEC_ANALYTICS.vendors;

    this.instances['chartBecVendors'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: vendors.map(v => `${v.short || v.name} (n=${v.failed !== undefined ? v.failed : '-'})`),
        datasets: [
          {
            label: I18N.t('chart_vendor_mtbf_label', 'Tiempo Medio Entre Fallas MTBF (Meses)'),
            data: vendors.map(v => typeof v.mtbf_months === 'number' ? v.mtbf_months : null),
            backgroundColor: '#00687b',
            borderRadius: 4
          },
          {
            label: I18N.t('chart_vendor_failure_rate_label', 'Tasa de Falla (% mensual)'),
            data: vendors.map(v => typeof v.failure_rate_pct === 'number' ? v.failure_rate_pct : null),
            backgroundColor: '#f59e0b',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            callbacks: {
              label: function(context) {
                const val = context.raw;
                if (val === null || val === undefined) return `${context.dataset.label}: N/D`;
                return `${context.dataset.label}: ${val}`;
              }
            }
          }
        },
        scales: {
          x: { ticks: { font: { family: 'JetBrains Mono' } } },
          y: { title: { display: true, text: I18N.t('chart_vendor_y_axis', 'Meses / Porcentaje (%)') } }
        }
      }
    });
  },

  // 4. Interactive Multi-Level Well & Platform Decline Curve Engine
  renderWellDeclineInteractiveChart(level = 'field', platformId = 'ALL', wellId = 'A-452', isLogScale = false) {
    const ctx = document.getElementById('chartWellDeclineInteractive');
    if (!ctx) return;
    this.destroyChart('chartWellDeclineInteractive');

    let dates = [];
    let qo = [];
    let qw = [];
    let title = '';
    let unitLabel = '';

    const historyData = AYATSIL_DATA.production_history;

    if (level === 'field') {
      dates = historyData.field.dates;
      qo = historyData.field.qo_mbd;
      qw = historyData.field.qw_mbd;
      title = I18N.t('chart_interactive_field_title', 'Perfil Histórico de Producción del Campo Ayatsil (Total)');
      unitLabel = I18N.t('chart_decline_y_axis', 'Miles de Barriles Diarios (Mbd)');
    } else if (level === 'platform') {
      const platCode = platformId !== 'ALL' ? platformId : 'PP-Ayatsil-A';
      const platHistory = historyData.platforms[platCode] || historyData.platforms['PP-Ayatsil-A'];
      dates = platHistory.dates;
      qo = platHistory.qo_mbd;
      qw = platHistory.qw_mbd;
      title = `${I18N.t('chart_interactive_plat_title', 'Perfil Histórico Acumulado: Plataforma')}: ${platCode}`;
      unitLabel = I18N.t('chart_decline_y_axis', 'Miles de Barriles Diarios (Mbd)');
    } else if (level === 'well') {
      let wellProfile = historyData.wells[wellId];
      if (!wellProfile) {
        const targetWell = AYATSIL_DATA.wells.find(w => w.id === wellId) || AYATSIL_DATA.wells[0];
        const baseQo = targetWell.qo_bd > 0 ? targetWell.qo_bd : 1800;
        const baseQw = targetWell.qw_bd;
        dates = historyData.field.dates;
        qo = dates.map((d, i) => Math.max(100, Math.round(baseQo * Math.pow(0.96, i))));
        qw = dates.map((d, i) => Math.round(baseQw + i * 35));
      } else {
        dates = wellProfile.dates;
        qo = wellProfile.qo_bpd;
        qw = wellProfile.qw_bpd;
      }
      title = `${I18N.t('chart_interactive_well_title', 'Curva Histórica de Declinación: Pozo')} ${wellId} (${platformId !== 'ALL' ? platformId : I18N.t('th_platform', 'Plataforma')})`;
      unitLabel = I18N.t('th_oil_rate', 'Gasto Diario (bpd)');
    }

    const yScaleType = isLogScale ? 'logarithmic' : 'linear';
    const scaleText = isLogScale ? I18N.t('chart_interactive_scale_semilog', 'Semilogarítmica') : I18N.t('chart_interactive_scale_linear', 'Lineal');

    this.instances['chartWellDeclineInteractive'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [
          {
            label: level === 'well' ? I18N.t('chart_interactive_oil_bpd', 'Aceite Qo (bpd)') : I18N.t('chart_interactive_oil_mbd', 'Aceite Qo (Mbd)'),
            data: qo,
            borderColor: '#001529',
            backgroundColor: 'rgba(0, 21, 41, 0.1)',
            fill: !isLogScale,
            borderWidth: 3,
            tension: 0.25,
            pointRadius: 4,
            pointBackgroundColor: '#001529'
          },
          {
            label: level === 'well' ? I18N.t('chart_interactive_water_bpd', 'Agua Qw (bpd)') : I18N.t('chart_interactive_water_mbd', 'Agua Qw (Mbd)'),
            data: qw,
            borderColor: '#00b8d9',
            backgroundColor: 'rgba(0, 184, 217, 0.08)',
            fill: !isLogScale,
            borderWidth: 2.5,
            tension: 0.25,
            pointRadius: 3.5,
            pointBackgroundColor: '#00b8d9'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: title,
            font: { family: 'Hanken Grotesk', size: 15, weight: '600' },
            color: '#001529'
          },
          legend: { position: 'top', labels: { font: { family: 'Inter', size: 12 } } },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          x: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { family: 'JetBrains Mono' } } },
          y: {
            type: yScaleType,
            grid: { color: 'rgba(0,0,0,0.06)' },
            title: { display: true, text: `${unitLabel} [${scaleText}]`, font: { family: 'Inter', size: 12 } },
            ticks: { font: { family: 'JetBrains Mono' } }
          }
        }
      }
    });
  },

  // 5. Production Decline Curve (Historical & Projection)
  renderProductionDeclineChart() {
    const ctx = document.getElementById('chartProductionDecline');
    if (!ctx) return;
    this.destroyChart('chartProductionDecline');

    const years = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026 (P)', '2027 (P)', '2028 (P)'];
    const qo = [22.5, 38.4, 52.1, 65.8, 74.2, 82.5, 78.4, 72.1, 69.8, 68.4, 75.0, 84.2, 88.0];
    const qw = [1.2, 2.8, 5.4, 8.9, 12.4, 15.8, 18.2, 20.5, 21.8, 22.1, 28.5, 36.0, 42.5];

    this.instances['chartProductionDecline'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: I18N.t('chart_decline_oil', 'Producción Aceite (Qo - Mbd)'),
            data: qo,
            borderColor: '#001529',
            backgroundColor: 'rgba(0, 21, 41, 0.08)',
            fill: true,
            tension: 0.3,
            borderWidth: 3,
            pointRadius: 4,
            pointBackgroundColor: '#001529'
          },
          {
            label: I18N.t('chart_decline_water', 'Producción Agua (Qw - Mbd)'),
            data: qw,
            borderColor: '#00b8d9',
            backgroundColor: 'rgba(0, 184, 217, 0.08)',
            fill: true,
            tension: 0.3,
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#00b8d9'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { font: { family: 'Inter', size: 12 } } },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          x: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { family: 'JetBrains Mono' } } },
          y: { grid: { color: 'rgba(0,0,0,0.05)' }, title: { display: true, text: I18N.t('chart_decline_y_axis', 'Miles de Barriles Diarios (Mbd)'), font: { family: 'Inter' } }, ticks: { font: { family: 'JetBrains Mono' } } }
        }
      }
    });
  },

  // 6. Production Breakdown by Platform
  renderPlatformProdChart() {
    const ctx = document.getElementById('chartPlatformProd');
    if (!ctx) return;
    this.destroyChart('chartPlatformProd');

    const platforms = AYATSIL_DATA.platforms.map(p => p.id);
    const prod = AYATSIL_DATA.platforms.map(p => p.qo_mbd);

    this.instances['chartPlatformProd'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: platforms,
        datasets: [{
          label: I18N.t('platform_prod_legend', 'Producción Aceite (Mbd)'),
          data: prod,
          backgroundColor: ['#001529', '#0f2a43', '#00687b', '#00b8d9', '#36b37e'],
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { font: { family: 'JetBrains Mono' } } },
          y: { title: { display: true, text: I18N.t('th_qo_prod', 'Producción Qo (Mbd)'), font: { family: 'Inter' } }, ticks: { font: { family: 'JetBrains Mono' } } }
        }
      }
    });
  },

  // 7. PVT Phase Envelope
  renderPvtPhaseEnvelopeChart() {
    const ctx = document.getElementById('chartPvtEnvelope');
    if (!ctx) return;
    this.destroyChart('chartPvtEnvelope');

    const env = AYATSIL_DATA.pvt.phase_envelope;

    this.instances['chartPvtEnvelope'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: env.map(e => `${e.temp} °C`),
        datasets: [
          {
            label: I18N.t('chart_pvt_bubble_pressure', 'Presión de Burbuja (Pb - kg/cm²)'),
            data: env.map(e => e.p_bubble),
            borderColor: '#bf2600',
            borderWidth: 2,
            tension: 0.4,
            pointBackgroundColor: '#bf2600'
          },
          {
            label: I18N.t('chart_pvt_dew_pressure', 'Presión de Rocío (Dew Point - kg/cm²)'),
            data: env.map(e => e.p_dew),
            borderColor: '#00687b',
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.4,
            pointBackgroundColor: '#00687b'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          x: { title: { display: true, text: I18N.t('chart_pvt_temp_axis', 'Temperatura (°C)') }, ticks: { font: { family: 'JetBrains Mono' } } },
          y: { title: { display: true, text: I18N.t('chart_pvt_pres_axis', 'Presión (kg/cm²)') }, ticks: { font: { family: 'JetBrains Mono' } } }
        }
      }
    });
  },

  // 8. PVT Viscosity vs Pressure
  renderPvtViscosityChart() {
    const ctx = document.getElementById('chartPvtViscosity');
    if (!ctx) return;
    this.destroyChart('chartPvtViscosity');

    const visc = AYATSIL_DATA.pvt.viscosity_curve;

    this.instances['chartPvtViscosity'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: visc.map(v => `${v.pressure_kgcm2} kg/cm²`),
        datasets: [{
          label: I18N.t('chart_pvt_viscosity_label', 'Viscosidad del Aceite (cP)'),
          data: visc.map(v => v.viscosity_cp),
          borderColor: '#36b37e',
          backgroundColor: 'rgba(54, 179, 126, 0.1)',
          fill: true,
          borderWidth: 2,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          x: { title: { display: true, text: I18N.t('chart_pvt_res_pres_axis', 'Presión de Yacimiento (kg/cm²)') } },
          y: { title: { display: true, text: I18N.t('chart_pvt_visc_axis', 'Viscosidad (cP)') } }
        }
      }
    });
  },

  // 9. EOR Injection Profile
  renderEorProfileChart() {
    const ctx = document.getElementById('chartEorProfile');
    if (!ctx) return;
    this.destroyChart('chartEorProfile');

    const years = ['2023', '2024', '2025', '2026', '2027 (P)', '2028 (P)', '2029 (P)', '2030 (P)'];
    const qwi = [10, 25, 45, 85, 135, 175, 175, 175];
    const qo_eor = [69.8, 68.4, 75.0, 84.2, 92.5, 98.0, 95.2, 90.0];

    this.instances['chartEorProfile'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: I18N.t('chart_eor_qwi', 'Inyección Agua de Mar Tratada (Qwi - Mbd)'),
            data: qwi,
            borderColor: '#00b8d9',
            backgroundColor: 'rgba(0, 184, 217, 0.15)',
            fill: true,
            borderWidth: 3,
            tension: 0.3
          },
          {
            label: I18N.t('chart_eor_incremental', 'Producción Incremental (Qo - Mbd)'),
            data: qo_eor,
            borderColor: '#36b37e',
            borderWidth: 3,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          x: { ticks: { font: { family: 'JetBrains Mono' } } },
          y: { title: { display: true, text: I18N.t('th_qo_prod', 'Gasto (Mbd)') }, ticks: { font: { family: 'JetBrains Mono' } } }
        }
      }
    });
  },

  // 10. STOOIP & Reserves Waterfall
  renderReservesDistributionChart() {
    const ctx = document.getElementById('chartReservesDist');
    if (!ctx) return;
    this.destroyChart('chartReservesDist');

    const labels = [
      I18N.t('chart_reserves_stooip', 'STOOIP (P50)'),
      I18N.t('chart_reserves_1p', 'Reservas 1P (Probada)'),
      I18N.t('chart_reserves_2p', 'Reservas 2P (Prob.+Prob.)'),
      I18N.t('chart_reserves_cum', 'Recuperación Acumulada')
    ];

    this.instances['chartReservesDist'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: I18N.t('chart_reserves_y_axis', 'Millones de Barriles (MMbbl)'),
          data: [4452.0, 520.4, 928.1, 385.2],
          backgroundColor: ['#001529', '#00687b', '#00b8d9', '#36b37e'],
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { title: { display: true, text: I18N.t('chart_reserves_y_axis', 'Millones de Barriles (MMbbl)') } }
        }
      }
    });
  }
};
