import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';

describe('InteractiveFloorMap Native', () => {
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
});
