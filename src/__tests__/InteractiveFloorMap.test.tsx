import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';

describe('InteractiveFloorMap Native', () => {
  jest.setTimeout(20000);
  it('renders all floor rooms properly', async () => {
    await render(<InteractiveFloorMap selectedRoomId="A-204" />);
    expect(screen.getByText('A-204')).toBeTruthy();
    expect(screen.getByText('A-201')).toBeTruthy();
    expect(screen.getByText('A-202')).toBeTruthy();
    expect(screen.getByText('A-203')).toBeTruthy();
    expect(screen.getByText('A-205')).toBeTruthy();
    expect(screen.getByText('A-206')).toBeTruthy();
  });

  it('triggers onSelectRoom when room is pressed', async () => {
    const handleSelect = jest.fn();
    await render(<InteractiveFloorMap selectedRoomId="A-204" onSelectRoom={handleSelect} />);
    const room = screen.getByText('A-201');
    fireEvent.press(room);
    expect(handleSelect).toHaveBeenCalledWith('A-201', 'Aula A-201');
  });

  it('renders Edificio B Nivel 2 architectural layout properly', async () => {
    await render(<InteractiveFloorMap building="B" selectedRoomId="B-202" />);
    // Entrada
    expect(screen.getByText('ENT')).toBeTruthy();
    // Aulas derecha
    expect(screen.getByText('B-202')).toBeTruthy();
    expect(screen.getByText('B-203')).toBeTruthy();
    expect(screen.getByText('B-204')).toBeTruthy();
    // Servicios y escalera caracol
    expect(screen.getByText('SSHH-M')).toBeTruthy();
    expect(screen.getByText('ESC-CARACOL')).toBeTruthy();
    expect(screen.getByText('SSHH-H')).toBeTruthy();
    // Ala paralela norte (Pabellón C)
    expect(screen.getByText('C-206')).toBeTruthy();
    expect(screen.getByText('C-207')).toBeTruthy();
    expect(screen.getByText('C-208')).toBeTruthy();
    expect(screen.getByText('C-209')).toBeTruthy();
    expect(screen.getByText('PABELLÓN B')).toBeTruthy();
    expect(screen.getByText('PABELLÓN C')).toBeTruthy();
  });

  it('triggers onSelectRoom on Edificio B rooms', async () => {
    const handleSelect = jest.fn();
    await render(<InteractiveFloorMap building="B" selectedRoomId="B-202" onSelectRoom={handleSelect} />);
    const roomB204 = screen.getByText('B-204');
    fireEvent.press(roomB204);
    expect(handleSelect).toHaveBeenCalledWith('B-204', 'Aula B-204');
  });

  it('renders Edificio B Nivel 1 architectural layout properly', async () => {
    await render(<InteractiveFloorMap building="B" floorNumber={1} selectedRoomId="B-102" />);
    // Acceso general
    expect(screen.getByText('ACC')).toBeTruthy();
    // Aulas y consultorios del ala sur
    expect(screen.getByText('B-102')).toBeTruthy();
    expect(screen.getByText('CONS-1')).toBeTruthy();
    expect(screen.getByText('B-103')).toBeTruthy();
    expect(screen.getByText('CONS-2')).toBeTruthy();
    expect(screen.getByText('B-104')).toBeTruthy();
    // Ala norte: Recreativo, Auditorio, SSHH y Escaleras
    expect(screen.getByText('REC-1')).toBeTruthy();
    expect(screen.getByText('AUD-1')).toBeTruthy();
    expect(screen.getByText('SSHH-H-1')).toBeTruthy();
    expect(screen.getByText('SSHH-M-1')).toBeTruthy();
    expect(screen.getByText('ESC-CARACOL-1')).toBeTruthy();
  });
});
