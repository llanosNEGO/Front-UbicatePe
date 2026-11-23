import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button } from '../components/ui/Button';

describe('UI Button Component', () => {
  it('renders title text and handles press', async () => {
    const handlePress = jest.fn();
    await render(
      <Button title="Iniciar navegación" onPress={handlePress} variant="tq" />
    );
    const btn = screen.getByText('Iniciar navegación');
    expect(btn).toBeTruthy();
    fireEvent.press(btn);
    expect(handlePress).toHaveBeenCalledTimes(1);
  });

  it('renders in disabled state without triggering onPress', async () => {
    const handlePress = jest.fn();
    await render(
      <Button title="Bloqueado" onPress={handlePress} disabled={true} />
    );
    const btn = screen.getByText('Bloqueado');
    fireEvent.press(btn);
    expect(handlePress).not.toHaveBeenCalled();
  });
});
