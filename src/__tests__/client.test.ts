import { toApiError, ApiError, setAccessToken } from '../api/client';
import { AxiosError } from 'axios';

describe('HTTP Client & Error Classifier', () => {
  it('identifies timeout error', () => {
    const error = new Error('timeout') as AxiosError;
    error.code = 'ECONNABORTED';
    const classified = toApiError(error);
    expect(classified).toBeInstanceOf(ApiError);
    expect(classified.kind).toBe('timeout');
  });

  it('identifies network offline error', () => {
    const error = new Error('network down') as AxiosError;
    // No response object
    const classified = toApiError(error);
    expect(classified.kind).toBe('network');
  });

  it('identifies 404 not found error', () => {
    const error = {
      response: { status: 404 },
      message: 'Not found',
    } as unknown as AxiosError;
    const classified = toApiError(error);
    expect(classified.kind).toBe('not_found');
    expect(classified.status).toBe(404);
  });

  it('identifies 500 server error', () => {
    const error = {
      response: { status: 500 },
      message: 'Internal server error',
    } as unknown as AxiosError;
    const classified = toApiError(error);
    expect(classified.kind).toBe('server');
    expect(classified.status).toBe(500);
  });

  it('allows setting and unsetting accessToken', () => {
    expect(() => setAccessToken('test-jwt-token')).not.toThrow();
    expect(() => setAccessToken(null)).not.toThrow();
  });
});
