import React from 'react';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
import ReactDOMServer from 'react-dom/server';

describe('InteractiveFloorMap Web', () => {
  it('renders rooms in HTML string for web', () => {
    const originalConsoleError = console.error;
    console.error = jest.fn(); // Suppress React DOM server warnings about React Native View/Text primitives
    try {
      const html = ReactDOMServer.renderToString(<InteractiveFloorMap selectedRoomId="A-204" />);
      expect(html).toContain('A-204');
      expect(html).toContain('A-201');
      expect(html).toContain('testID="Svg"');
    } finally {
      console.error = originalConsoleError;
    }
  });
});
