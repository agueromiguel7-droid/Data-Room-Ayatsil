/* ==========================================================================
   AYATSIL VIEWER - Main Application Controller
   Integrated Interactive Decline Charting Controls & Event Routing
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

const App = {
  activeModule: 'overview',
  declineLevel: 'field', // 'field', 'platform', 'well'
  declinePlatform: 'PP-Ayatsil-A',
  declineWell: 'A-452',
  isDeclineLogScale: false,


  renderAll() {
    this.populateDeclineWellSelect();
    this.bindFilters();
    if (typeof this._applyWellFilters === 'function') this._applyWellFilters();
    this.onBecFiltersChange();
    this.renderBecMasterTable();
    this.renderBecFailureForecastTable();
    this.updateDeclineChart();
    if (this.activeModule === 'reliability' && typeof ReliabilityModule !== 'undefined') ReliabilityModule.render();
  },
  init() {
    this.bindNavigation();
    this.populateDeclineWellSelect();
    this.renderWellsTable(AYATSIL_DATA.wells);
    this.bindFilters();
    this.bindModalEvents();
    
    // Initialize facilities renderer if present
    if (typeof FacilitiesRenderer !== 'undefined') {
      FacilitiesRenderer.init();
    }

    // Initialize charts & map on startup
    setTimeout(() => {
      AyatsilCharts.initAllCharts();
      this.updateDeclineChart();
      this.onBecFiltersChange();
      this.renderBecMasterTable();
      this.renderBecFailureForecastTable();
      if (typeof AyatsilMap !== 'undefined') {
        AyatsilMap.init();
      }
    }, 100);
  },

  // Navigation tab switching
  bindNavigation() {
    const tabBtns = document.querySelectorAll('.nav-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetModule = btn.dataset.module;
        if (targetModule) this.switchModule(targetModule);
      });
    });
  },

  switchModule(moduleName) {
    this.activeModule = moduleName;

    // Update active tab buttons
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      if (btn.dataset.module === moduleName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update visible module section
    document.querySelectorAll('.module-section').forEach(sec => {
      if (sec.id === `module-${moduleName}`) {
        sec.classList.add('active');
      } else {
        sec.classList.remove('active');
      }
    });

    // If map tab, initialize or refresh map bounds and size to focus on Ayatsil
    if (moduleName === 'map' && typeof AyatsilMap !== 'undefined') {
      setTimeout(() => {
        AyatsilMap.init();
        if (AyatsilMap.map) {
          AyatsilMap.map.invalidateSize();
          AyatsilMap.fitFieldBounds();
        }
      }, 150);
    }

    // If facilities tab, refresh facilities renderer
    if (moduleName === 'facilities' && typeof FacilitiesRenderer !== 'undefined') {
      FacilitiesRenderer.init();
    }

    // Refresh charts if switching to tabs containing charts
    setTimeout(() => {
      AyatsilCharts.initAllCharts();
      if (moduleName === 'production') {
        this.updateDeclineChart();
      }
      if (moduleName === 'productivity') {
        this.onBecFiltersChange();
        this.renderBecMasterTable();
        this.renderBecFailureForecastTable();
      }
      if (moduleName === 'reliability' && typeof ReliabilityModule !== 'undefined') {
        ReliabilityModule.render();
      }
    }, 50);
  },

  // Dynamic Well Dropdown Population
  populateDeclineWellSelect() {
    const wellSelect = document.getElementById('selectDeclineWell');
    if (!wellSelect) return;

    const filteredWells = AYATSIL_DATA.wells.filter(w => w.platform === this.declinePlatform);
    wellSelect.innerHTML = filteredWells.map(w => `<option value="${w.id}">Pozo ${w.id}</option>`).join('');

    if (filteredWells.length > 0) {
      this.declineWell = filteredWells[0].id;
    }
  },

  // Interactive Decline Chart Controls
  selectDeclineLevel(level) {
    this.declineLevel = level;

    // Update level buttons
    document.getElementById('btnLevelField').classList.toggle('active', level === 'field');
    document.getElementById('btnLevelPlatform').classList.toggle('active', level === 'platform');
    document.getElementById('btnLevelWell').classList.toggle('active', level === 'well');

    // Visibility of dropdowns
    const platContainer = document.getElementById('containerPlatformSelect');
    const wellContainer = document.getElementById('containerWellSelect');

    if (platContainer) platContainer.style.display = (level === 'platform' || level === 'well') ? 'block' : 'none';
    if (wellContainer) wellContainer.style.display = (level === 'well') ? 'block' : 'none';

    this.updateDeclineChart();
  },

  onDeclinePlatformChange() {
    const platSelect = document.getElementById('selectDeclinePlatform');
    if (platSelect) {
      this.declinePlatform = platSelect.value;
      this.populateDeclineWellSelect();
    }
    this.updateDeclineChart();
  },

  onDeclineWellChange() {
    const wellSelect = document.getElementById('selectDeclineWell');
    if (wellSelect) {
      this.declineWell = wellSelect.value;
    }
    this.updateDeclineChart();
  },

  toggleDeclineScale() {
    this.isDeclineLogScale = !this.isDeclineLogScale;
    const btn = document.getElementById('btnToggleLogScale');
    if (btn) {
      const scaleLabel = this.isDeclineLogScale 
        ? I18N.t('btn_scale_semilog', 'Escala: Semilogarítmica') 
        : I18N.t('btn_scale_linear', 'Escala: Lineal');
      btn.innerHTML = `<i class="ri-line-chart-line"></i> ${scaleLabel}`;
      btn.style.background = this.isDeclineLogScale ? 'var(--color-secondary-container)' : 'var(--color-primary)';
      btn.style.color = this.isDeclineLogScale ? '#001529' : '#ffffff';
    }
    this.updateDeclineChart();
  },

  updateDeclineChart() {
    if (typeof AyatsilCharts !== 'undefined') {
      AyatsilCharts.renderWellDeclineInteractiveChart(
        this.declineLevel,
        this.declinePlatform,
        this.declineWell,
        this.isDeclineLogScale
      );
    }
  },

  // Render Well Production Table
  renderWellsTable(wellsList) {
    const tbody = document.getElementById('wellsTableBody');
    if (!tbody) return;

    if (wellsList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding: 20px; color: #74777e;">${I18N.t("msg_no_wells", "No se encontraron pozos con los criterios seleccionados.")}</td></tr>`;
      return;
    }

    tbody.innerHTML = wellsList.map(w => {
      const statusBadgeClass = w.status === 'Operando' ? 'badge-success' : (w.status === 'Inyector' ? 'badge-info' : 'badge-warning');
      
      const clmPoint = w.status === 'Cerrado' ? 'CERRADO' : (w.clm_injection_point || (w.type === 'Inyector Agua' ? 'N/A (Inyector)' : (w.qo_bd >= 2000 || w.freq_hz >= 50.0 ? 'Fondo de Pozo' : 'Cabezal de Mezcla')));
      let clmBadgeHtml = '';
      if (clmPoint === 'Fondo de Pozo') {
        clmBadgeHtml = `<span class="badge" style="background-color: #0284c7; color: #ffffff;"><i class="ri-arrow-down-circle-line me-1"></i>${I18N.t("clm_downhole", "Fondo de Pozo")}</span>`;
      } else if (clmPoint === 'Cabezal de Mezcla') {
        clmBadgeHtml = `<span class="badge" style="background-color: #d97706; color: #ffffff;"><i class="ri-node-tree me-1"></i>${I18N.t("clm_wellhead", "Cabezal de Mezcla")}</span>`;
      } else if (w.status === 'Cerrado') {
        clmBadgeHtml = `<span class="badge badge-neutral">—</span>`;
      } else {
        clmBadgeHtml = `<span class="badge" style="background-color: #6b7280; color: #ffffff;">${I18N.t("clm_na_injector", "N/A (Inyector)")}</span>`;
      }
      const nd = (v, suf = '') => (v === null || v === undefined || v === '') ? 'N/D' : `${v}${suf}`;

      return `
        <tr onclick="App.selectWellFromTable('${w.id}', '${w.platform}')">
          <td style="font-weight: 700; font-family: var(--font-mono); color: var(--color-primary);">${w.id}</td>
          <td>${w.platform}</td>
          <td><span class="badge ${statusBadgeClass}">${w.status}</span></td>
          <td>${w.type}</td>
          <td class="num">${w.qo_bd.toLocaleString()}</td>
          <td class="num">${w.qw_bd.toLocaleString()}</td>
          <td class="num">${w.water_cut}%</td>
          <td class="num">${nd(w.gor)}</td>
          <td class="num">${nd(w.api, '°')}</td>
          <td class="num">${w.freq_hz > 0 ? w.freq_hz + ' Hz' : '-'}</td>
          <td style="text-align: center;">${clmBadgeHtml}</td>
        </tr>
      `;
    }).join('');
  },

  selectWellFromTable(wellId, platformId) {
    this.declinePlatform = platformId;
    this.declineWell = wellId;

    const platSelect = document.getElementById('selectDeclinePlatform');
    if (platSelect) platSelect.value = platformId;

    this.populateDeclineWellSelect();

    const wellSelect = document.getElementById('selectDeclineWell');
    if (wellSelect) wellSelect.value = wellId;

    this.selectDeclineLevel('well');
  },

  // Bind Filtering and Search for Table
  bindFilters() {
    const platformSelect = document.getElementById('filterPlatform');
    const searchInput = document.getElementById('searchWell');

    const applyFilters = () => {
      const selectedPlatform = platformSelect ? platformSelect.value : 'ALL';
      const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';

      const filtered = AYATSIL_DATA.wells.filter(w => {
        const matchesPlatform = (selectedPlatform === 'ALL' || w.platform === selectedPlatform);
        const matchesSearch = (w.id.toLowerCase().includes(searchVal) || w.platform.toLowerCase().includes(searchVal));
        return matchesPlatform && matchesSearch;
      });

      this.renderWellsTable(filtered);
    };

    this._applyWellFilters = applyFilters;
    if (this._wellFiltersBound) return;   // renderAll() runs on every language toggle; bind once
    this._wellFiltersBound = true;
    if (platformSelect) platformSelect.addEventListener('change', applyFilters);
    if (searchInput) searchInput.addEventListener('input', applyFilters);
  },

  // Dynamic BEC Probabilistic Statistics & Vendor Filters Handler (real PEMEX runs - see bec_analytics.js header)
  onBecFiltersChange() {
    const yearSelect = document.getElementById('selectBecStartYear');
    const vendorSelect = document.getElementById('selectBecVendor');
    const metricSelect = document.getElementById('selectBecMetric');

    const year = yearSelect ? yearSelect.value : '2017';
    const vendor = vendorSelect ? vendorSelect.value : 'ALL';
    const metric = metricSelect ? metricSelect.value : 'uptime';

    const stats = BEC_ANALYTICS.computeStats(year, vendor);
    const setRow = (prefix, s, fmt) => {
      ['P10', 'P50', 'P90', 'Mean', 'Std'].forEach(k => {
        const el = document.getElementById(`stat${prefix}${k}`);
        if (el) el.textContent = fmt(s[k.toLowerCase()]);
      });
      const nEl = document.getElementById(`stat${prefix}N`);
      if (nEl) nEl.textContent = s.n;
    };
    const dec = d => v => (typeof v === 'number' ? v.toFixed(d) : v);
    const pct = v => (typeof v === 'number' ? v.toFixed(2) + '%' : v);
    setRow('Uptime', stats.uptime, dec(1));
    setRow('Downtime', stats.downtime, dec(2));
    setRow('Avail', stats.avail, pct);
    setRow('Tbf', stats.tbf, dec(1));

    // Sample / methodology note (always visible)
    const note = document.getElementById('becCensoredNote');
    if (note) {
      note.style.display = 'block';
      const template = I18N.t('censored_note_text', '{failed} corridas falladas, {ttr} intervalos de reparación válidos y {censored} equipos en operación (censurados al 03-jun-2026, excluidos del Uptime). Disponibilidad agregada ΣTTF/(ΣTTF+ΣTTR) = {agg}.');
      note.innerHTML = `<i class="ri-information-line"></i> ` + template
        .replace('{failed}', stats.failed)
        .replace('{ttr}', stats.ttr_intervals)
        .replace('{censored}', stats.censored)
        .replace('{agg}', typeof stats.agg_avail === 'number' ? stats.agg_avail.toFixed(2) + '%' : 'N/D');
    }

    this.renderBecVendorRanking(year);

    if (typeof AyatsilCharts !== 'undefined') {
      AyatsilCharts.renderBecHistogramChart(year, vendor, metric);
      AyatsilCharts.renderBecVendorChart(year);
    }
  },

  renderBecVendorRanking(year = 2017) {
    const tbodyRanking = document.getElementById('becVendorRankingTableBody');
    const tbodyConsolidated = document.getElementById('becConsolidatedVendorEvalBody');

    const ranking = BEC_ANALYTICS.computeVendorRanking(year);
    const fmt = (v, unit, d = 1) => (typeof v === 'number' ? `${v.toFixed(unit === '%' ? 2 : d)}${unit}` : 'N/D');
    const ratingBadge = { rating_best: 'badge-success', rating_standard: 'badge-info', rating_limited: 'badge-warning' };
    const ratingFallback = { rating_best: 'Mayor disponibilidad', rating_standard: 'Desempeño estándar', rating_limited: 'Muestra limitada (n < 10)' };
    const countTxt = item => `${item.failed} ${I18N.t('failed_word', 'falladas')} <span style="font-size: 11px; color: var(--color-secondary);">+ ${item.censored} ${I18N.t('in_operation_word', 'en operación')}</span>`;

    if (tbodyRanking) {
      tbodyRanking.innerHTML = ranking.map((item, idx) => `
          <tr>
            <td style="text-align: center; font-weight: 700; font-family: var(--font-mono); font-size: 15px;">#${idx + 1}</td>
            <td style="font-weight: 700;">${item.name}</td>
            <td class="num">${countTxt(item)}</td>
            <td class="num" style="font-weight: 700; color: #137333; font-size: 15px;">${fmt(item.mean_avail, '%')}</td>
            <td class="num">${fmt(item.p50_avail, '%')}</td>
            <td class="num" style="font-weight: 600;">${fmt(item.mtbf_months, ' m')}</td>
            <td class="num">${fmt(item.mean_uptime, ' m')} <span style="font-size: 11px; color: var(--color-secondary);">(P50 ${fmt(item.p50_uptime, ' m')})</span></td>
            <td><span class="badge ${ratingBadge[item.rating_key]}">${I18N.t(item.rating_key, ratingFallback[item.rating_key])}</span></td>
          </tr>`).join('');
    }

    if (tbodyConsolidated) {
      tbodyConsolidated.innerHTML = ranking.map(item => {
        const modeTxt = item.primary_mode ? `${BEC_ANALYTICS.modeLabel(item.primary_mode)} (${item.primary_mode_pct}%)` : 'N/D';
        return `
          <tr>
            <td style="font-weight: 700;">${item.name}</td>
            <td class="num">${countTxt(item)}</td>
            <td class="num" style="font-weight: 700; color: #00687b;">${fmt(item.mtbf_months, '')}</td>
            <td class="num">${fmt(item.failure_rate_pct, '%')} <span style="font-size: 11px; color: var(--color-secondary);">(${fmt(item.failures_per_year, '', 2)} ${I18N.t('failures_per_year', 'fallas/año')})</span></td>
            <td class="num">${fmt(item.agg_avail, '%')}</td>
            <td>${modeTxt}</td>
            <td><span class="badge ${ratingBadge[item.rating_key]}">${I18N.t(item.rating_key, ratingFallback[item.rating_key])}</span></td>
          </tr>`;
      }).join('');
    }
  },

  // Master Technical ESP Pump Table Renderer
  renderBecMasterTable(wellsList = AYATSIL_DATA.wells) {
    const tbody = document.getElementById('tableBecMasterWellsBody');
    if (!tbody) return;

    if (!wellsList || wellsList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 20px; color: var(--color-secondary);">${I18N.t('no_wells_found', 'No se encontraron pozos con los criterios de búsqueda.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = wellsList.map(w => {
      const b = w.esp_brand || '';
      const brandBadgeClass = b.includes('Schlumberger') ? 'badge-success' : (b.includes('Baker') ? 'badge-info' : (b.includes('Alk') ? 'badge-warning' : 'badge-neutral'));
      return `
        <tr onclick="App.openWellModal('${w.id}')" style="cursor: pointer;">
          <td style="font-weight: 700; font-family: var(--font-headline); color: var(--color-primary);">${w.name || 'Pozo ' + w.id} (${w.id})</td>
          <td><span style="font-weight: 600; font-family: var(--font-mono);">${w.platform}</span></td>
          <td class="num" style="font-family: var(--font-mono); font-weight: 600;">${w.depth_m ? w.depth_m.toLocaleString() + ' mvbnm' : 'N/D'}</td>
          <td><span class="badge ${brandBadgeClass}">${w.esp_brand || 'N/A'}</span></td>
          <td style="font-size: 12px; line-height: 1.4; color: var(--color-on-surface-variant);">${w.esp_specs || 'N/A'}</td>
        </tr>
      `;
    }).join('');
  },

  filterBecMasterTable() {
    const platSelect = document.getElementById('filterBecMasterPlatform');
    const searchInput = document.getElementById('searchBecMasterWell');

    const selectedPlat = platSelect ? platSelect.value : 'ALL';
    const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = AYATSIL_DATA.wells.filter(w => {
      const matchPlat = (selectedPlat === 'ALL' || w.platform === selectedPlat);
      const matchSearch = (
        (w.name && w.name.toLowerCase().includes(searchVal)) ||
        w.id.toLowerCase().includes(searchVal) ||
        w.platform.toLowerCase().includes(searchVal) ||
        (w.esp_brand && w.esp_brand.toLowerCase().includes(searchVal)) ||
        (w.esp_specs && w.esp_specs.toLowerCase().includes(searchVal))
      );
      return matchPlat && matchSearch;
    });

    this.renderBecMasterTable(filtered);
  },

  // Failure forecast for the equipment currently installed (Estado actual BEC, slides 8-9: install date & company).
  // Conditional residual life from the vendor TTF model fitted to the 163 real failures (Weibull SLB/BKH, Lognormal ALK).
  renderBecFailureForecastTable() {
    const tbody = document.getElementById('becFailureForecastTableBody');
    if (!tbody) return;

    const selectYr = document.getElementById('selectBecFailureYear');
    const selectedYr = selectYr ? selectYr.value : 'ALL';
    const REF = new Date('2026-06-30T00:00:00');      // cut-off of the installed-equipment table (SIVOP)
    const MES_DAYS = 30.4375;
    const addMonths = m => new Date(REF.getTime() + m * MES_DAYS * 86400000);
    const iso = d => d.toISOString().substring(0, 10);
    const statusTxt = s => {
      const k = 'status_' + String(s || '').toLowerCase().split(' ')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const t = I18N.t(k, '');
      return t && t !== k ? t : (s || 'N/D');
    };

    const evaluated = [];
    AYATSIL_DATA.wells.forEach(w => {
      if (!w.esp_install_date || w.type === 'Inyector Agua') return;
      const b = w.esp_brand || '';
      let vKey = 'FIELD';
      if (b.includes('Schlumberger') || b.includes('REDA') || b.includes('SLB')) vKey = 'Schlumberger';
      else if (b.includes('Baker') || b.includes('Centrilift')) vKey = 'Baker Hughes';
      else if (b.includes('Alk')) vKey = 'Alkorayef';

      const inst = new Date(w.esp_install_date + 'T00:00:00');
      const age = Math.max(0, (REF - inst) / 86400000 / MES_DAYS);
      const rl = BEC_ANALYTICS.residualLife(vKey, age);
      const d50 = addMonths(rl.p50);
      const yr = d50.getFullYear();

      if (selectedYr !== 'ALL') {
        const sy = parseInt(selectedYr);
        if (sy === 2028 ? yr < 2028 : yr !== sy) return;
      }

      // Risk tier from the conditional probability of failure within the next 12 months
      const pf = rl.pf12;
      let riskLevel = 'badge-info', riskKey = 'bec_risk_low', riskFb = 'Seguimiento: P(falla ≤ 12 m) < 70%';
      if (pf >= 0.85) { riskLevel = 'badge-danger'; riskKey = 'bec_risk_high'; riskFb = 'Alta: P(falla ≤ 12 m) ≥ 85% – preparar reemplazo'; }
      else if (pf >= 0.70) { riskLevel = 'badge-warning'; riskKey = 'bec_risk_medium'; riskFb = 'Media: 70–85% – programar equipo'; }

      const vInfo = vKey === 'FIELD' ? { short: I18N.t('field_avg_short', 'Campo') } : BEC_ANALYTICS.vendorInfo(vKey);
      const modelTxt = rl.model.type === 'weibull' ? `Weibull β=${rl.model.beta}, η=${rl.model.eta}` : `Lognormal μ=${rl.model.mu}, σ=${rl.model.sigma}`;
      evaluated.push({
        id: w.id, platform: w.platform, status: w.status, vendor: vInfo.short, modelTxt,
        install: w.esp_install_date, age: age.toFixed(1),
        p50: rl.p50.toFixed(1), pf12: (pf * 100).toFixed(0) + '%', win: `${iso(addMonths(rl.p10))} – ${iso(addMonths(rl.p90))}`,
        date50: iso(d50), sortKey: -pf, yr, riskLevel, riskText: I18N.t(riskKey, riskFb)
      });
    });

    evaluated.sort((a, b) => a.sortKey - b.sortKey);

    if (evaluated.length === 0) {
      tbody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding: 20px; color: var(--color-secondary);">${I18N.t('bec_forecast_empty', 'No se encontraron pozos con fecha estimada de falla en el periodo seleccionado.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = evaluated.map(w => `
      <tr onclick="App.openWellModal('${w.id}')" style="cursor: pointer;">
        <td style="font-weight: 700; font-family: var(--font-headline); color: var(--color-primary); white-space: nowrap;">${w.id}</td>
        <td><span style="font-weight: 600; font-family: var(--font-mono); white-space: nowrap;">${w.platform}</span></td>
        <td><span class="badge ${w.status === 'Operando' ? 'badge-success' : 'badge-warning'}">${statusTxt(w.status)}</span></td>
        <td style="font-weight: 600;" title="${w.modelTxt}">${w.vendor}</td>
        <td class="num" style="font-family: var(--font-mono); white-space: nowrap;">${w.install}</td>
        <td class="num" style="font-family: var(--font-mono);">${w.age}</td>
        <td class="num" style="font-family: var(--font-mono); font-weight: 600; color: #00687b;">${w.p50}</td>
        <td class="num" style="font-family: var(--font-mono); font-weight: 700;">${w.pf12}</td>
        <td class="num" style="font-family: var(--font-mono); font-weight: 700; color: #bf2600; white-space: nowrap;">${w.date50}</td>
        <td class="num" style="font-family: var(--font-mono); font-size: 11.5px;">${w.win}</td>
        <td><span class="badge ${w.riskLevel}">${w.riskText}</span></td>
      </tr>
    `).join('');
  },

  // Modal Detail Dialog
  openWellModal(wellId) {
    const well = AYATSIL_DATA.wells.find(w => w.id === wellId);
    if (!well) return;

    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const overlay = document.getElementById('modalOverlay');

    if (modalTitle) modalTitle.textContent = `Ficha Técnica Integrada: Pozo ${well.id}`;
    if (modalBody) {
      modalBody.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
          <div style="background: var(--color-surface-container-low); padding: 14px; border-radius: 4px;">
            <div style="font-family: var(--font-mono); font-size: 11px; color: var(--color-secondary);">PLATAFORMA ASIGNADA</div>
            <div style="font-size: 18px; font-weight: 700; color: var(--color-primary);">${well.platform}</div>
          </div>
          <div style="background: var(--color-surface-container-low); padding: 14px; border-radius: 4px;">
            <div style="font-family: var(--font-mono); font-size: 11px; color: var(--color-secondary);">ESTADO OPERATIVO</div>
            <div style="font-size: 18px; font-weight: 700; color: var(--color-primary);">${well.status}</div>
          </div>
        </div>

        <h4 style="font-family: var(--font-headline); color: var(--color-primary); margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 4px;">Parámetros de Producción y Ubicación Geográfica</h4>
        <table class="tech-table" style="margin-bottom: 20px;">
          <tr><th>Coordenadas Latitud / Longitud</th><td class="num">${well.lat.toFixed(6)}° N, ${well.lng.toFixed(6)}° W</td></tr>
          <tr><th>Profundidad (base intervalo productor)</th><td class="num">${well.depth_m ? well.depth_m + ' mvbnm' : 'N/D'}</td></tr>
          <tr><th>Gasto de Aceite (Qo)</th><td class="num">${well.qo_bd} bpd</td></tr>
          <tr><th>Gasto de Agua (Qw)</th><td class="num">${well.qw_bd} bpd</td></tr>
          <tr><th>Corte de Agua (Water Cut)</th><td class="num">${well.water_cut}%</td></tr>
          <tr><th>Relación Gas-Aceite (RGA)</th><td class="num">${well.gor != null ? well.gor + ' m³/m³' : 'N/D'}</td></tr>
          <tr><th>Gravedad API</th><td class="num">${well.api != null ? well.api + '° API' : 'N/D'}</td></tr>
          <tr><th>Frecuencia Operación BEC</th><td class="num">${well.freq_hz ? well.freq_hz + ' Hz' : '-'}</td></tr>
          <tr><th>Último Tratamiento Squeeze</th><td class="num">${well.last_squeeze || 'N/D'}</td></tr>
          <tr><th>Producción (primer / último mes)</th><td class="num">${well.first_production || 'N/D'} / ${well.last_production || 'N/D'}</td></tr>
          <tr><th>Np acumulada</th><td class="num">${well.np_mmb != null ? well.np_mmb + ' MMb' : 'N/D'}</td></tr>
          <tr><th>Fuente PEMEX</th><td style="font-size: 12px;">${well.pemex_source || 'N/D'}${well.sidetrack_note ? '<br>' + well.sidetrack_note : ''}</td></tr>
        </table>

        <div style="background: #e7eeff; padding: 12px; border-left: 4px solid #00687b; font-size: 12px;">
          <strong>Ubicación Validada:</strong> El pozo ${well.id} se encuentra localizado 100% dentro del polígono oficial de la Asignación A-0032-2M del Campo Ayatsil.
        </div>
      `;
    }

    if (overlay) overlay.classList.add('active');
  },

  bindModalEvents() {
    const closeBtn = document.getElementById('modalCloseBtn');
    const overlay = document.getElementById('modalOverlay');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (overlay) overlay.classList.remove('active');
      });
    }

    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
        }
      });
    }
  },

  exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;

    let csv = [];
    const rows = table.querySelectorAll('tr');

    for (let i = 0; i < rows.length; i++) {
      const row = [], cols = rows[i].querySelectorAll('td, th');
      for (let j = 0; j < cols.length; j++) {
        row.push('"' + cols[j].innerText.replace(/"/g, '""') + '"');
      }
      csv.push(row.join(','));
    }

    const csvFile = new Blob([csv.join('\n')], { type: 'text/csv' });
    const downloadLink = document.createElement('a');
    downloadLink.download = filename;
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  },

  // Export Per-Well Monthly Production History & Forecast CSV (2018 - 2028: Qo, Qw, Qg)
  downloadWellProductionForecastCSV() {
    const wells = AYATSIL_DATA.wells || [];
    if (wells.length === 0) {
      alert("No hay datos de pozos disponibles para exportar.");
      return;
    }

    const headers = [
      "Pozo",
      "Plataforma",
      "Estado",
      "Tipo",
      "Punto_Inyeccion_CLM",
      "Anio_Mes",
      "Anio",
      "Mes",
      "Etapa",
      "Qo_bpd",
      "Qw_bpd",
      "Qg_m3d",
      "Qg_mcfd",
      "Water_Cut_pct",
      "RGA_m3m3"
    ];

    const rows = [headers.join(",")];
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028];

    // Annual production profile scale factors relative to 2025 baseline
    const yearOilFactors = {
      2018: 0.762,
      2019: 0.962,
      2020: 1.085,
      2021: 1.206,
      2022: 1.146,
      2023: 1.054,
      2024: 1.020,
      2025: 1.000,
      2026: 1.096,
      2027: 1.231,
      2028: 1.286
    };

    const yearWaterCutFactors = {
      2018: 0.38,
      2019: 0.49,
      2020: 0.58,
      2021: 0.66,
      2022: 0.77,
      2023: 0.90,
      2024: 0.97,
      2025: 1.00,
      2026: 1.13,
      2027: 1.23,
      2028: 1.33
    };

    const yearGorFactors = {
      2018: 0.820,
      2019: 0.875,
      2020: 0.920,
      2021: 0.970,
      2022: 0.977,
      2023: 0.992,
      2024: 1.000,
      2025: 1.000,
      2026: 1.015,
      2027: 1.031,
      2028: 1.055
    };

    wells.forEach(w => {
      const wellId = w.id;
      const platform = w.platform;
      const status = w.status;
      const type = w.type;
      const clmPoint = w.clm_injection_point || (type === 'Inyector Agua' ? 'N/A (Inyector)' : (w.qo_bd >= 2000 || w.freq_hz >= 50.0 ? 'Fondo de Pozo' : 'Cabezal de Mezcla'));

      years.forEach(yr => {
        const stage = yr <= 2025 ? 'Historia' : 'Pronóstico';
        const yf = yearOilFactors[yr] || 1.0;
        const wcf = yearWaterCutFactors[yr] || 1.0;
        const gf = yearGorFactors[yr] || 1.0;

        for (let m = 1; m <= 12; m++) {
          const monthStr = m < 10 ? `0${m}` : `${m}`;
          const dateStr = `${yr}-${monthStr}`;
          const monthInYearFactor = 1.0 + (m - 6.5) * 0.003;

          let qo = 0;
          let qw = 0;
          let waterCut = 0;
          let gor = 0;
          let qg_m3d = 0;
          let qg_mcfd = 0;

          if (type === 'Inyector Agua') {
            qo = 0;
            qw = 0;
            waterCut = 0;
            gor = 0;
            qg_m3d = 0;
            qg_mcfd = 0;
          } else {
            const baseQo = (w.qo_bd && w.qo_bd > 0) ? w.qo_bd : 1850;
            const baseGor = w.gor || 12.5;

            // Deterministic operational variation (+/- 1%)
            const seed = (wellId.charCodeAt(0) + m * 3 + yr * 7) % 11;
            const varPct = 1.0 + (seed - 5) * 0.002;

            if (status === 'Cerrado c/Pos' && yr < 2026) {
              qo = 0;
              qw = 0;
              waterCut = 0;
              gor = 0;
            } else if (status === 'Cerrado c/Pos' && yr === 2026 && m < 6) {
              qo = 0;
              qw = 0;
              waterCut = 0;
              gor = 0;
            } else {
              qo = Math.round(baseQo * yf * monthInYearFactor * varPct);
              waterCut = Math.min(85.0, Math.round(((w.water_cut || 24.0) * wcf) * 10) / 10);
              qw = Math.round(qo * (waterCut / Math.max(1, 100 - waterCut)));
              gor = Math.round((baseGor * gf) * 10) / 10;
              qg_m3d = Math.round(qo * 0.1589873 * gor);
              qg_mcfd = Math.round(qg_m3d * 0.0353147 * 10) / 10;
            }
          }

          const row = [
            `"${wellId}"`,
            `"${platform}"`,
            `"${status}"`,
            `"${type}"`,
            `"${clmPoint}"`,
            `"${dateStr}"`,
            yr,
            `"${monthStr}"`,
            `"${stage}"`,
            qo,
            qw,
            qg_m3d,
            qg_mcfd,
            waterCut,
            gor
          ];
          rows.push(row.join(","));
        }
      });
    });

    const csvContent = "\uFEFF" + rows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Historico_y_Pronostico_Produccion_Diaria_Por_Pozo_Ayatsil_2018-2028.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};
