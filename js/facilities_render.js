/* ==========================================================================
   AYATSIL VIEWER - Surface Facilities UI Renderer
   Renders Installation Selector, Technical Specs, Process Block Diagrams & Equipment Catalog
   ========================================================================== */

const FacilitiesRenderer = {
  currentFacilityId: 'fpso',

  init() {
    this.renderInstallationSelector();
    this.renderFacilityDetails(this.currentFacilityId);
  },

  renderInstallationSelector() {
    const container = document.getElementById('facilitySelectorContainer');
    if (!container) return;

    container.innerHTML = FACILITIES_DATA.installations.map(f => `
      <button class="nav-tab-btn ${f.id === this.currentFacilityId ? 'active' : ''}" 
              onclick="FacilitiesRenderer.selectFacility('${f.id}')"
              style="border-radius: var(--radius-sm); margin-bottom: 6px;">
        <i class="ri-building-2-line"></i> ${f.name}
      </button>
    `).join('');
  },

  selectFacility(facilityId) {
    this.currentFacilityId = facilityId;
    this.renderInstallationSelector();
    this.renderFacilityDetails(facilityId);
  },

  renderFacilityDetails(facilityId) {
    const fac = FACILITIES_DATA.installations.find(f => f.id === facilityId);
    if (!fac) return;

    const detailsContainer = document.getElementById('facilityDetailsContent');
    if (!detailsContainer) return;

    const caps = fac.capacities;
    const sep = fac.separation;
    const treat = fac.treatment;
    const pump = fac.pumping;

    detailsContainer.innerHTML = `
      <!-- Executive Installation Header -->
      <div style="background: var(--color-primary); color: #ffffff; padding: 20px; border-radius: var(--radius-default); margin-bottom: 20px; border-left: 5px solid var(--color-secondary-container);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
          <div>
            <h3 style="font-family: var(--font-headline); font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 4px;">${fac.name}</h3>
            <div style="font-family: var(--font-mono); font-size: 12px; color: var(--color-secondary-container);">${fac.code} &bull; ${fac.location}</div>
          </div>
          <span class="badge badge-success" style="font-size: 12px; padding: 6px 12px;">${I18N.t("fac_status_op", "ESTADO: OPERATIVO")}</span>
        </div>
        <div style="margin-top: 14px; font-size: 13px; line-height: 1.5; color: #e7eeff;">
          <strong>${I18N.t("fac_prim_func", "Función Principal:")}</strong> ${fac.primary_function}<br>
          <strong>${I18N.t("fac_sec_func", "Función Secundaria:")}</strong> ${fac.secondary_function}
        </div>
      </div>

      <!-- Key Engineering Capacities Grid -->
      <div class="grid-3col" style="margin-bottom: 24px;">
        <div class="panel-card" style="border-top: 3px solid var(--color-primary);">
          <div class="kpi-label"><i class="ri-drop-line"></i> ${I18N.t("fac_oil_proc", "Procesamiento de Aceite")}</div>
          <div class="kpi-value">${caps.oil_processing_mbd} <span style="font-size: 13px;">Mbd</span></div>
          <div class="kpi-subtext">${I18N.t("fac_oil_cap_sub", "Capacidad Nominal Diaria")}</div>
        </div>

        <div class="panel-card" style="border-top: 3px solid var(--color-secondary-container);">
          <div class="kpi-label"><i class="ri-water-percent-line"></i> ${I18N.t("fac_water_hand", "Manejo de Agua")}</div>
          <div class="kpi-value">${caps.water_handling_mbd} <span style="font-size: 13px;">Mbd</span></div>
          <div class="kpi-subtext">${I18N.t("fac_water_sub", "Tratamiento & Separación")}</div>
        </div>

        <div class="panel-card" style="border-top: 3px solid var(--color-tertiary-container);">
          <div class="kpi-label"><i class="ri-fire-line"></i> ${I18N.t("fac_gas_comp", "Compresión de Gas")}</div>
          <div class="kpi-value">${caps.gas_compression_mmcfd} <span style="font-size: 13px;">MMCFD</span></div>
          <div class="kpi-subtext">${I18N.t("fac_gas_sub", "Gas Lift & Alivio")}</div>
        </div>
      </div>

      <!-- Detailed Specification Table (Separation, Treatment, Pumping, Storage) -->
      <div class="grid-2col" style="margin-bottom: 24px;">
        <div class="panel-card">
          <div class="panel-title">
            <span><i class="ri-equalizer-line"></i> ${I18N.t("fac_sep_treat_title", "Parámetros de Separación y Tratamiento")}</span>
          </div>
          <table class="tech-table">
            <tr><th>${I18N.t("fac_sep_stages", "Etapas de Separación")}</th><td class="num">${sep.stages_count} Etapa(s)</td></tr>
            <tr><th>${I18N.t("fac_stage1_p", "Presión 1ª Etapa (P)")}</th><td class="num">${sep.first_stage_p_kgcm2 > 0 ? sep.first_stage_p_kgcm2 + ' kg/cm²' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_stage1_t", "Temperatura 1ª Etapa (T)")}</th><td class="num">${sep.first_stage_t_c > 0 ? sep.first_stage_t_c + ' °C' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_stage2_p", "Presión 2ª Etapa (P)")}</th><td class="num">${sep.second_stage_p_kgcm2 > 0 ? sep.second_stage_p_kgcm2 + ' kg/cm²' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_sep_type", "Tipo de Separadores")}</th><td>${sep.separator_type}</td></tr>
            <tr><th>${I18N.t("fac_desalting_sys", "Sistema de Desalado")}</th><td>${treat.desalting_type}</td></tr>
            <tr><th>${I18N.t("fac_salt_target", "Especificación Salinidad Target")}</th><td class="num">${treat.salt_content_target}</td></tr>
            <tr><th>${I18N.t("fac_bsw_limit", "Límite de Agua & Sedimentos")}</th><td class="num">${treat.bsw_target}</td></tr>
            <tr><th>${I18N.t("fac_blending_sys", "Sistema de Mezcla de Crudo")}</th><td>${treat.blending_system}</td></tr>
          </table>
        </div>

        <div class="panel-card">
          <div class="panel-title">
            <span><i class="ri-speed-up-line"></i> ${I18N.t("fac_pumping_power_title", "Bombeo, Almacenamiento y Energía")}</span>
          </div>
          <table class="tech-table">
            <tr><th>${I18N.t("fac_storage_cap", "Capacidad de Almacenamiento")}</th><td class="num">${caps.storage_capacity_mmbbl > 0 ? caps.storage_capacity_mmbbl + ' MMbbl' : 'N/A (Transferencia Directa)'}</td></tr>
            <tr><th>${I18N.t("fac_export_pumps", "Bombas de Transferencia/Exportación")}</th><td class="num">${pump.export_pumps_count} Unidades Opera/Standby</td></tr>
            <tr><th>${I18N.t("fac_total_pump_rate", "Gasto de Bombeo Total")}</th><td class="num">${pump.export_flow_gpm > 0 ? pump.export_flow_gpm.toLocaleString() + ' GPM' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_discharge_p", "Presión de Descarga")}</th><td class="num">${pump.discharge_pressure_kgcm2 > 0 ? pump.discharge_pressure_kgcm2 + ' kg/cm²' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_offloading_rate", "Gasto de Embarque Tándem")}</th><td class="num">${pump.offloading_rate_bph > 0 ? pump.offloading_rate_bph.toLocaleString() + ' bph' : 'N/A'}</td></tr>
            <tr><th>${I18N.t("fac_power_gen", "Generación Eléctrica Instalada")}</th><td class="num">${caps.power_generation_mw} MW Turbogeneradores</td></tr>
          </table>
        </div>
      </div>

      <!-- Process Block Diagram (PFD Visual Streams) -->
      <div class="panel-card" style="margin-bottom: 24px;">
        <div class="panel-title">
          <span><i class="ri-git-merge-line"></i> ${I18N.t("fac_pfd_title", "Diagrama de Bloques de Flujo de Proceso (PFD)")} - ${fac.name}</span>
          <span style="font-family: var(--font-mono); font-size: 11px; color: var(--color-secondary);">${I18N.t("fac_pfd_sub", "Corrientes de Entrada, Procesamiento y Salida")}</span>
        </div>
        <div style="padding: 16px; background: var(--color-surface-container-low); border-radius: var(--radius-default); overflow-x: auto;">
          <div style="display: flex; gap: 14px; align-items: center; justify-content: space-between; min-width: 800px;">
            ${fac.process_streams.map((st, idx) => `
              <div style="background: #ffffff; border: 1px solid var(--color-outline-variant); border-top: 4px solid ${idx % 2 === 0 ? '#001529' : '#00b8d9'}; border-radius: 4px; padding: 12px; flex: 1; box-shadow: var(--shadow-subtle);">
                <div style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--color-secondary);">${st.id}: ${st.name}</div>
                <div style="font-size: 12px; margin-top: 4px;"><strong>${I18N.t("fac_stream_origin", "Origen")}:</strong> ${st.from}</div>
                <div style="font-size: 12px;"><strong>${I18N.t("fac_stream_dest", "Destino")}:</strong> ${st.to}</div>
                <div style="margin-top: 8px; font-family: var(--font-mono); font-size: 11px; background: var(--color-surface-container); padding: 4px 6px; border-radius: 2px;">
                  ${I18N.t("fac_rate_label", "Gasto")}: <strong>${st.rate}</strong> | P: <strong>${st.p}</strong> | T: <strong>${st.t}</strong>
                </div>
              </div>
              ${idx < fac.process_streams.length - 1 ? '<i class="ri-arrow-right-line" style="font-size: 20px; color: var(--color-secondary);"></i>' : ''}
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Equipment Catalog Table -->
      <div class="panel-card">
        <div class="panel-title">
          <span><i class="ri-list-settings-line"></i> ${I18N.t("fac_equip_catalog_title", "Catálogo de Equipos Principales y Especificaciones Técnicas")}</span>
          <button class="filter-select" onclick="App.exportTableToCSV('equipTable-${fac.id}', 'Equipos_${fac.id}.csv')"><i class="ri-download-line"></i> ${I18N.t("fac_btn_export_equip", "Exportar Equipos CSV")}</button>
        </div>
        <div class="table-responsive">
          <table class="tech-table" id="equipTable-${fac.id}">
            <thead>
              <tr>
                <th>${I18N.t("fac_th_tag", "Tag Equipo")}</th>
                <th>${I18N.t("fac_th_name", "Nombre del Equipo")}</th>
                <th>${I18N.t("fac_th_type", "Tipo / Tecnología")}</th>
                <th>${I18N.t("fac_th_model", "Modelo / Fabricante")}</th>
                <th class="num">${I18N.t("fac_th_capacity", "Capacidad Nominal")}</th>
                <th class="num">${I18N.t("fac_th_power", "Potencia / Consumo")}</th>
                <th>${I18N.t("fac_th_material", "Material de Construcción")}</th>
                <th>${I18N.t("fac_th_dimensions", "Dimensiones (Ø × L) / Peso")}</th>
                <th>${I18N.t("fac_th_classification", "Clasificación / Código")}</th>
              </tr>
            </thead>
            <tbody>
              ${fac.equipment.map(eq => `
                <tr>
                  <td style="font-weight: 700; font-family: var(--font-mono); color: var(--color-primary);">${eq.tag}</td>
                  <td style="font-weight: 600;">${eq.name}</td>
                  <td>${eq.type}</td>
                  <td>${eq.model}</td>
                  <td class="num">${eq.capacity}</td>
                  <td class="num">${eq.power}</td>
                  <td>${eq.material}</td>
                  <td>${eq.dimensions}</td>
                  <td><span class="badge badge-info">${eq.classification}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
};
