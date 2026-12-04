/* ==========================================================================
   AYATSIL VIEWER - Interactive GIS Map Controller
   Leaflet.js Map Engine for Offshore Field Polygon & Well Locations
   Fixes tile upscaling (maxNativeZoom: 13) and adds Technical E&P Grid
   ========================================================================== */

const AyatsilMap = {
  map: null,
  layers: {
    polygon: null,
    platforms: null,
    wells: null,
    facilities: null,
    pipelines: null,
    gridRings: null
  },

  init() {
    const mapContainer = document.getElementById('mapAyatsil');
    if (!mapContainer) return;

    if (this.map) {
      this.map.invalidateSize();
      this.fitFieldBounds();
      return;
    }

    // Center map on Ayatsil Field polygon center
    const centerLat = 19.615;
    const centerLng = -92.355;

    // 1. ESRI Satellite Layer with maxNativeZoom: 13 (Prevents missing tile placeholders on zoom)
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      maxNativeZoom: 13,
      maxZoom: 18
    });

    // 2. ESRI Ocean Basemap with maxNativeZoom: 13
    const oceanLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Sources: GEBCO, NOAA, CHS, OSU, UNH, CSUMB, National Geographic, DeLorme, NAVTEQ, and Esri',
      maxNativeZoom: 13,
      maxZoom: 18
    });

    // 3. OpenStreetMap Standard with maxNativeZoom: 18
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxNativeZoom: 18,
      maxZoom: 19
    });

    // Initialize Map
    this.map = L.map('mapAyatsil', {
      center: [centerLat, centerLng],
      zoom: 12,
      layers: [satelliteLayer]
    });

    const baseMaps = {
      "Satélite ESRI (HD)": satelliteLayer,
      "Mapa Oceánico ESRI": oceanLayer,
      "OpenStreetMap": osmLayer
    };

    L.control.layers(baseMaps).addTo(this.map);

    // Draw Layers
    this.drawPolygon();
    this.drawDistanceRings();
    this.drawPipelines();
    this.drawFacilities();
    this.drawPlatforms();
    this.drawWells();
    this.renderPolygonVerticesTable();

    // Fit and focus on Ayatsil Field Area of Interest
    this.fitFieldBounds();
  },

  // Focus and fit view to the complete Ayatsil Field polygon, platforms and facilities
  fitFieldBounds() {
    if (!this.map) return;

    let bounds = null;
    if (this.layers.polygon) {
      const polyBounds = this.layers.polygon.getBounds();
      bounds = L.latLngBounds(polyBounds.getSouthWest(), polyBounds.getNorthEast());
    } else if (typeof AYATSIL_DATA !== 'undefined' && AYATSIL_DATA.polygon_vertices) {
      const lats = AYATSIL_DATA.polygon_vertices.map(v => v.lat);
      const lngs = AYATSIL_DATA.polygon_vertices.map(v => v.lng);
      bounds = L.latLngBounds([Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]);
    }

    if (bounds) {
      if (typeof AYATSIL_DATA !== 'undefined' && AYATSIL_DATA.facilities_points) {
        AYATSIL_DATA.facilities_points.forEach(f => bounds.extend([f.lat, f.lng]));
      }
      this.map.fitBounds(bounds, {
        padding: [25, 25],
        maxZoom: 12,
        animate: false
      });
    } else {
      this.map.setView([19.605, -92.358], 11);
    }
  },

  // 1. Draw Official Polygon Boundary (36 Vertices)
  drawPolygon() {
    if (!AYATSIL_DATA.polygon_vertices) return;

    const latLngs = AYATSIL_DATA.polygon_vertices.map(v => [v.lat, v.lng]);

    this.layers.polygon = L.polygon(latLngs, {
      color: '#50dcff',
      weight: 3,
      dashArray: '6, 4',
      fillColor: '#00b8d9',
      fillOpacity: 0.15
    }).addTo(this.map);

    this.layers.polygon.bindPopup(`
      <div style="font-family: var(--font-headline); font-size: 14px; font-weight: 700; color: #001529; border-bottom: 2px solid #00b8d9; padding-bottom: 4px;">
        Asignación A-0032-2M - Campo Ayatsil
      </div>
      <div style="font-family: var(--font-body); font-size: 12px; margin-top: 6px;">
        <strong>Vértices Poligonales:</strong> 36 Puntos Oficiales<br>
        <strong>Área Titular:</strong> Región Marina Noreste (Sonda de Campeche)<br>
        <strong>Formación Objetivo:</strong> Brechas Calcáreas del Cretácico (BKS)
      </div>
    `);

    // Add vertex dots
    AYATSIL_DATA.polygon_vertices.forEach(v => {
      L.circleMarker([v.lat, v.lng], {
        radius: 4,
        color: '#001529',
        fillColor: '#ffffff',
        fillOpacity: 1,
        weight: 1.5
      }).addTo(this.map).bindTooltip(`Vértice ${v.vertex}: ${v.lat_dms}, ${v.lng_dms}`);
    });
  },

  // 2. Draw Platform Distance Rings (1km & 2km radii for technical context)
  drawDistanceRings() {
    const ringsGroup = L.layerGroup().addTo(this.map);

    AYATSIL_DATA.platforms.forEach(p => {
      // 1km Ring
      L.circle([p.lat, p.lng], {
        radius: 1000,
        color: '#50dcff',
        weight: 1,
        dashArray: '3, 6',
        fill: false
      }).addTo(ringsGroup);

      // 2km Ring
      L.circle([p.lat, p.lng], {
        radius: 2000,
        color: '#74777e',
        weight: 0.8,
        dashArray: '2, 8',
        fill: false
      }).addTo(ringsGroup);
    });

    this.layers.gridRings = ringsGroup;
  },

  // 3. Draw Subsea Pipelines
  drawPipelines() {
    const pipelinesGroup = L.layerGroup().addTo(this.map);
    const pipes = AYATSIL_DATA.facilities.pipelines;

    const coordsMap = {};
    AYATSIL_DATA.platforms.forEach(p => coordsMap[p.id] = [p.lat, p.lng]);
    AYATSIL_DATA.facilities_points.forEach(f => coordsMap[f.id] = [f.lat, f.lng]);

    pipes.forEach(pipe => {
      const fromCoord = coordsMap[pipe.from];
      const toCoord = coordsMap[pipe.to];
      if (fromCoord && toCoord) {
        L.polyline([fromCoord, toCoord], {
          color: pipe.diameter_in >= 36 ? '#ff5252' : '#50dcff',
          weight: pipe.diameter_in >= 36 ? 4 : 2.5,
          dashArray: pipe.diameter_in >= 36 ? null : '4, 4'
        }).addTo(pipelinesGroup).bindTooltip(`Ducto ${pipe.diameter_in}" Ø: ${pipe.from} ➔ ${pipe.to} (${pipe.fluid})`);
      }
    });

    this.layers.pipelines = pipelinesGroup;
  },

  // 4. Draw Facilities (PLEMs & FPSO)
  drawFacilities() {
    const facGroup = L.layerGroup().addTo(this.map);

    AYATSIL_DATA.facilities_points.forEach(f => {
      const isFps = f.id.includes('FPSO');
      const marker = L.circleMarker([f.lat, f.lng], {
        radius: isFps ? 10 : 7,
        color: isFps ? '#ff5252' : '#ffffff',
        fillColor: isFps ? '#ff5252' : '#50dcff',
        fillOpacity: 0.9,
        weight: 2
      }).addTo(facGroup);

      marker.bindPopup(`
        <div style="font-family: var(--font-headline); font-weight: 700; color: #001529;">${f.name}</div>
        <div style="font-size: 12px; font-family: var(--font-body);">${f.type}</div>
        <div style="font-size: 11px; font-family: var(--font-mono); color: #74777e; margin-top: 4px;">Lat: ${f.lat.toFixed(4)}°, Lng: ${f.lng.toFixed(4)}°</div>
      `);
    });

    this.layers.facilities = facGroup;
  },

  // 5. Draw Platforms
  drawPlatforms() {
    const platGroup = L.layerGroup().addTo(this.map);

    AYATSIL_DATA.platforms.forEach(p => {
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: 12,
        color: '#ffffff',
        fillColor: '#001529',
        fillOpacity: 0.95,
        weight: 3
      }).addTo(platGroup);

      marker.bindPopup(`
        <div style="font-family: var(--font-headline); font-size: 15px; font-weight: 700; color: #001529; border-bottom: 2px solid #00b8d9; padding-bottom: 4px;">
          ${p.name}
        </div>
        <div style="font-size: 12px; margin-top: 6px; line-height: 1.5;">
          <strong>Tipo:</strong> ${p.type}<br>
          <strong>Estado:</strong> ${p.status}<br>
          <strong>Slots Operativos:</strong> ${p.active_wells} / ${p.slots}<br>
          <strong>Producción Qo:</strong> ${p.qo_mbd} Mbd
        </div>
      `);
    });

    this.layers.platforms = platGroup;
  },

  // 6. Draw Wells
  drawWells() {
    if (this.layers.wells) {
      this.map.removeLayer(this.layers.wells);
    }

    const wellsGroup = L.layerGroup().addTo(this.map);

    AYATSIL_DATA.wells.forEach(w => {
      let color = '#36b37e'; // Producer green
      if (w.status === 'Inyector') color = '#1a73e8'; // Injector blue
      if (w.status === 'Cerrado c/Pos') color = '#f59e0b'; // Amber

      const marker = L.circleMarker([w.lat, w.lng], {
        radius: 5.5,
        color: '#ffffff',
        fillColor: color,
        fillOpacity: 1,
        weight: 1.5
      }).addTo(wellsGroup);

      marker.bindTooltip(`Pozo ${w.id} (${w.platform}) - ${w.status}`);

      marker.on('click', () => {
        App.openWellModal(w.id);
      });
    });

    this.layers.wells = wellsGroup;
  },

  // Render 36 Polygon Vertices Table
  renderPolygonVerticesTable() {
    const tbody = document.getElementById('polygonVerticesTableBody');
    if (!tbody || !AYATSIL_DATA.polygon_vertices) return;

    tbody.innerHTML = AYATSIL_DATA.polygon_vertices.map(v => `
      <tr>
        <td style="font-weight: 700; font-family: var(--font-mono); text-align: center;">Vértice ${v.vertex}</td>
        <td class="num">${v.lat_dms}</td>
        <td class="num">${v.lng_dms}</td>
        <td class="num" style="color: var(--color-secondary);">${v.lat.toFixed(6)}° N</td>
        <td class="num" style="color: var(--color-secondary);">${v.lng.toFixed(6)}° W</td>
      </tr>
    `).join('');
  }
};
