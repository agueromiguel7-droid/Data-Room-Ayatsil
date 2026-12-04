/* ==========================================================================
   AYATSIL VIEWER - Facilities Technical Data Catalog & Equipment Database
   Full Engineering Specification Sheets, Equipment Catalog & Process Streams
   ========================================================================== */

const FACILITIES_DATA = {
  installations: [
    {
      id: "fpso",
      name: "FPSO Yúum K'ak'náab",
      code: "FPSO-YKN-01",
      location: "Lat 19°36'05\" N, Lng 92°17'36\" W (Tirante 120 m)",
      type: "Unidad Flotante de Producción, Almacenamiento y Descarga",
      primary_function: "Procesamiento, deshidratación, desalado electrostático de crudo pesado (10.3° API), mezcla de crudo, almacenamiento y descarga en tándem a buques tanque.",
      secondary_function: "Generación eléctrica offshore principal (68 MW), compresión de gas de flare/alivio y tratamiento de agua de producción.",
      capacities: {
        oil_processing_mbd: 200.0,
        water_handling_mbd: 120.0,
        gas_compression_mmcfd: 40.0,
        storage_capacity_mmbbl: 2.20,
        power_generation_mw: 68.0
      },
      separation: {
        stages_count: 2,
        first_stage_p_kgcm2: 8.5,
        first_stage_t_c: 95,
        second_stage_p_kgcm2: 1.5,
        second_stage_t_c: 120,
        separator_type: "Trifásicos Horizontales bimetálicos con bafles coalescedores internos"
      },
      treatment: {
        desalting_type: "Electrostático de 2 Etapas en Serie con Inyección de Agua Dulce y Demulsificante",
        salt_content_target: "< 5.0 PTB (Pounds per Thousand Barrels / ppm NaCl)",
        bsw_target: "< 0.5% BS&W (Basic Sediment and Water)",
        blending_system: "Sistema de Inyección Dinámica y Mezcla en Línea con Crudo Ligero/Mediano (Crudo Maya 22° API)"
      },
      pumping: {
        export_pumps_count: 4,
        export_flow_gpm: 18000,
        discharge_pressure_kgcm2: 24.5,
        offloading_rate_bph: 50000
      },
      process_streams: [
        { id: "S-1", name: "Crudo Multifásico de PLEMs (36\" Ø)", from: "Entrada Submarina", to: "Separación 1a Etapa (V-101A/B)", type: "Crudo Pesado", rate: "200 Mbd", p: "12 kg/cm²", t: "75°C" },
        { id: "S-2", name: "Crudo Parcialmente Desgasificado", from: "Separación 1a Etapa", to: "Calentadores Generales (E-201A-D)", type: "Emulsión Aceite/Agua", rate: "185 Mbd", p: "8.5 kg/cm²", t: "95°C" },
        { id: "S-3", name: "Emulsión Acondicionada", from: "Calentadores E-201", to: "Desaladores Electrostáticos (D-301A/B)", type: "Aceite/Agua + Demulsificante", rate: "185 Mbd", p: "6.0 kg/cm²", t: "120°C" },
        { id: "S-4", name: "Crudo Desalado y Deshidratado (<0.5% BS&W)", from: "Desaladores D-301", to: "Mezclador Dynamic Blender (M-401)", type: "Crudo Tratable 10.3° API", rate: "170 Mbd", p: "4.0 kg/cm²", t: "115°C" },
        { id: "S-5", name: "Crudo Maya Blend Terminado", from: "Dynamic Blender M-401", to: "Tanques Almacenamiento Carga (T-501A-H)", type: "Mezcla Maya 22° API", rate: "200 Mbd", p: "2.0 kg/cm²", t: "60°C" },
        { id: "S-6", name: "Crudo de Exportación a Buque Tanque", from: "Bombas P-601A-D", to: "Unidad Medición LACT y Mangueras Tándem", type: "Exportación Custodial", rate: "50,000 bph", p: "24.5 kg/cm²", t: "45°C" }
      ],
      equipment: [
        { tag: "V-101A/B", name: "Separadores Trifásicos de 1ª Etapa", type: "Vasijas Horizontales de Separación", model: "Combustion Engineering Heavy Oil Special", capacity: "110,000 bpd c/u", power: "N/A", material: "ASTM A516 Gr 70 + Inconel 625 Clad (3 mm)", dimensions: "4.2 m Ø x 18.5 m L (t = 45 mm, 98 Ton)", classification: "ASME VIII Div 1 / NACE MR0175" },
        { tag: "D-301A/B", name: "Desaladores Electrostáticos Duales", type: "Desalador Electrostático de 2 Etapas", model: "NATCO Dual-Frequency Electrostatic", capacity: "100,000 bpd c/u", power: "450 kVA (Transformers 25 kV)", material: "ASTM A516 Gr 70 + Internos de Acero Inoxidable 316L", dimensions: "4.5 m Ø x 22.0 m L (t = 42 mm, 115 Ton)", classification: "ASME VIII Div 1 / API 12J" },
        { tag: "E-201A-D", name: "Intercambiadores de Calor de Crudo", type: "Tubo y Coraza de Cabezal Flotante", model: "Alfa Laval Shell & Tube Heavy Duty", capacity: "50,000 bpd c/u (Heat Duty: 45 MW)", power: "N/A", material: "Tubos Titanium Gr. 2 / Coraza Acero al Carbón", dimensions: "1.8 m Ø x 9.0 m L (Weight 32 Ton)", classification: "TEMA R / ASME VIII Div 1" },
        { tag: "P-601A-D", name: "Bombas Principales de Embarque Tándem", type: "Centrífugas Multietapas Alta Capacidad", model: "Sulzer MSD 14x16x22 4-Stage", capacity: "12,500 bph c/u (Head: 280 m)", power: "2,800 HP Electric Motor (6.6 kV)", material: "Cuerpo Duplex SS 2205 / Impulsores Super Duplex", dimensions: "3.5 m L x 1.8 m W x 2.2 m H (14 Ton)", classification: "API 610 Heavy Duty / NACE MR0175" },
        { tag: "T-501A-H", name: "Tanques de Almacenamiento Integrados", type: "Tanques de Carga Integrados al Casco", model: "KMT Tanker Cargo Holds", capacity: "275,000 bbl c/u (Total 2.2 MMbbl)", power: "N/A", material: "Acero Naval DH-36 con Recubrimiento Epóxico Novolac", dimensions: "32 m W x 28 m L x 24 m Depth", classification: "ABS Classed Floating Installation" },
        { tag: "G-701A-C", name: "Turbo Generadores Principales", type: "Turbinas de Gas de Ciclo Simple", model: "Solar Turbines Titan 130 Dual Fuel", capacity: "22.6 MW c/u (Total 68 MW)", power: "Generación a 13.8 kV, 60 Hz", material: "Aleación Níquel-Cobalto Superalloys", dimensions: "12.0 m L x 3.8 m W x 4.5 m H (48 Ton)", classification: "IEC 60034 / ATEX Zone 2" }
      ]
    },

    {
      id: "pp-ayatsil-a",
      name: "Plataforma PP-Ayatsil-A",
      code: "PP-AY-A",
      location: "Lat 19°38'42\" N, Lng 92°21'54\" W (Tirante 115 m)",
      type: "Plataforma Fija Octápoda de Perforación y Producción",
      primary_function: "Recolección de producción de 20 pozos con sistema BEC, separación primara gas-líquido y bombeo multifásico hacia PLEM-1.",
      secondary_function: "Distribución de energía eléctrica marina, manifold de inyección de agua de mar tratada (Pozo A-205) y dosificación de química Squeeze.",
      capacities: {
        oil_processing_mbd: 45.0,
        water_handling_mbd: 25.0,
        gas_compression_mmcfd: 8.5,
        storage_capacity_mmbbl: 0.0,
        power_generation_mw: 12.0
      },
      separation: {
        stages_count: 1,
        first_stage_p_kgcm2: 12.0,
        first_stage_t_c: 85,
        second_stage_p_kgcm2: 0,
        second_stage_t_c: 0,
        separator_type: "Separador de Prueba y Separador General Horizontal de Alta Presión"
      },
      treatment: {
        desalting_type: "Dosificación de Química Inhibidora de Incrustaciones y Anti-emulsionante en Cabezal",
        salt_content_target: "N/A (Procesamiento en FPSO)",
        bsw_target: "Separación Primaria de Agua Libre",
        blending_system: "Inyección de Inhibidor Squeeze en Fondo y Cabezal de Pozos BEC"
      },
      pumping: {
        export_pumps_count: 3,
        export_flow_gpm: 4500,
        discharge_pressure_kgcm2: 32.0,
        offloading_rate_bph: 0
      },
      process_streams: [
        { id: "SA-1", name: "Flujo Cabezal de Pozos BEC (20 Pozos)", from: "Arboles de Válvulas Pozos A-XX", to: "Manifold General y de Prueba", type: "Crudo Pesado / Agua / Gas", rate: "21.2 Mbd Qo", p: "18 kg/cm²", t: "88°C" },
        { id: "SA-2", name: "Gas de Separación de Alta Presión", from: "Separador V-101", to: "Sistema de Compresión Gas Lift / Flare", type: "Gas Amargo Residual", rate: "4.5 MMCFD", p: "12 kg/cm²", t: "45°C" },
        { id: "SA-3", name: "Crudo Multifásico Impulsado", from: "Bombas P-201A-C", to: "Ducto Submarino 30\" Ø a PLEM-1 (4.2 km)", type: "Emulsión Crudo/Agua", rate: "25.0 Mbd", p: "32 kg/cm²", t: "80°C" }
      ],
      equipment: [
        { tag: "V-101-A", name: "Separador General de Producción PP-A", type: "Horizontal 2 Fases Alta Presión", model: "PEMEX Standard Production Separator", capacity: "45,000 bpd", power: "N/A", material: "ASTM A516 Gr 70 + Clad NACE MR0175", dimensions: "3.2 m Ø x 12.0 m L (t = 38 mm)", classification: "ASME VIII Div 1" },
        { tag: "P-201A-C", name: "Bombas Boosters de Transferencia a PLEM", type: "Centrífugas Multietapas de Transferencia", model: "Bingham Willamette 8x10x15", capacity: "20,000 bpd c/u (Head: 350 m)", power: "1,200 HP Motors (4.16 kV)", material: "Super Duplex Stainless Steel 2507", dimensions: "2.8 m L x 1.4 m W x 1.8 m H", classification: "API 610 / NACE MR0175" },
        { tag: "M-301", name: "Manifold Principal de Inyección EOR (Pozo A-205)", type: "Manifold de Alta Presión de Agua de Mar", model: "Cameron High Pressure Injection Skid", capacity: "50,000 bpd Water", power: "N/A", material: "Super Duplex UNS S32750", dimensions: "4.5 m L x 2.2 m W x 2.5 m H", classification: "API 6A / NACE MR0175" }
      ]
    },

    {
      id: "pp-ayatsil-b",
      name: "Plataforma PP-Ayatsil-B",
      code: "PP-AY-B",
      location: "Lat 19°37'55\" N, Lng 92°21'18\" W (Tirante 116 m)",
      type: "Plataforma Fija Octápoda de Producción",
      primary_function: "Recolección de producción de 17 pozos con sistema BEC y bombeo multifásico a PLEM-1.",
      secondary_function: "Patio de maniobras para intervenciones menores y sistema centralizado de monitoreo térmico BEC.",
      capacities: { oil_processing_mbd: 40.0, water_handling_mbd: 20.0, gas_compression_mmcfd: 7.0, storage_capacity_mmbbl: 0.0, power_generation_mw: 10.0 },
      separation: { stages_count: 1, first_stage_p_kgcm2: 11.5, first_stage_t_c: 84, second_stage_p_kgcm2: 0, second_stage_t_c: 0, separator_type: "Separador de Prueba Horizonal de 2 Fases" },
      treatment: { desalting_type: "N/A", salt_content_target: "N/A", bsw_target: "Inyección de Químicos Antincrustantes Squeeze", blending_system: "N/A" },
      pumping: { export_pumps_count: 3, export_flow_gpm: 4000, discharge_pressure_kgcm2: 30.0, offloading_rate_bph: 0 },
      process_streams: [
        { id: "SB-1", name: "Flujo Pozos BEC PP-B (17 Pozos)", from: "Cabezal de Pozos", to: "Manifold General PP-B", type: "Crudo Pesado", rate: "18.6 Mbd Qo", p: "17 kg/cm²", t: "86°C" },
        { id: "SB-2", name: "Crudo Impulsado a PLEM-1", from: "Bombas P-201A-C", to: "Ducto 30\" Ø a PLEM-1 (3.8 km)", type: "Emulsión Crudo/Agua", rate: "22.0 Mbd", p: "30 kg/cm²", t: "81°C" }
      ],
      equipment: [
        { tag: "V-101-B", name: "Separador de Prueba PP-B", type: "Horizontal 2 Fases", model: "NATCO Test Separator", capacity: "20,000 bpd", power: "N/A", material: "ASTM A516 Gr 70 NACE", dimensions: "2.5 m Ø x 9.0 m L", classification: "ASME VIII Div 1" },
        { tag: "P-201A-C", name: "Bombas de Transferencia PP-B", type: "Centrífugas Multietapas", model: "Flowserve 6x8x13 Heavy Duty", capacity: "18,000 bpd c/u", power: "1,000 HP (4.16 kV)", material: "Duplex SS 2205", dimensions: "2.6 m L x 1.3 m W x 1.6 m H", classification: "API 610" }
      ]
    },

    {
      id: "pp-ayatsil-c",
      name: "Plataforma PP-Ayatsil-C",
      code: "PP-AY-C",
      location: "Lat 19°36'54\" N, Lng 92°20'42\" W (Tirante 118 m)",
      type: "Plataforma Fija Octápoda de Producción",
      primary_function: "Recolección de producción de 19 pozos BEC y bombeo multifásico a PLEM-2.",
      secondary_function: "Trampa lanzadora de diablos de limpieza para oleoducto submarino de 30\".",
      capacities: { oil_processing_mbd: 35.0, water_handling_mbd: 18.0, gas_compression_mmcfd: 6.0, storage_capacity_mmbbl: 0.0, power_generation_mw: 8.5 },
      separation: { stages_count: 1, first_stage_p_kgcm2: 11.0, first_stage_t_c: 82, second_stage_p_kgcm2: 0, second_stage_t_c: 0, separator_type: "Separador de Producción y Prueba" },
      treatment: { desalting_type: "N/A", salt_content_target: "N/A", bsw_target: "Dosificación Anti-Incrustante", blending_system: "N/A" },
      pumping: { export_pumps_count: 3, export_flow_gpm: 3500, discharge_pressure_kgcm2: 28.5, offloading_rate_bph: 0 },
      process_streams: [
        { id: "SC-1", name: "Flujo Pozos BEC PP-C (19 Pozos)", from: "Cabezal de Pozos", to: "Manifold PP-C", type: "Crudo Pesado", rate: "14.8 Mbd Qo", p: "16 kg/cm²", t: "84°C" },
        { id: "SC-2", name: "Crudo Impulsado a PLEM-2", from: "Bombas P-201A-C", to: "Ducto 30\" Ø a PLEM-2 (5.1 km)", type: "Emulsión Crudo/Agua", rate: "18.0 Mbd", p: "28.5 kg/cm²", t: "79°C" }
      ],
      equipment: [
        { tag: "V-101-C", name: "Separador de Producción PP-C", type: "Horizontal 2 Fases", model: "PEMEX Standard Separator", capacity: "35,000 bpd", power: "N/A", material: "ASTM A516 Gr 70", dimensions: "2.8 m Ø x 10.5 m L", classification: "ASME VIII Div 1" },
        { tag: "T-801", name: "Trampa Lanzadora de Diablos (Pig Launcher 30\")", type: "Lanzadora de Diablos de Limpieza e Inspección", model: "GD Engineering Quick Actuating Closure", capacity: "30\" Pipeline Pigging", power: "N/A", material: "ASTM A694 F65 + Overlay Inconel", dimensions: "36\"/30\" Ø x 7.5 m L", classification: "ASME B31.4 / NACE MR0175" }
      ]
    },

    {
      id: "pp-ayatsil-d",
      name: "Plataforma PP-Ayatsil-D",
      code: "PP-AY-D",
      location: "Lat 19°35'42\" N, Lng 92°21 me00\" W (Tirante 119 m)",
      type: "Plataforma Fija Octápoda de Producción",
      primary_function: "Recolección de producción de 17 pozos BEC y bombeo a PLEM-2.",
      secondary_function: "Monitoreo de presión del acuífero Sur y control de pozos de inyección EOR.",
      capacities: { oil_processing_mbd: 35.0, water_handling_mbd: 15.0, gas_compression_mmcfd: 5.5, storage_capacity_mmbbl: 0.0, power_generation_mw: 8.5 },
      separation: { stages_count: 1, first_stage_p_kgcm2: 10.8, first_stage_t_c: 81, second_stage_p_kgcm2: 0, second_stage_t_c: 0, separator_type: "Separador Horizontal 2 Fases" },
      treatment: { desalting_type: "N/A", salt_content_target: "N/A", bsw_target: "Dosificación Inhibidor de Corrosión", blending_system: "N/A" },
      pumping: { export_pumps_count: 3, export_flow_gpm: 3200, discharge_pressure_kgcm2: 28.0, offloading_rate_bph: 0 },
      process_streams: [
        { id: "SD-1", name: "Flujo Pozos BEC PP-D (17 Pozos)", from: "Cabezal de Pozos", to: "Manifold PP-D", type: "Crudo Pesado", rate: "13.8 Mbd Qo", p: "15 kg/cm²", t: "83°C" },
        { id: "SD-2", name: "Crudo Impulsado a PLEM-2", from: "Bombas P-201A-C", to: "Ducto 30\" Ø a PLEM-2 (4.9 km)", type: "Emulsión Crudo/Agua", rate: "16.5 Mbd", p: "28.0 kg/cm²", t: "78°C" }
      ],
      equipment: [
        { tag: "V-101-D", name: "Separador de Producción PP-D", type: "Horizontal 2 Fases", model: "NATCO Production Vessel", capacity: "35,000 bpd", power: "N/A", material: "ASTM A516 Gr 70", dimensions: "2.8 m Ø x 10.0 m L", classification: "ASME VIII Div 1" }
      ]
    },

    {
      id: "plem-1-2",
      name: "Manifolds Submarinos PLEM-1 & PLEM-2",
      code: "PLEM-SUB-01/02",
      location: "PLEM-1: Lat 19°38'16\" N, Lng 92°21'36\" W / PLEM-2: Lat 19°36'18\" N, Lng 92°20'52\" W",
      type: "Manifolds Submarinos Colectores de Gran Diámetro (Pipeline End Manifolds)",
      primary_function: "Recepción de oleoductos de 30\" Ø procedentes de plataformas PP-A, PP-B, PP-C, PP-D y convergencia hacia oleoducto principal de 36\" Ø a FPSO Yúum K'ak'náab.",
      secondary_function: "Seccionamiento de emergencia submarino (ESD Valve Skid), trampa receptora de diablos y monitoreo de presión submarino.",
      capacities: { oil_processing_mbd: 250.0, water_handling_mbd: 150.0, gas_compression_mmcfd: 0.0, storage_capacity_mmbbl: 0.0, power_generation_mw: 0.0 },
      separation: { stages_count: 0, first_stage_p_kgcm2: 0, first_stage_t_c: 0, second_stage_p_kgcm2: 0, second_stage_t_c: 0, separator_type: "N/A (Colector Submarino)" },
      treatment: { desalting_type: "N/A", salt_content_target: "N/A", bsw_target: "N/A", blending_system: "Mezcla Submarina de Corrientes de Producción de Plataformas A, B, C y D" },
      pumping: { export_pumps_count: 0, export_flow_gpm: 0, discharge_pressure_kgcm2: 35.0, offloading_rate_bph: 0 },
      process_streams: [
        { id: "SPL-1", name: "Crudo de PP-A y PP-B (Líneas 30\" Ø)", from: "Plataformas PP-A / PP-B", to: "Colector PLEM-1", type: "Crudo Pesado", rate: "40.0 Mbd", p: "25 kg/cm²", t: "78°C" },
        { id: "SPL-2", name: "Crudo de PP-C y PP-D (Líneas 30\" Ø)", from: "Plataformas PP-C / PP-D", to: "Colector PLEM-2", type: "Crudo Pesado", rate: "28.5 Mbd", p: "24 kg/cm²", t: "76°C" },
        { id: "SPL-3", name: "Trunkline Principal de 36\" Ø a FPSO", from: "PLEM-1 & PLEM-2", to: "Riser de Entrada FPSO (12.5 km)", type: "Crudo Blend Total", rate: "68.4 Mbd", p: "20 kg/cm²", t: "75°C" }
      ],
      equipment: [
        { tag: "VALV-ESD-36", name: "Válvula Submarina de Seguridad ESD 36\"", type: "Válvula de Bola Submarina con Actuador Hidráulico", model: "Cameron Subsea Ball Valve Heavy Duty", capacity: "250,000 bpd Flow", power: "Hidráulico 210 bar", material: "Forged Steel ASTM A694 F65 + Clad Inconel 625", dimensions: "36\" Nominal Bore (Weight 18 Ton)", classification: "API 6A / API 17D Subsea / NACE" }
      ]
    },

    {
      id: "planta-eor",
      name: "Planta de Tratamiento e Inyección Agua EOR",
      code: "EOR-WTP-01",
      location: "Módulo Integrado en PP-Ayatsil-A / Plataforma de Servicios",
      type: "Planta de Filtración, Desoxigenación e Inyección de Agua de Mar Tratada",
      primary_function: "Tratamiento de agua de mar para inyección a alta presión en el acuífero Sur del campo Ayatsil (Q<sub>wi</sub> = 175 Mbd) para soporte de presión del yacimiento BKS.",
      secondary_function: "Remoción de sulfatos, desoxigenación catalítica, dosificación de biocida y control de compatibilidad agua-roca.",
      capacities: { oil_processing_mbd: 0.0, water_handling_mbd: 175.0, gas_compression_mmcfd: 0.0, storage_capacity_mmbbl: 0.0, power_generation_mw: 14.0 },
      separation: { stages_count: 0, first_stage_p_kgcm2: 0, first_stage_t_c: 0, second_stage_p_kgcm2: 0, second_stage_t_c: 0, separator_type: "N/A" },
      treatment: {
        desalting_type: "Filtración Fina de Doble Lecho (Garnet/Antracita) + Desoxigenación por Torre de Vaciado al Vacío",
        salt_content_target: "Filtración Sólidos < 2.0 micron",
        bsw_target: "Oxígeno Disuelto < 20 ppb (Parts per Billion)",
        blending_system: "Inyección Continua de Biocida No Oxidante e Inhibidor de Incrustaciones Bario/Estroncio"
      },
      pumping: { export_pumps_count: 4, export_flow_gpm: 5200, discharge_pressure_kgcm2: 160.0, offloading_rate_bph: 0 },
      process_streams: [
        { id: "SEOR-1", name: "Agua de Mar Cruda (Toma Submarina)", from: "Bombas de Subcción Marina", to: "Filtros de Arena y Antracita (F-101A-F)", type: "Agua de Mar Raw", rate: "175 Mbd", p: "4.5 kg/cm²", t: "26°C" },
        { id: "SEOR-2", name: "Agua Filtrada (< 2 µm)", from: "Filtros F-101", to: "Torre Desoxigenadora al Vacío (T-201)", type: "Agua Clara", rate: "175 Mbd", p: "2.0 kg/cm²", t: "28°C" },
        { id: "SEOR-3", name: "Agua Desoxigenada (< 20 ppb O₂)", from: "Torre T-201", to: "Bombas Inyectoras Alta Presión (P-301A-D)", type: "Agua Tratada EOR", rate: "175 Mbd", p: "1.5 kg/cm²", t: "30°C" },
        { id: "SEOR-4", name: "Agua Inyectada a Yacimiento (Alta Presión)", from: "Bombas P-301A-D", to: "Pozo Inyector A-205 y Pozos Sur", type: "Agua EOR Calibrada", rate: "175 Mbd", p: "160 kg/cm²", t: "32°C" }
      ],
      equipment: [
        { tag: "F-101A-F", name: "Batería de Filtros Finos de Doble Lecho", type: "Filtros de Presión Multimedia Garnet/Antracita", model: "Veolia Water Fine Media Filter Skid", capacity: "30,000 bpd c/u", power: "Backwash Pumps 150 HP", material: "Acero Inoxidable Duplex 2205", dimensions: "3.0 m Ø x 4.5 m H", classification: "ASME VIII Div 1" },
        { tag: "T-201", name: "Torre Desoxigenadora al Vacío", type: "ColumnaEmpacada de Desgasificación por Vacío", model: "Sulzer Vacuum Deaeration Column", capacity: "175,000 bpd Water", power: "Vacuum Blower 350 HP", material: "Acero Estructural con Liner GRP/Titanio", dimensions: "3.8 m Ø x 16.0 m H", classification: "ASME VIII Div 1" },
        { tag: "P-301A-D", name: "Bombas Inyectoras de Alta Presión", type: "Centrífugas Multietapas de Alta Presión", model: "Sulzer HP-Injection Pump GSG", capacity: "45,000 bpd c/u (Head: 1,650 m)", power: "4,500 HP Electric Motors (6.6 kV)", material: "Super Duplex Stainless Steel UNS S32750", dimensions: "4.2 m L x 2.0 m W x 2.2 m H (16 Ton)", classification: "API 610 Heavy Duty / NACE MR0175" }
      ]
    }
  ]
};
