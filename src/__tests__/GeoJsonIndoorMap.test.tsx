import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { GeoJsonIndoorMap } from '../components/map/GeoJsonIndoorMap';

describe('GeoJsonIndoorMap Integration', () => {
  it('renders GeoJSON level 2 features with 2.5D depth elements', async () => {
    await render(<GeoJsonIndoorMap floorNumber={2} selectedRoomId="B-202" />);
    // Verify room labels
    expect(screen.getByText('B-202')).toBeTruthy();
    expect(screen.getByText('B-203')).toBeTruthy();
    expect(screen.getByText('B-204')).toBeTruthy();
    expect(screen.getByText('SSHH-M')).toBeTruthy();
    expect(screen.getByText('ESC-CARACOL')).toBeTruthy();
    expect(screen.getByText('SSHH-H')).toBeTruthy();
    expect(screen.getByText('C-206')).toBeTruthy();
    expect(screen.getByText('C-209')).toBeTruthy();
    expect(screen.getByText('PABELLÓN B')).toBeTruthy();
    expect(screen.getByText('PABELLÓN C')).toBeTruthy();
    expect(screen.getByText('ENT')).toBeTruthy();
  });

  it('renders GeoJSON level 1 features properly', async () => {
    await render(<GeoJsonIndoorMap floorNumber={1} selectedRoomId="B-102" />);
    expect(screen.getByText('B-102')).toBeTruthy();
    expect(screen.getByText('B-103')).toBeTruthy();
    expect(screen.getByText('B-104')).toBeTruthy();
    expect(screen.getByText('CONS-1')).toBeTruthy();
    expect(screen.getByText('CONS-2')).toBeTruthy();
    expect(screen.getByText('REC-1')).toBeTruthy();
    expect(screen.getByText('AUD-1')).toBeTruthy();
    expect(screen.getByText('SSHH-H-1')).toBeTruthy();
    expect(screen.getByText('SSHH-M-1')).toBeTruthy();
    expect(screen.getByText('ACC')).toBeTruthy();
  });

  it('triggers onSelectRoom callback when a GeoJSON room polygon is tapped', async () => {
    const onSelect = jest.fn();
    await render(<GeoJsonIndoorMap floorNumber={2} selectedRoomId="B-202" onSelectRoom={onSelect} />);
    const room = screen.getByText('B-204');
    fireEvent.press(room);
    expect(onSelect).toHaveBeenCalledWith('B-204', 'Aula B-204');
  });
});
