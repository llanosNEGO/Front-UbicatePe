import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { UbicacionCardView } from '../components/chat/UbicacionCardView';
import type { UbicacionCard } from '../types/navegacion';

describe('UbicacionCardView Component', () => {
  const mockUbicacion: UbicacionCard = {
    id: 'u-123',
    nombre: 'Laboratorio de Redes',
    codigo_ambiente: 'LAB TEL 204',
    tipo: 'laboratorio',
    pabellon: 'Pabellón A',
    nivel: 'Piso 2',
    referencias: ['Frente al ascensor', 'Escalera norte'],
    imagen_url: 'https://campus.upn.edu.pe/img/lab-redes.jpg',
  };

  it('renders location attributes properly', async () => {
    await render(<UbicacionCardView item={mockUbicacion} isFavorite={false} />);
    expect(screen.getByText('Laboratorio de Redes')).toBeTruthy();
    expect(screen.getByText('Código: LAB TEL 204')).toBeTruthy();
    expect(screen.getByText('📍 Pabellón A - Piso 2')).toBeTruthy();
  });

  it('triggers onSelect callback when action button is pressed', async () => {
    const handleSelect = jest.fn();
    await render(
      <UbicacionCardView
        item={mockUbicacion}
        onSelect={handleSelect}
        actionLabel="Ir aquí"
      />
    );
    const button = screen.getByText('Ir aquí');
    fireEvent.press(button);
    expect(handleSelect).toHaveBeenCalledWith(mockUbicacion);
  });

  it('triggers onToggleFavorite when star icon is pressed', async () => {
    const handleToggle = jest.fn();
    await render(
      <UbicacionCardView
        item={mockUbicacion}
        isFavorite={true}
        onToggleFavorite={handleToggle}
      />
    );
    const star = screen.getByText('★');
    fireEvent.press(star);
    expect(handleToggle).toHaveBeenCalledWith(mockUbicacion);
  });
});
