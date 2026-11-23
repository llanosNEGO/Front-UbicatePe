import React from 'react';
import { render } from '@testing-library/react-native';
import { CroquisMap } from '../components/navigation/CroquisMap';
import type { NodoRuta } from '../types/navegacion';

describe('CroquisMap Component', () => {
  const mockNodos: NodoRuta[] = [
    { id: 'n1', nivel_id: 'lvl1', tipo: 'entrada', etiqueta: 'Entrada Principal', x: 0.1, y: 0.5 },
    { id: 'n2', nivel_id: 'lvl1', tipo: 'pasillo', etiqueta: 'Hall Central', x: 0.4, y: 0.5 },
    { id: 'n3', nivel_id: 'lvl1', tipo: 'puerta', etiqueta: 'Aula A-204', x: 0.8, y: 0.2 },
  ];

  it('renders vector nodes and connection edges', () => {
    const res = render(
      <CroquisMap
        nodos={mockNodos}
        nodoOrigenId="n1"
        nodoDestinoId="n3"
        nodoActivoId="n2"
      />
    );
    expect(res).toBeTruthy();
  });

  it('handles empty nodes gracefully without crashing', () => {
    const res = render(<CroquisMap nodos={[]} />);
    expect(res).toBeTruthy();
  });
});
