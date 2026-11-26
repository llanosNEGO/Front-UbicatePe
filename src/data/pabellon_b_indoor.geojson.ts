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
    // Pasillo Sur Nivel 2
    {
      type: 'Feature',
      id: 'corridor-n2-sur',
      properties: {
        id: 'CORR-N2-SUR',
        codigo: 'CORR-N2-S',
        name: 'Pasillo Principal Nivel 2',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#EDF2F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[20, 185], [420, 185], [420, 211], [20, 211], [20, 185]]],
      },
    },
    // Pasillo Vertical Conector Nivel 2
    {
      type: 'Feature',
      id: 'corridor-n2-vert',
      properties: {
        id: 'CORR-N2-VERT',
        codigo: 'CORR-N2-V',
        name: 'Conector Vertical Nivel 2',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#EDF2F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[396, 100], [422, 100], [422, 211], [396, 211], [396, 100]]],
      },
    },
    // Pasillo Paralelo Norte Nivel 2
    {
      type: 'Feature',
      id: 'corridor-n2-norte',
      properties: {
        id: 'CORR-N2-NORTE',
        codigo: 'CORR-N2-N',
        name: 'Pasillo Norte Paralelo Nivel 2',
        level: 2,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#EDF2F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[160, 100], [422, 100], [422, 126], [160, 126], [160, 100]]],
      },
    },

    // Aulas y Ambientes Nivel 2 (Sur)
    {
      type: 'Feature',
      id: 'n2-ascensor',
      properties: { id: 'ASC-B2', codigo: 'ASC-B2', name: 'Ascensor Principal N2', level: 2, tipo: 'ascensor', indoor: 'vertical_transit', sublabel: 'Ascensor' },
      geometry: { type: 'Polygon', coordinates: [[[78, 220], [124, 220], [124, 272], [78, 272], [78, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-escaleras',
      properties: { id: 'ESC-B2', codigo: 'ESC-B2', name: 'Escaleras Principales N2', level: 2, tipo: 'escalera', indoor: 'vertical_transit', sublabel: 'Escalera' },
      geometry: { type: 'Polygon', coordinates: [[[124, 220], [170, 220], [170, 272], [124, 272], [124, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b202',
      properties: { id: 'B-202', codigo: 'B-202', name: 'Aula B-202', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[170, 220], [224, 220], [224, 272], [170, 272], [170, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b203',
      properties: { id: 'B-203', codigo: 'B-203', name: 'Aula B-203', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[224, 220], [278, 220], [278, 272], [224, 272], [224, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b204',
      properties: { id: 'B-204', codigo: 'B-204', name: 'Aula B-204', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[278, 220], [332, 220], [332, 272], [278, 272], [278, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b205',
      properties: { id: 'B-205', codigo: 'B-205', name: 'Aula B-205', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[332, 220], [386, 220], [386, 272], [332, 272], [332, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-sshh-m',
      properties: { id: 'SSHH-M', codigo: 'SSHH-M', name: 'Servicios Mujeres N2', level: 2, tipo: 'bano', indoor: 'room', sublabel: 'Mujeres' },
      geometry: { type: 'Polygon', coordinates: [[[388, 220], [444, 220], [444, 272], [388, 272], [388, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n2-esc-caracol',
      properties: { id: 'ESC-CARACOL', codigo: 'ESC-CARACOL', name: 'Escaleras Caracol N2', level: 2, tipo: 'escalera', indoor: 'vertical_transit', sublabel: 'N1 ⇄ N3' },
      geometry: { type: 'Polygon', coordinates: [[[388, 136], [444, 136], [444, 182], [388, 182], [388, 136]]] },
    },
    {
      type: 'Feature',
      id: 'n2-sshh-h',
      properties: { id: 'SSHH-H', codigo: 'SSHH-H', name: 'Servicios Hombres N2', level: 2, tipo: 'bano', indoor: 'room', sublabel: 'Hombres' },
      geometry: { type: 'Polygon', coordinates: [[[388, 50], [444, 50], [444, 102], [388, 102], [388, 50]]] },
    },
    // Aulas Nivel 2 (Norte Paralelo)
    {
      type: 'Feature',
      id: 'n2-b206',
      properties: { id: 'B-206', codigo: 'B-206', name: 'Aula B-206', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[332, 50], [386, 50], [386, 102], [332, 102], [332, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b207',
      properties: { id: 'B-207', codigo: 'B-207', name: 'Aula B-207', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[278, 50], [332, 50], [332, 102], [278, 102], [278, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b208',
      properties: { id: 'B-208', codigo: 'B-208', name: 'Aula B-208', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[224, 50], [278, 50], [278, 102], [224, 102], [224, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n2-b209',
      properties: { id: 'B-209', codigo: 'B-209', name: 'Aula B-209', level: 2, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[170, 50], [224, 50], [224, 102], [170, 102], [170, 50]]] },
    },

    // =========================================================================
    // NIVEL 1 - PLANTA INFERIOR
    // =========================================================================
    // Hall y Pasillo Sur Nivel 1
    {
      type: 'Feature',
      id: 'corridor-n1-hall',
      properties: {
        id: 'CORR-N1-HALL',
        codigo: 'HALL-N1',
        name: 'Hall de Entrada Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#E9EFF5',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[20, 166], [214, 166], [214, 211], [20, 211], [20, 166]]],
      },
    },
    {
      type: 'Feature',
      id: 'corridor-n1-sur',
      properties: {
        id: 'CORR-N1-SUR',
        codigo: 'CORR-N1-S',
        name: 'Pasillo Principal Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#EDF2F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[20, 185], [420, 185], [420, 211], [20, 211], [20, 185]]],
      },
    },
    {
      type: 'Feature',
      id: 'corridor-n1-norte',
      properties: {
        id: 'CORR-N1-NORTE',
        codigo: 'CORR-N1-N',
        name: 'Pasillo Norte Nivel 1',
        level: 1,
        tipo: 'corredor',
        indoor: 'corridor',
        fillColor: '#EDF2F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[[50, 100], [422, 100], [422, 126], [50, 126], [50, 100]]],
      },
    },

    // Ambientes Nivel 1 (Sur)
    {
      type: 'Feature',
      id: 'n1-ascensor',
      properties: { id: 'ASC-B1', codigo: 'ASC-B1', name: 'Ascensor Nivel 1', level: 1, tipo: 'ascensor', indoor: 'vertical_transit', sublabel: 'Ascensor' },
      geometry: { type: 'Polygon', coordinates: [[[68, 220], [112, 220], [112, 272], [68, 272], [68, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-escaleras',
      properties: { id: 'ESC-B1', codigo: 'ESC-B1', name: 'Escaleras Principales N1', level: 1, tipo: 'escalera', indoor: 'vertical_transit', sublabel: 'Escalera' },
      geometry: { type: 'Polygon', coordinates: [[[114, 220], [158, 220], [158, 272], [114, 272], [114, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b102',
      properties: { id: 'B-102', codigo: 'B-102', name: 'Aula B-102', level: 1, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[160, 220], [212, 220], [212, 272], [160, 272], [160, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-cons-1',
      properties: { id: 'CONS-1', codigo: 'CONS-1', name: 'Consultorio Médico 1', level: 1, tipo: 'servicio', indoor: 'room', sublabel: 'Tópico' },
      geometry: { type: 'Polygon', coordinates: [[[216, 220], [264, 220], [264, 272], [216, 272], [216, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b103',
      properties: { id: 'B-103', codigo: 'B-103', name: 'Aula B-103', level: 1, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[268, 220], [320, 220], [320, 272], [268, 272], [268, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-cons-2',
      properties: { id: 'CONS-2', codigo: 'CONS-2', name: 'Consultorio Académico 2', level: 1, tipo: 'servicio', indoor: 'room', sublabel: 'Psicología' },
      geometry: { type: 'Polygon', coordinates: [[[324, 220], [372, 220], [372, 272], [324, 272], [324, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-b104',
      properties: { id: 'B-104', codigo: 'B-104', name: 'Aula B-104', level: 1, tipo: 'aula', indoor: 'room' },
      geometry: { type: 'Polygon', coordinates: [[[376, 220], [428, 220], [428, 272], [376, 272], [376, 220]]] },
    },
    {
      type: 'Feature',
      id: 'n1-esc-caracol',
      properties: { id: 'ESC-CARACOL-1', codigo: 'ESC-CARACOL-1', name: 'Escaleras a Nivel 2', level: 1, tipo: 'escalera', indoor: 'vertical_transit', sublabel: 'Sube N2' },
      geometry: { type: 'Polygon', coordinates: [[[396, 136], [444, 136], [444, 182], [396, 182], [396, 136]]] },
    },

    // Ambientes Nivel 1 (Norte)
    {
      type: 'Feature',
      id: 'n1-salon-rec',
      properties: { id: 'REC-1', codigo: 'REC-1', name: 'Salón Recreativo', level: 1, tipo: 'laboratorio', indoor: 'room', sublabel: 'Recreativo' },
      geometry: { type: 'Polygon', coordinates: [[[44, 50], [136, 50], [136, 102], [44, 102], [44, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-auditorio',
      properties: { id: 'AUD-1', codigo: 'AUD-1', name: 'Auditorio Universitario Pabellón B', level: 1, tipo: 'laboratorio', indoor: 'room', sublabel: 'Auditorio' },
      geometry: { type: 'Polygon', coordinates: [[[142, 50], [246, 50], [246, 102], [142, 102], [142, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-sshh-h',
      properties: { id: 'SSHH-H-1', codigo: 'SSHH-H-1', name: 'Servicios Hombres N1', level: 1, tipo: 'bano', indoor: 'room', sublabel: 'Hombres' },
      geometry: { type: 'Polygon', coordinates: [[[254, 50], [316, 50], [316, 102], [254, 102], [254, 50]]] },
    },
    {
      type: 'Feature',
      id: 'n1-sshh-m',
      properties: { id: 'SSHH-M-1', codigo: 'SSHH-M-1', name: 'Servicios Mujeres N1', level: 1, tipo: 'bano', indoor: 'room', sublabel: 'Mujeres' },
      geometry: { type: 'Polygon', coordinates: [[[320, 50], [382, 50], [382, 102], [320, 102], [320, 50]]] },
    },
  ],
};
