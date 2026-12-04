/* ==========================================================================
   AYATSIL FORECASTING & DECLINE SIMULATION ENGINE (2027 - 2062)
   Advanced Arps Modified Hyperbolic Solver, Multi-Fluid & RMA Modeling
   ========================================================================== */

const ForecastEngine = {
  // Current Simulation Configuration & Parameters
  params: {
    startYear: 2027,
    endYear: 2062,
    economicLimit: 100.0,      // bpd minimum cutoff
    baseDi: 0.22,              // Base annual decline for existing wells (22%)
    baseB: 0.50,               // Base Arps hyperbolic exponent
    baseDterm: 0.08,           // Base terminal exponential decline (8%)
    pytQi: 5000.0,             // New well initial rate (P&T, bpd)
    pytDi: 0.28,               // New well initial decline (28%)
    pytB: 0.55,                // New well Arps exponent
    pytDterm: 0.08,            // New well terminal decline (8%)
    rmaQi: 3200.0,             // RMA initial rate (bpd)
    rmaDi: 0.35,               // RMA initial decline (35%)
    rmaB: 0.45,                // RMA Arps exponent
    rmaDterm: 0.10,            // RMA terminal decline (10%)
    gorScfBbl: 249.5,          // Relación Gas-Aceite (scf/bbl) ~ 44.4 m3/m3
    gorM3M3: 44.4,             // RGA en m3/m3
    wcutFactor: 1.0,           // Water cut growth multiplier
    existingScale: 1.0         // Multiplier for existing well base rates
  },

  // Stored Simulation Results
  results: null,
  baselineResults: null,

  // Generate complete list of monthly date strings from startYear to endYear
  getDates() {
    const dates = [];
    for (let y = this.params.startYear; y <= this.params.endYear; y++) {
      for (let m = 1; m <= 12; m++) {
        const mm = m < 10 ? '0' + m : '' + m;
        dates.push(`${y}-${mm}`);
      }
    }
    return dates;
  },

  // Calculate Arps Modified Hyperbolic Rate at month t
  calculateArpsRate(qi, Di_annual, b, Dterm_annual, tMonth) {
    if (qi <= 0 || tMonth < 0) return 0;
    
    const Di_m = Di_annual / 12.0;
    const Dterm_m = Dterm_annual / 12.0;
    
    let t_switch = 0;
    let q_switch = qi;

    if (b > 0 && Di_m > Dterm_m) {
      t_switch = (Di_m - Dterm_m) / (b * Di_m * Dterm_m);
      q_switch = qi / Math.pow(1.0 + b * Di_m * t_switch, 1.0 / b);
    }

    if (tMonth <= t_switch) {
      return qi / Math.pow(1.0 + b * Di_m * tMonth, 1.0 / b);
    } else {
      const dt = tMonth - t_switch;
      return q_switch * Math.exp(-Dterm_m * dt);
    }
  },

  // Interpolate Water Cut from Type Well profiles or logarithmic growth
  getWaterCut(type, tMonth, customInit = null) {
    const p = this.params;
    const wf = p.wcutFactor;
    
    if (type === 'pyt') {
      const prof = AYATSIL_FORECAST_DATA.type_well_pyt.water_cut_profile;
      const yr = Math.floor(tMonth / 12);
      if (yr < prof.length) {
        const yFrac = (tMonth % 12) / 12.0;
        const cur = prof[yr] / 100.0;
        const nxt = yr + 1 < prof.length ? prof[yr + 1] / 100.0 : cur;
        const val = cur + (nxt - cur) * yFrac;
        return Math.min(0.85, val * wf);
      }
      return Math.min(0.85, 0.715 * wf);
    } else if (type === 'rma') {
      const prof = AYATSIL_FORECAST_DATA.type_well_rma.water_cut_profile;
      const yr = Math.floor(tMonth / 12);
      if (yr < prof.length) {
        const yFrac = (tMonth % 12) / 12.0;
        const cur = prof[yr] / 100.0;
        const nxt = yr + 1 < prof.length ? prof[yr + 1] / 100.0 : cur;
        const val = cur + (nxt - cur) * yFrac;
        return Math.min(0.88, val * wf);
      }
      return Math.min(0.88, 0.755 * wf);
    } else {
      // Existing wells: initial wcut around 25-35%, climbs toward 82%
      const initW = customInit !== null ? customInit : 0.28;
      const maxW = 0.82;
      const progress = 1.0 - Math.exp(-tMonth / (48.0 / wf));
      return Math.min(maxW, initW + (maxW - initW) * progress);
    }
  },

  // Main Comprehensive Simulation Runner
  runSimulation(customParams = {}) {
    Object.assign(this.params, customParams);
    const p = this.params;
    const dates = this.getDates();
    const nMonths = dates.length;

    // Build RMA lookup for existing wells
    const rmaExistingMap = {};
    AYATSIL_FORECAST_DATA.rma_schedule.forEach(item => {
      if (item.target_well && !item.target_well.startsWith('RMA-')) {
        rmaExistingMap[item.target_well] = item;
      }
    });

    const wellsSimulation = [];
    const monthlyFieldTotals = dates.map(d => ({
      date: d,
      year: parseInt(d.split('-')[0]),
      month: parseInt(d.split('-')[1]),
      qo: 0,
      qg: 0,
      qw: 0,
      ql: 0,
      active_wells: 0,
      closed_wells: 0,
      np_cum_mmb: 0,
      gp_cum_bcf: 0,
      wp_cum_mmb: 0,
      platforms: {
        'PP-Ayatsil-A': { qo: 0, qg: 0, qw: 0, active: 0 },
        'PP-Ayatsil-B': { qo: 0, qg: 0, qw: 0, active: 0 },
        'PP-Ayatsil-C': { qo: 0, qg: 0, qw: 0, active: 0 },
        'PP-Ayatsil-D': { qo: 0, qg: 0, qw: 0, active: 0 }
      },
      streams: {
        'base_existing': { qo: 0, qg: 0, qw: 0, active: 0 },
        'new_drilling': { qo: 0, qg: 0, qw: 0, active: 0 },
        'rma_interventions': { qo: 0, qg: 0, qw: 0, active: 0 }
      }
    }));

    // 1. Simulate Existing Wells (PEMEX SIVOP set, one platform per well)
    AYATSIL_FORECAST_DATA.existing_wells.forEach(well => {
      const q_start = (well.q_2027_01 || 0) * p.existingScale;
      const rmaEvent = rmaExistingMap[well.id];
      const rmaDate = rmaEvent ? rmaEvent.date : null;

      const wellRates = [];
      let np_cum = 0;
      let gp_cum = 0;
      let wp_cum = 0;
      let t_since_rma = null;
      let is_closed = false;
      let peak_rate = 0;
      let peak_date = dates[0];
      let abandon_date = null;

      dates.forEach((d, m_idx) => {
        let qo = 0;
        let wcut = 0;
        let streamType = 'base_existing';

        if (rmaDate && d >= rmaDate) {
          streamType = 'rma_interventions';
          if (t_since_rma === null) t_since_rma = 0;
          else t_since_rma++;

          qo = this.calculateArpsRate(p.rmaQi, p.rmaDi, p.rmaB, p.rmaDterm, t_since_rma);
          wcut = this.getWaterCut('rma', t_since_rma);
        } else {
          streamType = 'base_existing';
          if (q_start > 0) {
            qo = this.calculateArpsRate(q_start, p.baseDi, p.baseB, p.baseDterm, m_idx);
            wcut = this.getWaterCut('existing', m_idx);
          } else {
            qo = 0;
            wcut = 0.5;
          }
        }

        // Apply Economic Limit
        if (qo < p.economicLimit) {
          qo = 0;
          if (!is_closed && (q_start > 0 || (rmaDate && d >= rmaDate))) {
            is_closed = true;
            if (!abandon_date) abandon_date = d;
          }
        } else {
          if (qo > peak_rate) {
            peak_rate = qo;
            peak_date = d;
          }
        }

        const qw = qo > 0 ? qo * (wcut / (1.0 - wcut)) : 0;
        const ql = qo + qw;
        const qg_mmcfd = qo > 0 ? (qo * p.gorScfBbl) / 1e6 : 0;
        const qg_mm3d = qo > 0 ? (qo * p.gorM3M3) / 1e3 : 0;

        // Cumulative integration (30.4375 days/month average)
        const daysInMonth = 30.4375;
        const np_month = (qo * daysInMonth) / 1e6; // MMbbl
        const gp_month = (qg_mmcfd * daysInMonth) / 1e3; // BCF (MMMpc)
        const wp_month = (qw * daysInMonth) / 1e6; // MMbbl

        np_cum += np_month;
        gp_cum += gp_month;
        wp_cum += wp_month;

        const rateObj = {
          date: d,
          qo: Math.round(qo),
          qw: Math.round(qw),
          ql: Math.round(ql),
          qg_mmcfd: parseFloat(qg_mmcfd.toFixed(3)),
          qg_mm3d: parseFloat(qg_mm3d.toFixed(3)),
          wcut_pct: parseFloat((wcut * 100).toFixed(1)),
          gor_scf_bbl: p.gorScfBbl,
          np_cum_mmb: parseFloat(np_cum.toFixed(4)),
          gp_cum_bcf: parseFloat(gp_cum.toFixed(4)),
          wp_cum_mmb: parseFloat(wp_cum.toFixed(4)),
          status: qo >= p.economicLimit ? 'Operando' : (q_start > 0 || (rmaDate && d >= rmaDate) ? 'Cerrado' : 'Inactivo'),
          stream: streamType
        };
        wellRates.push(rateObj);

        // Add to monthly field totals
        const ft = monthlyFieldTotals[m_idx];
        ft.qo += rateObj.qo;
        ft.qw += rateObj.qw;
        ft.ql += rateObj.ql;
        ft.qg += rateObj.qg_mmcfd;
        if (rateObj.qo >= p.economicLimit) {
          ft.active_wells += 1;
        } else if (q_start > 0) {
          ft.closed_wells += 1;
        }

        // Platform breakdown
        const plat = ft.platforms[well.platform];
        if (plat) {
          plat.qo += rateObj.qo;
          plat.qw += rateObj.qw;
          plat.qg += rateObj.qg_mmcfd;
          if (rateObj.qo >= p.economicLimit) plat.active += 1;
        }

        // Stream breakdown
        const st = ft.streams[streamType];
        if (st) {
          st.qo += rateObj.qo;
          st.qw += rateObj.qw;
          st.qg += rateObj.qg_mmcfd;
          if (rateObj.qo >= p.economicLimit) st.active += 1;
        }
      });

      wellsSimulation.push({
        id: well.id,
        name: well.name,
        platform: well.platform,
        category: 'Existente',
        q_init_2027: q_start,
        rma_date: rmaDate,
        rma_activity: rmaEvent ? rmaEvent.activity : null,
        peak_rate: Math.round(peak_rate),
        peak_date: peak_date,
        abandon_date: abandon_date || 'Post-2062',
        eur_oil_mmb: parseFloat(np_cum.toFixed(3)),
        eur_gas_bcf: parseFloat(gp_cum.toFixed(3)),
        eur_water_mmb: parseFloat(wp_cum.toFixed(3)),
        monthly: wellRates
      });
    });

    // 2. Simulate 9 New Drilling Wells (P&T)
    AYATSIL_FORECAST_DATA.drilling_schedule.forEach(newWell => {
      const wellRates = [];
      let np_cum = 0;
      let gp_cum = 0;
      let wp_cum = 0;
      let t_since_start = null;
      let is_closed = false;
      let peak_rate = 0;
      let peak_date = newWell.start_date;
      let abandon_date = null;

      dates.forEach((d, m_idx) => {
        let qo = 0;
        let wcut = 0;

        if (d >= newWell.start_date) {
          if (t_since_start === null) t_since_start = 0;
          else t_since_start++;

          qo = this.calculateArpsRate(p.pytQi, p.pytDi, p.pytB, p.pytDterm, t_since_start);
          wcut = this.getWaterCut('pyt', t_since_start);
        } else {
          qo = 0;
          wcut = 0.05;
        }

        // Apply Economic Limit
        if (qo < p.economicLimit) {
          qo = 0;
          if (t_since_start !== null && !is_closed) {
            is_closed = true;
            if (!abandon_date) abandon_date = d;
          }
        } else {
          if (qo > peak_rate) {
            peak_rate = qo;
            peak_date = d;
          }
        }

        const qw = qo > 0 ? qo * (wcut / (1.0 - wcut)) : 0;
        const ql = qo + qw;
        const qg_mmcfd = qo > 0 ? (qo * p.gorScfBbl) / 1e6 : 0;
        const qg_mm3d = qo > 0 ? (qo * p.gorM3M3) / 1e3 : 0;

        const daysInMonth = 30.4375;
        const np_month = (qo * daysInMonth) / 1e6;
        const gp_month = (qg_mmcfd * daysInMonth) / 1e3;
        const wp_month = (qw * daysInMonth) / 1e6;

        np_cum += np_month;
        gp_cum += gp_month;
        wp_cum += wp_month;

        const rateObj = {
          date: d,
          qo: Math.round(qo),
          qw: Math.round(qw),
          ql: Math.round(ql),
          qg_mmcfd: parseFloat(qg_mmcfd.toFixed(3)),
          qg_mm3d: parseFloat(qg_mm3d.toFixed(3)),
          wcut_pct: parseFloat((wcut * 100).toFixed(1)),
          gor_scf_bbl: p.gorScfBbl,
          np_cum_mmb: parseFloat(np_cum.toFixed(4)),
          gp_cum_bcf: parseFloat(gp_cum.toFixed(4)),
          wp_cum_mmb: parseFloat(wp_cum.toFixed(4)),
          status: qo >= p.economicLimit ? 'Operando' : (t_since_start !== null ? 'Cerrado' : 'Futuro'),
          stream: 'new_drilling'
        };
        wellRates.push(rateObj);

        // Monthly Field Totals
        const ft = monthlyFieldTotals[m_idx];
        ft.qo += rateObj.qo;
        ft.qw += rateObj.qw;
        ft.ql += rateObj.ql;
        ft.qg += rateObj.qg_mmcfd;
        if (rateObj.qo >= p.economicLimit) {
          ft.active_wells += 1;
        } else if (t_since_start !== null) {
          ft.closed_wells += 1;
        }

        // Platform breakdown
        const plat = ft.platforms[newWell.platform];
        if (plat) {
          plat.qo += rateObj.qo;
          plat.qw += rateObj.qw;
          plat.qg += rateObj.qg_mmcfd;
          if (rateObj.qo >= p.economicLimit) plat.active += 1;
        }

        // Stream breakdown
        const st = ft.streams['new_drilling'];
        if (st) {
          st.qo += rateObj.qo;
          st.qw += rateObj.qw;
          st.qg += rateObj.qg_mmcfd;
          if (rateObj.qo >= p.economicLimit) st.active += 1;
        }
      });

      wellsSimulation.push({
        id: newWell.id,
        name: `${newWell.name} (P&T)`,
        platform: newWell.platform,
        category: 'Nuevo Perforación',
        q_init_2027: p.pytQi,
        start_date: newWell.start_date,
        target: newWell.target,
        peak_rate: Math.round(peak_rate),
        peak_date: peak_date,
        abandon_date: abandon_date || 'Post-2062',
        eur_oil_mmb: parseFloat(np_cum.toFixed(3)),
        eur_gas_bcf: parseFloat(gp_cum.toFixed(3)),
        eur_water_mmb: parseFloat(wp_cum.toFixed(3)),
        monthly: wellRates
      });
    });

    // 3. Simulate Standalone RMA Interventions (RMA-01 to RMA-07 + unlinked RMAs)
    AYATSIL_FORECAST_DATA.rma_schedule.forEach(rmaItem => {
      // If it is a generic RMA or not already bound to existing wells directly
      if (rmaItem.target_well.startsWith('RMA-') || !AYATSIL_FORECAST_DATA.existing_wells.some(ew => ew.id === rmaItem.target_well)) {
        const wellRates = [];
        let np_cum = 0;
        let gp_cum = 0;
        let wp_cum = 0;
        let t_since_rma = null;
        let is_closed = false;
        let peak_rate = 0;
        let peak_date = rmaItem.date;
        let abandon_date = null;

        dates.forEach((d, m_idx) => {
          let qo = 0;
          let wcut = 0;

          if (d >= rmaItem.date) {
            if (t_since_rma === null) t_since_rma = 0;
            else t_since_rma++;

            qo = this.calculateArpsRate(p.rmaQi, p.rmaDi, p.rmaB, p.rmaDterm, t_since_rma);
            wcut = this.getWaterCut('rma', t_since_rma);
          } else {
            qo = 0;
            wcut = 0.25;
          }

          if (qo < p.economicLimit) {
            qo = 0;
            if (t_since_rma !== null && !is_closed) {
              is_closed = true;
              if (!abandon_date) abandon_date = d;
            }
          } else {
            if (qo > peak_rate) {
              peak_rate = qo;
              peak_date = d;
            }
          }

          const qw = qo > 0 ? qo * (wcut / (1.0 - wcut)) : 0;
          const ql = qo + qw;
          const qg_mmcfd = qo > 0 ? (qo * p.gorScfBbl) / 1e6 : 0;
          const qg_mm3d = qo > 0 ? (qo * p.gorM3M3) / 1e3 : 0;

          const daysInMonth = 30.4375;
          const np_month = (qo * daysInMonth) / 1e6;
          const gp_month = (qg_mmcfd * daysInMonth) / 1e3;
          const wp_month = (qw * daysInMonth) / 1e6;

          np_cum += np_month;
          gp_cum += gp_month;
          wp_cum += wp_month;

          const rateObj = {
            date: d,
            qo: Math.round(qo),
            qw: Math.round(qw),
            ql: Math.round(ql),
            qg_mmcfd: parseFloat(qg_mmcfd.toFixed(3)),
            qg_mm3d: parseFloat(qg_mm3d.toFixed(3)),
            wcut_pct: parseFloat((wcut * 100).toFixed(1)),
            gor_scf_bbl: p.gorScfBbl,
            np_cum_mmb: parseFloat(np_cum.toFixed(4)),
            gp_cum_bcf: parseFloat(gp_cum.toFixed(4)),
            wp_cum_mmb: parseFloat(wp_cum.toFixed(4)),
            status: qo >= p.economicLimit ? 'Operando' : (t_since_rma !== null ? 'Cerrado' : 'Futuro'),
            stream: 'rma_interventions'
          };
          wellRates.push(rateObj);

          // Monthly Field Totals
          const ft = monthlyFieldTotals[m_idx];
          ft.qo += rateObj.qo;
          ft.qw += rateObj.qw;
          ft.ql += rateObj.ql;
          ft.qg += rateObj.qg_mmcfd;
          if (rateObj.qo >= p.economicLimit) {
            ft.active_wells += 1;
          } else if (t_since_rma !== null) {
            ft.closed_wells += 1;
          }

          // Platform breakdown
          const plat = ft.platforms[rmaItem.platform];
          if (plat) {
            plat.qo += rateObj.qo;
            plat.qw += rateObj.qw;
            plat.qg += rateObj.qg_mmcfd;
            if (rateObj.qo >= p.economicLimit) plat.active += 1;
          }

          // Stream breakdown
          const st = ft.streams['rma_interventions'];
          if (st) {
            st.qo += rateObj.qo;
            st.qw += rateObj.qw;
            st.qg += rateObj.qg_mmcfd;
            if (rateObj.qo >= p.economicLimit) st.active += 1;
          }
        });

        wellsSimulation.push({
          id: rmaItem.id,
          name: `${rmaItem.name} (${rmaItem.activity})`,
          platform: rmaItem.platform,
          category: 'RMA Intervención',
          q_init_2027: p.rmaQi,
          start_date: rmaItem.date,
          activity: rmaItem.activity,
          peak_rate: Math.round(peak_rate),
          peak_date: peak_date,
          abandon_date: abandon_date || 'Post-2062',
          eur_oil_mmb: parseFloat(np_cum.toFixed(3)),
          eur_gas_bcf: parseFloat(gp_cum.toFixed(3)),
          eur_water_mmb: parseFloat(wp_cum.toFixed(3)),
          monthly: wellRates
        });
      }
    });

    // Compute Running Cumulative Totals for Field
    let field_np_cum = 0;
    let field_gp_cum = 0;
    let field_wp_cum = 0;

    monthlyFieldTotals.forEach(ft => {
      const days = 30.4375;
      field_np_cum += (ft.qo * days) / 1e6;
      field_gp_cum += (ft.qg * days) / 1e3;
      field_wp_cum += (ft.qw * days) / 1e6;

      ft.np_cum_mmb = parseFloat(field_np_cum.toFixed(3));
      ft.gp_cum_bcf = parseFloat(field_gp_cum.toFixed(3));
      ft.wp_cum_mmb = parseFloat(field_wp_cum.toFixed(3));
      ft.wcut_avg_pct = ft.ql > 0 ? parseFloat(((ft.qw / ft.ql) * 100).toFixed(1)) : 0;
      ft.gor_avg_scf_bbl = ft.qo > 0 ? Math.round((ft.qg * 1e6) / ft.qo) : p.gorScfBbl;
    });

    // Annual Summary Rollup (2027 - 2062)
    const annualSummary = [];
    for (let y = p.startYear; y <= p.endYear; y++) {
      const yearMonths = monthlyFieldTotals.filter(m => m.year === y);
      const avgQo = Math.round(yearMonths.reduce((acc, v) => acc + v.qo, 0) / yearMonths.length);
      const avgQw = Math.round(yearMonths.reduce((acc, v) => acc + v.qw, 0) / yearMonths.length);
      const avgQl = Math.round(yearMonths.reduce((acc, v) => acc + v.ql, 0) / yearMonths.length);
      const avgQg = parseFloat((yearMonths.reduce((acc, v) => acc + v.qg, 0) / yearMonths.length).toFixed(2));
      const endMonth = yearMonths[yearMonths.length - 1];
      const startMonth = yearMonths[0];
      const yearNp = parseFloat(((avgQo * 365.25) / 1e6).toFixed(3));
      const yearGp = parseFloat(((avgQg * 365.25) / 1e3).toFixed(3));
      const yearWp = parseFloat(((avgQw * 365.25) / 1e6).toFixed(3));

      annualSummary.push({
        year: y,
        avg_qo_bpd: avgQo,
        avg_qw_bpd: avgQw,
        avg_ql_bpd: avgQl,
        avg_qg_mmcfd: avgQg,
        wcut_pct: avgQl > 0 ? parseFloat(((avgQw / avgQl) * 100).toFixed(1)) : 0,
        gor_scf_bbl: avgQo > 0 ? Math.round((avgQg * 1e6) / avgQo) : p.gorScfBbl,
        annual_np_mmb: yearNp,
        annual_gp_bcf: yearGp,
        annual_wp_mmb: yearWp,
        cum_np_mmb: endMonth.np_cum_mmb,
        cum_gp_bcf: endMonth.gp_cum_bcf,
        cum_wp_mmb: endMonth.wp_cum_mmb,
        active_wells_start: startMonth.active_wells,
        active_wells_end: endMonth.active_wells
      });
    }

    // Stream & Platform Totals Summary
    const finalMonth = monthlyFieldTotals[monthlyFieldTotals.length - 1];

    const streamsSummary = {
      base_existing: {
        eur_oil_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'Existente').reduce((a, b) => a + b.eur_oil_mmb, 0).toFixed(3)),
        eur_gas_bcf: parseFloat(wellsSimulation.filter(w => w.category === 'Existente').reduce((a, b) => a + b.eur_gas_bcf, 0).toFixed(3)),
        eur_water_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'Existente').reduce((a, b) => a + b.eur_water_mmb, 0).toFixed(3)),
        wells_count: 73
      },
      new_drilling: {
        eur_oil_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'Nuevo Perforación').reduce((a, b) => a + b.eur_oil_mmb, 0).toFixed(3)),
        eur_gas_bcf: parseFloat(wellsSimulation.filter(w => w.category === 'Nuevo Perforación').reduce((a, b) => a + b.eur_gas_bcf, 0).toFixed(3)),
        eur_water_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'Nuevo Perforación').reduce((a, b) => a + b.eur_water_mmb, 0).toFixed(3)),
        wells_count: 9
      },
      rma_interventions: {
        eur_oil_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'RMA Intervención').reduce((a, b) => a + b.eur_oil_mmb, 0).toFixed(3)),
        eur_gas_bcf: parseFloat(wellsSimulation.filter(w => w.category === 'RMA Intervención').reduce((a, b) => a + b.eur_gas_bcf, 0).toFixed(3)),
        eur_water_mmb: parseFloat(wellsSimulation.filter(w => w.category === 'RMA Intervención').reduce((a, b) => a + b.eur_water_mmb, 0).toFixed(3)),
        wells_count: 18
      }
    };

    // Find peak field production
    let peakFieldQo = 0;
    let peakFieldDate = dates[0];
    monthlyFieldTotals.forEach(m => {
      if (m.qo > peakFieldQo) {
        peakFieldQo = m.qo;
        peakFieldDate = m.date;
      }
    });

    this.results = {
      dates: dates,
      monthly: monthlyFieldTotals,
      annual: annualSummary,
      wells: wellsSimulation,
      streamsSummary: streamsSummary,
      kpis: {
        total_eur_oil_mmb: finalMonth.np_cum_mmb,
        total_eur_gas_bcf: finalMonth.gp_cum_bcf,
        total_eur_water_mmb: finalMonth.wp_cum_mmb,
        peak_qo_bpd: peakFieldQo,
        peak_date: peakFieldDate,
        initial_active_wells: monthlyFieldTotals[0].active_wells,
        final_active_wells: finalMonth.active_wells,
        total_drilled_wells: 9,
        total_rma_events: 18,
        total_well_streams: wellsSimulation.length,
        economic_limit_bpd: p.economicLimit
      }
    };

    if (!this.baselineResults) {
      this.baselineResults = JSON.parse(JSON.stringify(this.results));
    }

    return this.results;
  },

  // Export functions
  exportMonthlyCSV(selectedFilter = 'ALL') {
    if (!this.results) this.runSimulation();
    const headers = ['Fecha', 'Anio', 'Mes', 'Qo_Aceite_bpd', 'Qw_Agua_bpd', 'Ql_Liquido_bpd', 'Qg_Gas_MMcfd', 'Qg_Gas_Mm3d', 'Corte_Agua_Pct', 'RGA_scf_bbl', 'Np_Acum_MMbbl', 'Gp_Acum_BCF', 'Wp_Acum_MMbbl', 'Pozos_Activos'];
    const rows = [headers.join(',')];

    this.results.monthly.forEach(m => {
      rows.push([
        m.date,
        m.year,
        m.month,
        m.qo,
        m.qw,
        m.ql,
        m.qg,
        (m.qg * 28.3168).toFixed(2),
        m.wcut_avg_pct,
        m.gor_avg_scf_bbl,
        m.np_cum_mmb,
        m.gp_cum_bcf,
        m.wp_cum_mmb,
        m.active_wells
      ].join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `Ayatsil_Pronostico_Mensual_2027_2062_${selectedFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  exportAnnualCSV() {
    if (!this.results) this.runSimulation();
    const headers = ['Anio', 'Qo_Promedio_bpd', 'Qw_Promedio_bpd', 'Ql_Promedio_bpd', 'Qg_Promedio_MMcfd', 'Corte_Agua_Pct', 'RGA_scf_bbl', 'Np_Anual_MMbbl', 'Gp_Anual_BCF', 'Wp_Anual_MMbbl', 'Np_Acum_MMbbl', 'Gp_Acum_BCF', 'Wp_Acum_MMbbl', 'Pozos_Inicio', 'Pozos_Fin'];
    const rows = [headers.join(',')];

    this.results.annual.forEach(a => {
      rows.push([
        a.year,
        a.avg_qo_bpd,
        a.avg_qw_bpd,
        a.avg_ql_bpd,
        a.avg_qg_mmcfd,
        a.wcut_pct,
        a.gor_scf_bbl,
        a.annual_np_mmb,
        a.annual_gp_bcf,
        a.annual_wp_mmb,
        a.cum_np_mmb,
        a.cum_gp_bcf,
        a.cum_wp_mmb,
        a.active_wells_start,
        a.active_wells_end
      ].join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', 'Ayatsil_Pronostico_Anual_2027_2062.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  exportWellsMasterCSV() {
    if (!this.results) this.runSimulation();
    const headers = ['ID_Pozo', 'Nombre', 'Plataforma', 'Categoria', 'Q_Inicial_2027_bpd', 'Fecha_Inicio_RMA', 'Actividad', 'Gasto_Pico_bpd', 'Fecha_Pico', 'Fecha_Abandono_100bpd', 'EUR_Aceite_MMbbl', 'EUR_Gas_BCF', 'EUR_Agua_MMbbl'];
    const rows = [headers.join(',')];

    this.results.wells.forEach(w => {
      rows.push([
        w.id,
        `"${w.name}"`,
        w.platform,
        w.category,
        w.q_init_2027 || 0,
        w.start_date || w.rma_date || '2027-01',
        `"${w.activity || w.rma_activity || 'Producción Base'}"`,
        w.peak_rate,
        w.peak_date,
        w.abandon_date,
        w.eur_oil_mmb,
        w.eur_gas_bcf,
        w.eur_water_mmb
      ].join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', 'Ayatsil_Maestro_Pozos_EUR_Pronostico.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
