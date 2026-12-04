/**
 * Pabellón B (Edificio B) - Especificación estándar GeoJSON de Interiores (Indoor Mapping)
 * Compatible con especificación OGC / OpenStreetMap Indoor (level, indoor=room|corridor|door).
 */

export interface IndoorFeatureProperties {
  id: string;
  codigo: string;
  name: string;
  level: 1 | 2 | 3;
  tipo: 'aula' | 'laboratorio' | 'servicio' | 'bano' | 'ascensor' | 'escalera' | 'corredor' | 'acceso';
  indoor: 'room' | 'corridor' | 'door' | 'vertical_transit';
  pabellon_id?: string;
  ubicacion_id?: string;
  nodo_id?: string;
  label?: string;
  sublabel?: string;
  fillColor?: string;
  strokeColor?: string;
  height_m?: number;
}

export interface IndoorPolygonFeature {
  type: 'Feature';
  id: string;
  properties: IndoorFeatureProperties;
  geometry: {
    type: 'Polygon';
    coordinates: number[][][]; // [ [ [x, y], [x, y], ... ] ]
  };
}

export interface IndoorFeatureCollection {
  type: 'FeatureCollection';
  features: IndoorPolygonFeature[];
}

export const PABELLON_B_INDOOR_GEOJSON: IndoorFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    // =========================================================================
    // NIVEL 2 - PLANTA DE ACCESO / ENTRADA PRINCIPAL
    // =========================================================================
    // Bloque 1: Pabellón B · Ala Sur (Engloba pasillo, entrada y 3 aulas: B-202 a B-204)
    {
      type: 'Feature',
      id: 'corridor-n2-sur',
      properties: {
        id: 'SEC-N2-PAB-B',
        codigo: 'PAB-B',
        name: 'Pabellón B (Ala Sur)',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        pabellon_id: 'pab-b',
        label: 'PABELLÓN B',
        fillColor: '#E6F7F5',
        strokeColor: '#A1E5DB',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[14, 178], [450, 178], [450, 278], [14, 278], [14, 178]]],
      },
    },
    // Puente Conector: Sección pequeña de la escalera (Conecta Pabellón B con Pabellón C)
    {
      type: 'Feature',
      id: 'corridor-n2-vert',
      properties: {
        id: 'SEC-N2-PUENTE',
        codigo: 'PUENTE-BC',
        name: 'Puente Conector (Escalera B ⇄ C)',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        label: 'PUENTE B ⇄ C',
        fillColor: '#FFF7ED',
        strokeColor: '#FDBA74',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[388, 128], [446, 128], [446, 182], [388, 182], [388, 128]]],
      },
    },
    // Bloque 2: Pabellón C · Ala Norte (Engloba pasillo norte y aulas C-206 a C-209)
    {
      type: 'Feature',
      id: 'corridor-n2-norte',
      properties: {
        id: 'SEC-N2-PAB-C',
        codigo: 'PAB-C',
        name: 'Pabellón C (Ala Norte)',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        pabellon_id: 'pab-c',
        label: 'PABELLÓN C',
        fillColor: '#EEF2FF',
        strokeColor: '#C7D2FE',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[160, 44], [450, 44], [450, 130], [160, 130], [160, 44]]],
      },
    },

    // Aulas y Ambientes Nivel 2 (Pabellón B - Ala Sur)
    {
      type: 'Feature',
      id: 'n2-ascensor',
      properties: { id: 'ASC-B2', codigo: 'ASC-B2', name: 'Ascensor Principal N2', level: 2, tipo: 'ascensor', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ASC-2', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[78, 220], [124, 220], [124, 272], [78, 272], [78, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-escaleras',
      properties: { id: 'ESC-B2', codigo: 'ESC-B2', name: 'Escaleras Principales N2', level: 2, tipo: 'escalera', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ESC-2', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[124, 220], [170, 220], [170, 272], [124, 272], [124, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b201',
      properties: { id: 'B-201', codigo: 'B-201', name: 'Aula B-201', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b201', nodo_id: 'N-B201', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[170, 220], [224, 220], [224, 272], [170, 272], [170, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b202',
      properties: { id: 'B-202', codigo: 'B-202', name: 'Aula B-202', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b202', nodo_id: 'N-B202', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[224, 220], [278, 220], [278, 272], [224, 272], [224, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b203',
      properties: { id: 'B-203', codigo: 'B-203', name: 'Aula B-203', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b203', nodo_id: 'N-B203', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[278, 220], [332, 220], [332, 272], [278, 272], [278, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b204',
      properties: { id: 'B-204', codigo: 'B-204', name: 'Aula B-204', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b204', nodo_id: 'N-B204', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[332, 220], [386, 220], [386, 272], [332, 272], [332, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-sshh-m',
      properties: { id: 'SSHH-M', codigo: 'SSHH-M', name: 'Servicios Mujeres N2', level: 2, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b-sshh-m', nodo_id: 'N-B-SSHH-M', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[388, 220], [444, 220], [444, 272], [388, 272], [388, 220]]] },
    },
    // Puente Conector: Escalera caracol interpabellón
    {
      type: 'Feature',
      id: 'n2-esc-caracol',
      properties: { id: 'ESC-CARACOL', codigo: 'ESC-CARACOL', name: 'Escalera Puente Interpabellón', level: 2, tipo: 'escalera', indoor: 'vertical_transit', nodo_id: 'N-B-ESC-CARACOL-2', sublabel: 'Puente B ⇄ C' },
      geometry: { type: 'Polygon', coordinates: [[[390, 134], [444, 134], [444, 178], [390, 178], [390, 134]]] },
    },
    // Aulas y Ambientes Nivel 2 (Pabellón C - Ala Norte)
    {
      type: 'Feature',
      id: 'n2-sshh-h',
      properties: { id: 'SSHH-H', codigo: 'SSHH-H', name: 'Servicios Hombres N2', level: 2, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-b-sshh-h', nodo_id: 'N-B-SSHH-H', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[388, 50], [444, 50], [444, 102], [388, 102], [388, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-c206',
      properties: { id: 'C-206', codigo: 'C-206', name: 'Aula C-206', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-b206', nodo_id: 'N-B206', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[332, 50], [386, 50], [386, 102], [332, 102], [332, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-c207',
      properties: { id: 'C-207', codigo: 'C-207', name: 'Aula C-207', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-b207', nodo_id: 'N-B207', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[278, 50], [332, 50], [332, 102], [278, 102], [278, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-c208',
      properties: { id: 'C-208', codigo: 'C-208', name: 'Aula C-208', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-b208', nodo_id: 'N-B208', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[224, 50], [278, 50], [278, 102], [224, 102], [224, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-c209',
      properties: { id: 'C-209', codigo: 'C-209', name: 'Aula C-209', level: 2, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-b209', nodo_id: 'N-B209', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[170, 50], [224, 50], [224, 102], [170, 102], [170, 50]]] },
    },

    // =========================================================================
    // NIVEL 1 - PLANTA INFERIOR
    // =========================================================================
    // Sección Pabellón B · Ala Sur Nivel 1 (Engloba hall de acceso, pasillo y aulas B102-B104)
    {
      type: 'Feature',
      id: 'corridor-n1-sur',
      properties: {
        id: 'SEC-N1-SUR',
        codigo: 'SEC-N1-S',
        name: 'Sección Pabellón B · Ala Sur Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        pabellon_id: 'pab-b',
        label: 'PABELLÓN B',
        fillColor: '#E6F7F5',
        strokeColor: '#A1E5DB',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[14, 166], [450, 166], [450, 278], [14, 278], [14, 166]]],
      },
    },
    // Sección Pabellón B · Conector Este Nivel 1
    {
      type: 'Feature',
      id: 'corridor-n1-hall',
      properties: {
        id: 'SEC-N1-VERT',
        codigo: 'SEC-N1-V',
        name: 'Sección Pabellón B · Conector Este Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        pabellon_id: 'pab-b',
        fillColor: '#CCFBF1',
        strokeColor: '#5EEAD4',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[382, 44], [450, 44], [450, 278], [382, 278], [382, 44]]],
      },
    },
    // Sección Pabellón B · Ala Norte Nivel 1 (Engloba pasillo norte, Salón Recreativo, Auditorio y SSHH)
    {
      type: 'Feature',
      id: 'corridor-n1-norte',
      properties: {
        id: 'SEC-N1-NORTE',
        codigo: 'SEC-N1-N',
        name: 'Sección Pabellón B · Ala Norte Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        pabellon_id: 'pab-b',
        fillColor: '#CCFBF1',
        strokeColor: '#5EEAD4',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[36, 44], [450, 44], [450, 132], [36, 132], [36, 44]]],
      },
    },

    // Ambientes Nivel 1 (Sur)
    {
      type: 'Feature',
      id: 'n1-ascensor',
      properties: { id: 'ASC-B1', codigo: 'ASC-B1', name: 'Ascensor Nivel 1', level: 1, tipo: 'ascensor', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ASC-1', sublabel: 'Ascensor' },
      geometry: { type: 'Polygon', coordinates: [[[68, 220], [112, 220], [112, 272], [68, 272], [68, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-escaleras',
      properties: { id: 'ESC-B1', codigo: 'ESC-B1', name: 'Escaleras Principales N1', level: 1, tipo: 'escalera', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ESC-1', sublabel: 'Escalera' },
      geometry: { type: 'Polygon', coordinates: [[[114, 220], [158, 220], [158, 272], [114, 272], [114, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b102',
      properties: { id: 'B-102', codigo: 'B-102', name: 'Aula B-102', level: 1, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b102', nodo_id: 'N-B102' },
      geometry: { type: 'Polygon', coordinates: [[[160, 220], [212, 220], [212, 272], [160, 272], [160, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-cons-1',
      properties: { id: 'CONS-1', codigo: 'CONS-1', name: 'Consultorio Médico 1', level: 1, tipo: 'servicio', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-cons-1', nodo_id: 'N-CONS-1', sublabel: 'Tópico' },
      geometry: { type: 'Polygon', coordinates: [[[216, 220], [264, 220], [264, 272], [216, 272], [216, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b103',
      properties: { id: 'B-103', codigo: 'B-103', name: 'Aula B-103', level: 1, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b103', nodo_id: 'N-B103' },
      geometry: { type: 'Polygon', coordinates: [[[268, 220], [320, 220], [320, 272], [268, 272], [268, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-cons-2',
      properties: { id: 'CONS-2', codigo: 'CONS-2', name: 'Consultorio Académico 2', level: 1, tipo: 'servicio', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-cons-2', nodo_id: 'N-CONS-2', sublabel: 'Psicología' },
      geometry: { type: 'Polygon', coordinates: [[[324, 220], [372, 220], [372, 272], [324, 272], [324, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b104',
      properties: { id: 'B-104', codigo: 'B-104', name: 'Aula B-104', level: 1, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b104', nodo_id: 'N-B104' },
      geometry: { type: 'Polygon', coordinates: [[[376, 220], [428, 220], [428, 272], [376, 272], [376, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-esc-caracol',
      properties: { id: 'ESC-CARACOL-1', codigo: 'ESC-CARACOL-1', name: 'Escaleras a Nivel 2', level: 1, tipo: 'escalera', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ESC-CARACOL-1', sublabel: 'Sube N2' },
      geometry: { type: 'Polygon', coordinates: [[[396, 136], [444, 136], [444, 182], [396, 182], [396, 136]]] },
    },

    // Ambientes Nivel 1 (Norte)
    {
      type: 'Feature',
      id: 'n1-salon-rec',
      properties: { id: 'REC-1', codigo: 'REC-1', name: 'Salón Recreativo', level: 1, tipo: 'laboratorio', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-salon-rec', nodo_id: 'N-SALON-REC', sublabel: 'Recreativo' },
      geometry: { type: 'Polygon', coordinates: [[[44, 50], [136, 50], [136, 102], [44, 102], [44, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-auditorio',
      properties: { id: 'AUD-1', codigo: 'AUD-1', name: 'Auditorio Universitario Pabellón B', level: 1, tipo: 'laboratorio', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-aud-1', nodo_id: 'N-AUD-1', sublabel: 'Auditorio' },
      geometry: { type: 'Polygon', coordinates: [[[142, 50], [246, 50], [246, 102], [142, 102], [142, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-sshh-h',
      properties: { id: 'SSHH-H-1', codigo: 'SSHH-H-1', name: 'Servicios Hombres N1', level: 1, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-sshh-h1', nodo_id: 'N-SSHH-H-1', sublabel: 'Hombres' },
      geometry: { type: 'Polygon', coordinates: [[[254, 50], [316, 50], [316, 102], [254, 102], [254, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-sshh-m',
      properties: { id: 'SSHH-M-1', codigo: 'SSHH-M-1', name: 'Servicios Mujeres N1', level: 1, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-sshh-m1', nodo_id: 'N-SSHH-M-1', sublabel: 'Mujeres' },
      geometry: { type: 'Polygon', coordinates: [[[320, 50], [382, 50], [382, 102], [320, 102], [320, 50]]] },
    },

    // =========================================================================
    // NIVEL 3 - PLANTA SUPERIOR
    // =========================================================================
    // Bloque 1: Pabellón B · Ala Sur Nivel 3
    {
      type: 'Feature',
      id: 'corridor-n3-sur',
      properties: { id: 'SEC-N3-PAB-B', codigo: 'PAB-B', name: 'Pabellón B (Ala Sur Nivel 3)', level: 3, tipo: 'corredor', indoor: 'corridor', pabellon_id: 'pab-b', label: 'PABELLÓN B', fillColor: '#E6F7F5', strokeColor: '#A1E5DB' },
      geometry: { type: 'Polygon', coordinates: [[[14, 178], [450, 178], [450, 278], [14, 278], [14, 178]]] },
    },
    // Puente Conector Nivel 3 (Sección de escalera)
    {
      type: 'Feature',
      id: 'corridor-n3-vert',
      properties: { id: 'SEC-N3-PUENTE', codigo: 'PUENTE-BC', name: 'Puente Conector (Escalera B ⇄ C)', level: 3, tipo: 'corredor', indoor: 'corridor', label: 'PUENTE B ⇄ C', fillColor: '#FFF7ED', strokeColor: '#FDBA74' },
      geometry: { type: 'Polygon', coordinates: [[[388, 128], [446, 128], [446, 182], [388, 182], [388, 128]]] },
    },
    // Bloque 2: Pabellón C · Ala Norte Nivel 3
    {
      type: 'Feature',
      id: 'corridor-n3-norte',
      properties: { id: 'SEC-N3-PAB-C', codigo: 'PAB-C', name: 'Pabellón C (Ala Norte Nivel 3)', level: 3, tipo: 'corredor', indoor: 'corridor', pabellon_id: 'pab-c', label: 'PABELLÓN C', fillColor: '#EEF2FF', strokeColor: '#C7D2FE' },
      geometry: { type: 'Polygon', coordinates: [[[160, 44], [450, 44], [450, 130], [160, 130], [160, 44]]] },
    },
    {
      type: 'Feature',
      id: 'n3-ascensor',
      properties: { id: 'ASC-B3', codigo: 'ASC-B3', name: 'Ascensor N3', level: 3, tipo: 'ascensor', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ASC-3', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[78, 220], [124, 220], [124, 272], [78, 272], [78, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-escaleras',
      properties: { id: 'ESC-B3', codigo: 'ESC-B3', name: 'Escaleras N3', level: 3, tipo: 'escalera', indoor: 'vertical_transit', pabellon_id: 'pab-b', nodo_id: 'N-B-ESC-3', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[124, 220], [170, 220], [170, 272], [124, 272], [124, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-b301',
      properties: { id: 'B-301', codigo: 'B-301', name: 'Aula B-301', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b301', nodo_id: 'N-B301', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[170, 220], [224, 220], [224, 272], [170, 272], [170, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-b302',
      properties: { id: 'B-302', codigo: 'B-302', name: 'Aula B-302', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b302', nodo_id: 'N-B302', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[224, 220], [278, 220], [278, 272], [224, 272], [224, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-b303',
      properties: { id: 'B-303', codigo: 'B-303', name: 'Aula B-303', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b303', nodo_id: 'N-B303', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[278, 220], [332, 220], [332, 272], [278, 272], [278, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-b304',
      properties: { id: 'B-304', codigo: 'B-304', name: 'Aula B-304', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-b304', nodo_id: 'N-B304', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[332, 220], [386, 220], [386, 272], [332, 272], [332, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-sshh-m',
      properties: { id: 'SSHH-M-3', codigo: 'SSHH-M-3', name: 'Servicios Mujeres N3', level: 3, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-b', ubicacion_id: 'u-sshh-m3', nodo_id: 'N-SSHH-M-3', sublabel: 'Pab. B' },
      geometry: { type: 'Polygon', coordinates: [[[388, 220], [444, 220], [444, 272], [388, 272], [388, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n3-esc-caracol',
      properties: { id: 'ESC-CARACOL-3', codigo: 'ESC-CARACOL-3', name: 'Escalera Puente Interpabellón N3', level: 3, tipo: 'escalera', indoor: 'vertical_transit', nodo_id: 'N-B-ESC-CARACOL-3', sublabel: 'Puente B ⇄ C' },
      geometry: { type: 'Polygon', coordinates: [[[390, 134], [444, 134], [444, 178], [390, 178], [390, 134]]] },
    },
    {
      type: 'Feature',
      id: 'n3-sshh-h',
      properties: { id: 'SSHH-H-3', codigo: 'SSHH-H-3', name: 'Servicios Hombres N3', level: 3, tipo: 'bano', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-sshh-h3', nodo_id: 'N-SSHH-H-3', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[388, 50], [444, 50], [444, 102], [388, 102], [388, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n3-c301',
      properties: { id: 'C-301', codigo: 'C-301', name: 'Aula C-301', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-c301', nodo_id: 'N-C301', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[170, 50], [238, 50], [238, 102], [170, 102], [170, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n3-c302',
      properties: { id: 'C-302', codigo: 'C-302', name: 'Aula C-302', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-c302', nodo_id: 'N-C302', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[244, 50], [312, 50], [312, 102], [244, 102], [244, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n3-c303',
      properties: { id: 'C-303', codigo: 'C-303', name: 'Aula C-303', level: 3, tipo: 'aula', indoor: 'room', pabellon_id: 'pab-c', ubicacion_id: 'u-c303', nodo_id: 'N-C303', sublabel: 'Pab. C' },
      geometry: { type: 'Polygon', coordinates: [[[318, 50], [386, 50], [386, 102], [318, 102], [318, 50]]] },
    },
  ],
};
