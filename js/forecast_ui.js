/* ==========================================================================
   AYATSIL FORECAST UI CONTROLLER & VISUALIZATION ENGINE
   Interactive Multi-Fluid Analytics, Scenario Simulation & Chart.js Engine
   ========================================================================== */

const ForecastUI = {
  activeFluid: 'qo',            // 'qo', 'qg', 'qw', 'ql', 'wcut', 'cum_np'
  selectedPlatform: 'ALL',      // 'ALL', 'PP-Ayatsil-A', 'PP-Ayatsil-B', 'PP-Ayatsil-C', 'PP-Ayatsil-D'
  selectedStream: 'ALL',        // 'ALL', 'base_existing', 'new_drilling', 'rma_interventions'
  selectedWellId: 'A-452',
  isLogScale: false,
  charts: {},
  currentResults: null,

  init() {
    this.currentResults = ForecastEngine.runSimulation();
    this.populateWellSelect();
    this.renderExecutiveKPIs();
    this.bindControls();
    this.renderActivityCards();
    this.initAllCharts();
    this.renderAnnualTable();
    this.renderWellsMasterTable();
    this.renderMonthlyTable();
  },

  bindControls() {
    // Fluid selector buttons
    document.querySelectorAll('.fluid-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.fluid-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeFluid = btn.dataset.fluid;
        this.updateMainProductionChart();
      });
    });

    // Platform filter
    const platSel = document.getElementById('filterPlatform');
    if (platSel) {
      platSel.addEventListener('change', (e) => {
        this.selectedPlatform = e.target.value;
        this.onFilterChange();
      });
    }

    // Stream filter
    const streamSel = document.getElementById('filterStream');
    if (streamSel) {
      streamSel.addEventListener('change', (e) => {
        this.selectedStream = e.target.value;
        this.onFilterChange();
      });
    }

    // Well selector
    const wellSel = document.getElementById('selectForecastWell');
    if (wellSel) {
      wellSel.addEventListener('change', (e) => {
        this.selectedWellId = e.target.value;
        this.updateWellDeclineChart();
      });
    }

    // Log scale toggle
    const logToggle = document.getElementById('btnToggleLogScale');
    if (logToggle) {
      logToggle.addEventListener('click', () => {
        this.isLogScale = !this.isLogScale;
        logToggle.classList.toggle('active', this.isLogScale);
        logToggle.innerHTML = this.isLogScale ? '<i class="ri-line-chart-fill"></i> Escala: Logarítmica' : '<i class="ri-line-chart-line"></i> Escala: Lineal';
        this.updateMainProductionChart();
        this.updateWellDeclineChart();
      });
    }

    // Scenario Sliders
    this.bindSlider('sliderEconomicLimit', 'valEconomicLimit', 'economicLimit', (v) => `${v} bpd`);
    this.bindSlider('sliderBaseDi', 'valBaseDi', 'baseDi', (v) => `${(v * 100).toFixed(0)} %`);
    this.bindSlider('sliderBaseB', 'valBaseB', 'baseB', (v) => v.toFixed(2));
    this.bindSlider('sliderBaseDterm', 'valBaseDterm', 'baseDterm', (v) => `${(v * 100).toFixed(0)} %`);
    this.bindSlider('sliderPytQi', 'valPytQi', 'pytQi', (v) => `${v.toLocaleString()} bpd`);
    this.bindSlider('sliderRmaQi', 'valRmaQi', 'rmaQi', (v) => `${v.toLocaleString()} bpd`);
    this.bindSlider('sliderGor', 'valGor', 'gorScfBbl', (v) => `${v.toFixed(0)} scf/bl (${(v / 5.615).toFixed(1)} m³/m³)`);
    this.bindSlider('sliderWcutFactor', 'valWcutFactor', 'wcutFactor', (v) => `${v.toFixed(2)}x`);

    // Reset Scenario Button
    const resetBtn = document.getElementById('btnResetScenario');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.resetScenario();
      });
    }

    // Tab Navigation
    document.querySelectorAll('.forecast-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.forecast-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.forecast-tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const targetId = `tabContent-${btn.dataset.tab}`;
        const target = document.getElementById(targetId);
        if (target) target.classList.add('active');

        // Resize charts on tab activation
        setTimeout(() => {
          Object.values(this.charts).forEach(c => c && c.resize && c.resize());
        }, 50);
      });
    });
  },

  bindSlider(sliderId, valSpanId, paramKey, formatter) {
    const slider = document.getElementById(sliderId);
    const span = document.getElementById(valSpanId);
    if (!slider || !span) return;

    slider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      span.textContent = formatter(val);
      const updates = {};
      updates[paramKey] = val;
      if (paramKey === 'gorScfBbl') {
        updates['gorM3M3'] = parseFloat((val / 5.615).toFixed(1));
      }
      this.recalculateScenario(updates);
    });
  },

  resetScenario() {
    const defaults = {
      economicLimit: 100.0,
      baseDi: 0.22,
      baseB: 0.50,
      baseDterm: 0.08,
      pytQi: 5000.0,
      rmaQi: 3200.0,
      gorScfBbl: 249.5,
      gorM3M3: 44.4,
      wcutFactor: 1.0
    };

    // Reset slider controls
    const setSlider = (id, val, spanId, text) => {
      const el = document.getElementById(id);
      const sp = document.getElementById(spanId);
      if (el) el.value = val;
      if (sp) sp.textContent = text;
    };

    setSlider('sliderEconomicLimit', 100, 'valEconomicLimit', '100 bpd');
    setSlider('sliderBaseDi', 0.22, 'valBaseDi', '22 %');
    setSlider('sliderBaseB', 0.50, 'valBaseB', '0.50');
    setSlider('sliderBaseDterm', 0.08, 'valBaseDterm', '8 %');
    setSlider('sliderPytQi', 5000, 'valPytQi', '5,000 bpd');
    setSlider('sliderRmaQi', 3200, 'valRmaQi', '3,200 bpd');
    setSlider('sliderGor', 249.5, 'valGor', '250 scf/bl (44.4 m³/m³)');
    setSlider('sliderWcutFactor', 1.0, 'valWcutFactor', '1.00x');

    this.recalculateScenario(defaults);
  },

  recalculateScenario(paramUpdates) {
    this.currentResults = ForecastEngine.runSimulation(paramUpdates);
    this.renderExecutiveKPIs();
    this.updateAllCharts();
    this.renderAnnualTable();
    this.renderWellsMasterTable();
    this.renderMonthlyTable();
  },

  onFilterChange() {
    this.populateWellSelect();
    this.updateMainProductionChart();
    this.updatePlatformChart();
    this.updateStreamsChart();
    this.renderMonthlyTable();
  },

  populateWellSelect() {
    const sel = document.getElementById('selectForecastWell');
    if (!sel) return;

    const curVal = sel.value || this.selectedWellId;
    sel.innerHTML = '';

    const wells = this.currentResults.wells.filter(w => {
      if (this.selectedPlatform !== 'ALL' && w.platform !== this.selectedPlatform) return false;
      if (this.selectedStream === 'base_existing' && w.category !== 'Existente') return false;
      if (this.selectedStream === 'new_drilling' && w.category !== 'Nuevo Perforación') return false;
      if (this.selectedStream === 'rma_interventions' && w.category !== 'RMA Intervención') return false;
      return true;
    });

    // Group by category
    const optGroupExisting = document.createElement('optgroup');
    optGroupExisting.label = 'Pozos Base Existentes (73)';
    const optGroupNew = document.createElement('optgroup');
    optGroupNew.label = 'Nuevas Perforaciones P&T (9)';
    const optGroupRma = document.createElement('optgroup');
    optGroupRma.label = 'Intervenciones RMA (18)';

    wells.forEach(w => {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.textContent = `${w.id} - ${w.name} [${w.platform}] (${w.eur_oil_mmb} MMb)`;
      if (w.category === 'Existente') optGroupExisting.appendChild(opt);
      else if (w.category === 'Nuevo Perforación') optGroupNew.appendChild(opt);
      else optGroupRma.appendChild(opt);
    });

    if (optGroupExisting.children.length > 0) sel.appendChild(optGroupExisting);
    if (optGroupNew.children.length > 0) sel.appendChild(optGroupNew);
    if (optGroupRma.children.length > 0) sel.appendChild(optGroupRma);

    if (wells.some(w => w.id === curVal)) {
      sel.value = curVal;
      this.selectedWellId = curVal;
    } else if (wells.length > 0) {
      sel.value = wells[0].id;
      this.selectedWellId = wells[0].id;
    }
  },

  renderExecutiveKPIs() {
    const k = this.currentResults.kpis;
    const str = this.currentResults.streamsSummary;

    const setHtml = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    setHtml('kpiTotalEurOil', `${k.total_eur_oil_mmb.toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span class="kpi-unit">MMbbl</span>`);
    setHtml('kpiTotalEurGas', `${k.total_eur_gas_bcf.toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span class="kpi-unit">MMMpc (BCF)</span>`);
    setHtml('kpiTotalEurWater', `${k.total_eur_water_mmb.toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span class="kpi-unit">MMbbl</span>`);
    setHtml('kpiPeakRate', `${(k.peak_qo_bpd / 1000).toFixed(1)} <span class="kpi-unit">Mbd (${k.peak_date})</span>`);
    setHtml('kpiActiveWells', `${k.initial_active_wells} <span class="kpi-unit">&rarr; ${k.final_active_wells} pozos (Límite: ${k.economic_limit_bpd} bpd)</span>`);

    // Stream sub-summaries
    setHtml('kpiStreamExistingEur', `${str.base_existing.eur_oil_mmb.toFixed(1)} MMb (${((str.base_existing.eur_oil_mmb / k.total_eur_oil_mmb) * 100).toFixed(1)}%)`);
    setHtml('kpiStreamNewEur', `${str.new_drilling.eur_oil_mmb.toFixed(1)} MMb (${((str.new_drilling.eur_oil_mmb / k.total_eur_oil_mmb) * 100).toFixed(1)}%)`);
    setHtml('kpiStreamRmaEur', `${str.rma_interventions.eur_oil_mmb.toFixed(1)} MMb (${((str.rma_interventions.eur_oil_mmb / k.total_eur_oil_mmb) * 100).toFixed(1)}%)`);
  },

  renderActivityCards() {
    const drillContainer = document.getElementById('drillingCardsContainer');
    const rmaContainer = document.getElementById('rmaCardsContainer');

    if (drillContainer) {
      drillContainer.innerHTML = AYATSIL_FORECAST_DATA.drilling_schedule.map((item, idx) => `
        <div class="activity-card drill-card" onclick="ForecastUI.inspectWell('${item.id}')">
          <div class="activity-card-header">
            <span class="activity-badge drill-badge"><i class="ri-hammer-line"></i> P&T #${idx+1}</span>
            <span class="activity-date"><i class="ri-calendar-event-line"></i> ${item.start_date}</span>
          </div>
          <div class="activity-well-name">${item.name}</div>
          <div class="activity-details">
            <div><i class="ri-building-4-line"></i> ${item.platform}</div>
            <div><i class="ri-oil-line"></i> Qi: <strong>${item.qi.toLocaleString()} bpd</strong></div>
            <div><i class="ri-line-chart-line"></i> Di: <strong>${(item.Di * 100).toFixed(0)}%</strong> | b: <strong>${item.b}</strong></div>
            <div><i class="ri-trophy-line"></i> EUR: <strong>9.90 MMb</strong></div>
          </div>
        </div>
      `).join('');
    }

    if (rmaContainer) {
      rmaContainer.innerHTML = AYATSIL_FORECAST_DATA.rma_schedule.map((item, idx) => `
        <div class="activity-card rma-card" onclick="ForecastUI.inspectWell('${item.target_well || item.id}')">
          <div class="activity-card-header">
            <span class="activity-badge rma-badge"><i class="ri-tools-line"></i> RMA #${idx+1}</span>
            <span class="activity-date"><i class="ri-calendar-check-line"></i> ${item.date}</span>
          </div>
          <div class="activity-well-name">${item.name}</div>
          <div class="activity-details">
            <div><i class="ri-compass-3-line"></i> Tipo: <strong>${item.activity}</strong></div>
            <div><i class="ri-building-4-line"></i> ${item.platform}</div>
            <div><i class="ri-oil-line"></i> Qi: <strong>${item.qi.toLocaleString()} bpd</strong></div>
            <div><i class="ri-trophy-line"></i> EUR Inc: <strong>4.41 MMb</strong></div>
          </div>
        </div>
      `).join('');
    }
  },

  inspectWell(wellId) {
    // Switch to single well view
    const tabBtn = document.querySelector('.forecast-tab-btn[data-tab="wells"]');
    if (tabBtn) tabBtn.click();
    const sel = document.getElementById('selectForecastWell');
    if (sel) {
      sel.value = wellId;
      this.selectedWellId = wellId;
      this.updateWellDeclineChart();
    }
  },

  initAllCharts() {
    this.updateMainProductionChart();
    this.updateStreamsChart();
    this.updatePlatformChart();
    this.updateAnnualProfileChart();
    this.updateActiveWellsChart();
    this.updateWellDeclineChart();
  },

  updateAllCharts() {
    this.updateMainProductionChart();
    this.updateStreamsChart();
    this.updatePlatformChart();
    this.updateAnnualProfileChart();
    this.updateActiveWellsChart();
    this.updateWellDeclineChart();
  },

  destroyChart(id) {
    if (this.charts[id]) {
      this.charts[id].destroy();
      delete this.charts[id];
    }
  },

  // 1. Main Interactive Production Forecast Chart (Multi-fluid)
  updateMainProductionChart() {
    const ctx = document.getElementById('chartMainForecast');
    if (!ctx) return;
    this.destroyChart('chartMainForecast');

    const res = this.currentResults;
    const labels = res.dates;

    // Filter monthly data based on selectedPlatform and selectedStream
    let dataSeries = [];
    let labelText = '';
    let unitText = '';
    let colorHex = '#00b8d9';
    let fill = false;

    if (this.activeFluid === 'qo') {
      labelText = 'Producción Aceite Qo (bpd promedio)';
      unitText = 'bpd';
      colorHex = '#10b981';
      dataSeries = res.monthly.map(m => {
        if (this.selectedPlatform !== 'ALL') return m.platforms[this.selectedPlatform] ? m.platforms[this.selectedPlatform].qo : 0;
        if (this.selectedStream !== 'ALL') return m.streams[this.selectedStream] ? m.streams[this.selectedStream].qo : 0;
        return m.qo;
      });
    } else if (this.activeFluid === 'qg') {
      labelText = 'Producción Gas Qg (MMcfd)';
      unitText = 'MMcfd';
      colorHex = '#f59e0b';
      dataSeries = res.monthly.map(m => {
        if (this.selectedPlatform !== 'ALL') return m.platforms[this.selectedPlatform] ? m.platforms[this.selectedPlatform].qg : 0;
        if (this.selectedStream !== 'ALL') return m.streams[this.selectedStream] ? m.streams[this.selectedStream].qg : 0;
        return m.qg;
      });
    } else if (this.activeFluid === 'qw') {
      labelText = 'Producción Agua Qw (bpd promedio)';
      unitText = 'bpd';
      colorHex = '#3b82f6';
      dataSeries = res.monthly.map(m => {
        if (this.selectedPlatform !== 'ALL') return m.platforms[this.selectedPlatform] ? m.platforms[this.selectedPlatform].qw : 0;
        if (this.selectedStream !== 'ALL') return m.streams[this.selectedStream] ? m.streams[this.selectedStream].qw : 0;
        return m.qw;
      });
    } else if (this.activeFluid === 'ql') {
      labelText = 'Producción Líquido Total Ql (bpd)';
      unitText = 'bpd';
      colorHex = '#8b5cf6';
      dataSeries = res.monthly.map(m => m.ql);
    } else if (this.activeFluid === 'wcut') {
      labelText = 'Corte de Agua Promedio (%)';
      unitText = '%';
      colorHex = '#ec4899';
      dataSeries = res.monthly.map(m => m.wcut_avg_pct);
    } else if (this.activeFluid === 'cum_np') {
      labelText = 'Producción Acumulada Np (MMbbl)';
      unitText = 'MMbbl';
      colorHex = '#06b6d4';
      dataSeries = res.monthly.map(m => m.np_cum_mmb);
    }

    // Baseline dataset comparison
    const baseDataset = {
      label: `${labelText} (Línea Base Inicial)`,
      data: res.dates.map((d, i) => {
        const bm = ForecastEngine.baselineResults.monthly[i];
        if (this.activeFluid === 'qo') return bm.qo;
        if (this.activeFluid === 'qg') return bm.qg;
        if (this.activeFluid === 'qw') return bm.qw;
        if (this.activeFluid === 'cum_np') return bm.np_cum_mmb;
        return bm.qo;
      }),
      borderColor: 'rgba(148, 163, 184, 0.4)',
      borderWidth: 1.5,
      borderDash: [4, 4],
      pointRadius: 0,
      fill: false
    };

    const datasets = [
      {
        label: labelText,
        data: dataSeries,
        borderColor: colorHex,
        backgroundColor: colorHex + '20',
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: fill,
        tension: 0.2
      }
    ];

    if (this.activeFluid === 'qo' || this.activeFluid === 'cum_np') {
      datasets.push(baseDataset);
    }

    // Add economic limit cutoff line if Qo
    if (this.activeFluid === 'qo' && this.selectedPlatform === 'ALL' && this.selectedStream === 'ALL') {
      datasets.push({
        label: `Límite Económico Pozo (${ForecastEngine.params.economicLimit} bpd)`,
        data: labels.map(() => ForecastEngine.params.economicLimit),
        borderColor: '#ef4444',
        borderWidth: 1.5,
        borderDash: [6, 6],
        pointRadius: 0,
        fill: false
      });
    }

    this.charts['chartMainForecast'] = new Chart(ctx, {
      type: 'line',
      data: { labels: labels, datasets: datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              maxTicksLimit: 18,
              callback: (val, idx) => labels[idx] && labels[idx].endsWith('-01') ? labels[idx].substring(0, 4) : ''
            }
          },
          y: {
            type: this.isLogScale ? 'logarithmic' : 'linear',
            grid: { color: 'rgba(255,255,255,0.08)' },
            title: { display: true, text: `${labelText} [${unitText}]` }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 14, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (context) => ` ${context.dataset.label}: ${context.parsed.y.toLocaleString()} ${unitText}`
            }
          }
        }
      }
    });
  },

  // 2. Stream Contribution Stacked Area Chart
  updateStreamsChart() {
    const ctx = document.getElementById('chartStreamsForecast');
    if (!ctx) return;
    this.destroyChart('chartStreamsForecast');

    const res = this.currentResults;
    const labels = res.dates;

    const streamExisting = res.monthly.map(m => m.streams.base_existing.qo);
    const streamNew = res.monthly.map(m => m.streams.new_drilling.qo);
    const streamRma = res.monthly.map(m => m.streams.rma_interventions.qo);

    this.charts['chartStreamsForecast'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: I18N.t('fc_stream_base', 'Pozos Base Existentes (73 Pozos)'),
            data: streamExisting,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.4)',
            fill: true,
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: I18N.t('fc_stream_new', 'Nuevas Perforaciones P&T (9 Pozos)'),
            data: streamNew,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.4)',
            fill: true,
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: I18N.t('fc_stream_rma', 'Reparaciones Mayores RMA (18 Eventos)'),
            data: streamRma,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.4)',
            fill: true,
            pointRadius: 0,
            tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: true,
            ticks: {
              maxTicksLimit: 18,
              callback: (val, idx) => labels[idx] && labels[idx].endsWith('-01') ? labels[idx].substring(0, 4) : ''
            }
          },
          y: {
            stacked: true,
            title: { display: true, text: I18N.t('fc_y_agg_bpd', 'Gasto Aceite Qo Agregado (bpd)') }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        }
      }
    });
  },

  // 3. Platform Breakdown Stacked Area Chart
  updatePlatformChart() {
    const ctx = document.getElementById('chartPlatformForecast');
    if (!ctx) return;
    this.destroyChart('chartPlatformForecast');

    const res = this.currentResults;
    const labels = res.dates;

    const platA = res.monthly.map(m => m.platforms['PP-Ayatsil-A'] ? m.platforms['PP-Ayatsil-A'].qo : 0);
    const platB = res.monthly.map(m => m.platforms['PP-Ayatsil-B'] ? m.platforms['PP-Ayatsil-B'].qo : 0);
    const platC = res.monthly.map(m => m.platforms['PP-Ayatsil-C'] ? m.platforms['PP-Ayatsil-C'].qo : 0);
    const platD = res.monthly.map(m => m.platforms['PP-Ayatsil-D'] ? m.platforms['PP-Ayatsil-D'].qo : 0);

    this.charts['chartPlatformForecast'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'PP-Ayatsil-A', data: platA, borderColor: '#0284c7', backgroundColor: 'rgba(2, 132, 199, 0.35)', fill: true, pointRadius: 0 },
          { label: 'PP-Ayatsil-B', data: platB, borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.35)', fill: true, pointRadius: 0 },
          { label: 'PP-Ayatsil-C', data: platC, borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.35)', fill: true, pointRadius: 0 },
          { label: 'PP-Ayatsil-D', data: platD, borderColor: '#ec4899', backgroundColor: 'rgba(236, 72, 153, 0.35)', fill: true, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: true,
            ticks: {
              maxTicksLimit: 18,
              callback: (val, idx) => labels[idx] && labels[idx].endsWith('-01') ? labels[idx].substring(0, 4) : ''
            }
          },
          y: {
            stacked: true,
            title: { display: true, text: 'Producción por Plataforma (bpd)' }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        }
      }
    });
  },

  // 4. Annual Profile & Cumulative Production Bar Chart
  updateAnnualProfileChart() {
    const ctx = document.getElementById('chartAnnualProfile');
    if (!ctx) return;
    this.destroyChart('chartAnnualProfile');

    const annual = this.currentResults.annual;
    const labels = annual.map(a => a.year);

    this.charts['chartAnnualProfile'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            type: 'bar',
            label: 'Producción Anual Aceite (Np, MMbbl)',
            data: annual.map(a => a.annual_np_mmb),
            backgroundColor: '#10b981',
            borderRadius: 4,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: 'Producción Anual Agua (Wp, MMbbl)',
            data: annual.map(a => a.annual_wp_mmb),
            backgroundColor: '#3b82f6',
            borderRadius: 4,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: 'Acumulado Aceite (Np Acum, MMbbl)',
            data: annual.map(a => a.cum_np_mmb),
            borderColor: '#f59e0b',
            borderWidth: 2.5,
            pointRadius: 3,
            fill: false,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            title: { display: true, text: 'Volumen Anual (MMbbl/año)' },
            grid: { color: 'rgba(255,255,255,0.06)' }
          },
          y1: {
            position: 'right',
            title: { display: true, text: 'Recuperación Acumulada Np (MMbbl)' },
            grid: { drawOnChartArea: false }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        }
      }
    });
  },

  // 5. Active vs Closed Wells Count Timeline
  updateActiveWellsChart() {
    const ctx = document.getElementById('chartActiveWells');
    if (!ctx) return;
    this.destroyChart('chartActiveWells');

    const annual = this.currentResults.annual;
    const labels = annual.map(a => a.year);

    this.charts['chartActiveWells'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Pozos Activos en Operación',
            data: annual.map(a => a.active_wells_end),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            fill: true,
            borderWidth: 2.5,
            tension: 0.2
          },
          {
            label: 'Corte de Agua Campo (%)',
            data: annual.map(a => a.wcut_pct),
            borderColor: '#ec4899',
            borderWidth: 2,
            borderDash: [5, 5],
            fill: false,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            title: { display: true, text: 'Número de Pozos Productores Activos' },
            min: 0,
            max: 100
          },
          y1: {
            position: 'right',
            title: { display: true, text: 'Corte de Agua (% BSW)' },
            min: 0,
            max: 100,
            grid: { drawOnChartArea: false }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        }
      }
    });
  },

  // 6. Individual Well Decline & Type Curve Overlay
  updateWellDeclineChart() {
    const ctx = document.getElementById('chartWellDecline');
    if (!ctx) return;
    this.destroyChart('chartWellDecline');

    const well = this.currentResults.wells.find(w => w.id === this.selectedWellId);
    if (!well) return;

    // Update Well Header Card Info
    const setHtml = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    setHtml('wellInfoName', `${well.name} <span class="well-cat-badge">${well.category}</span>`);
    setHtml('wellInfoPlatform', well.platform);
    setHtml('wellInfoEurOil', `${well.eur_oil_mmb} MMbbl`);
    setHtml('wellInfoEurGas', `${well.eur_gas_bcf} BCF`);
    setHtml('wellInfoPeakRate', `${well.peak_rate.toLocaleString()} bpd (${well.peak_date})`);
    setHtml('wellInfoAbandon', well.abandon_date);
    setHtml('wellInfoRma', well.rma_date ? `${well.rma_date} (${well.rma_activity || 'VENTANA'})` : 'Sin RMA programada');

    const dates = this.currentResults.dates;
    const ratesQo = well.monthly.map(m => m.qo);
    const ratesQw = well.monthly.map(m => m.qw);
    const ratesQg = well.monthly.map(m => m.qg_mmcfd);
    const wcutArr = well.monthly.map(m => m.wcut_pct);

    this.charts['chartWellDecline'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [
          {
            label: 'Gasto Aceite Qo (bpd)',
            data: ratesQo,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            borderWidth: 2.5,
            pointRadius: 0,
            fill: true,
            yAxisID: 'y'
          },
          {
            label: 'Gasto Agua Qw (bpd)',
            data: ratesQw,
            borderColor: '#3b82f6',
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            yAxisID: 'y'
          },
          {
            label: 'Corte de Agua Wcut (%)',
            data: wcutArr,
            borderColor: '#ec4899',
            borderWidth: 1.5,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: false,
            yAxisID: 'y1'
          },
          {
            label: `Límite Económico (${ForecastEngine.params.economicLimit} bpd)`,
            data: dates.map(() => ForecastEngine.params.economicLimit),
            borderColor: '#ef4444',
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0,
            fill: false,
            yAxisID: 'y'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 18,
              callback: (val, idx) => dates[idx] && dates[idx].endsWith('-01') ? dates[idx].substring(0, 4) : ''
            }
          },
          y: {
            type: this.isLogScale ? 'logarithmic' : 'linear',
            title: { display: true, text: 'Gasto de Producción (bpd)' }
          },
          y1: {
            position: 'right',
            min: 0,
            max: 100,
            title: { display: true, text: 'Corte de Agua (% BSW)' },
            grid: { drawOnChartArea: false }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        }
      }
    });
  },

  // Tables Rendering
  renderAnnualTable() {
    const tbody = document.getElementById('tbodyAnnualForecast');
    if (!tbody) return;

    tbody.innerHTML = this.currentResults.annual.map(a => `
      <tr>
        <td class="sticky-col"><strong>${a.year}</strong></td>
        <td class="num">${a.avg_qo_bpd.toLocaleString()}</td>
        <td class="num">${a.avg_qg_mmcfd.toFixed(2)}</td>
        <td class="num">${a.avg_qw_bpd.toLocaleString()}</td>
        <td class="num">${a.avg_ql_bpd.toLocaleString()}</td>
        <td class="num">${a.wcut_pct.toFixed(1)}%</td>
        <td class="num">${a.gor_scf_bbl}</td>
        <td class="num">${a.annual_np_mmb.toFixed(3)}</td>
        <td class="num">${a.cum_np_mmb.toFixed(3)}</td>
        <td class="num">${a.cum_gp_bcf.toFixed(3)}</td>
        <td class="num">${a.cum_wp_mmb.toFixed(3)}</td>
        <td class="num font-semibold text-emerald">${a.active_wells_end}</td>
      </tr>
    `).join('');
  },

  renderWellsMasterTable() {
    const tbody = document.getElementById('tbodyWellsMaster');
    if (!tbody) return;

    tbody.innerHTML = this.currentResults.wells.map(w => `
      <tr>
        <td><strong>${w.id}</strong></td>
        <td>${w.name}</td>
        <td><span class="platform-badge">${w.platform}</span></td>
        <td><span class="category-badge cat-${w.category.toLowerCase().replace(/[^a-z]/g, '')}">${w.category}</span></td>
        <td class="num">${w.q_init_2027 ? Math.round(w.q_init_2027).toLocaleString() : '-'}</td>
        <td class="num">${w.peak_rate.toLocaleString()}</td>
        <td>${w.peak_date}</td>
        <td>${w.rma_date ? `<strong>${w.rma_date}</strong> <span class="text-xs text-muted">(${w.rma_activity || 'VENTANA'})</span>` : '-'}</td>
        <td class="num font-semibold text-emerald">${w.eur_oil_mmb.toFixed(3)}</td>
        <td class="num">${w.eur_gas_bcf.toFixed(3)}</td>
        <td class="num">${w.eur_water_mmb.toFixed(3)}</td>
        <td><span class="abandon-badge">${w.abandon_date}</span></td>
        <td><button class="btn-xs-action" onclick="ForecastUI.inspectWell('${w.id}')"><i class="ri-search-eye-line"></i> Analizar</button></td>
      </tr>
    `).join('');
  },

  renderMonthlyTable(page = 1, pageSize = 24) {
    const tbody = document.getElementById('tbodyMonthlyForecast');
    if (!tbody) return;

    const monthly = this.currentResults.monthly;
    const startIdx = (page - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, monthly.length);
    const pageData = monthly.slice(startIdx, endIdx);

    tbody.innerHTML = pageData.map(m => `
      <tr>
        <td class="sticky-col"><strong>${m.date}</strong></td>
        <td>${m.year}</td>
        <td>Mes ${m.month}</td>
        <td class="num font-semibold">${m.qo.toLocaleString()}</td>
        <td class="num">${m.qg.toFixed(2)}</td>
        <td class="num">${m.qw.toLocaleString()}</td>
        <td class="num">${m.ql.toLocaleString()}</td>
        <td class="num">${m.wcut_avg_pct.toFixed(1)}%</td>
        <td class="num">${m.gor_avg_scf_bbl}</td>
        <td class="num text-cyan font-semibold">${m.np_cum_mmb.toFixed(3)}</td>
        <td class="num">${m.gp_cum_bcf.toFixed(3)}</td>
        <td class="num">${m.wp_cum_mmb.toFixed(3)}</td>
        <td class="num text-emerald font-semibold">${m.active_wells}</td>
      </tr>
    `).join('');

    // Pagination info
    const pageInfo = document.getElementById('monthlyPaginationInfo');
    if (pageInfo) {
      pageInfo.textContent = `Mostrando ${startIdx + 1} a ${endIdx} de ${monthly.length} meses (2027 a 2062)`;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ForecastUI.init();
});
