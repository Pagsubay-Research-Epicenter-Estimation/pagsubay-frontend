import { apiFetch } from '../lib/request';
import { login } from '../lib/services/auth-service';

describe('session refresh', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  beforeEach(() => { global.fetch = fetchMock; fetchMock.mockReset(); });
  afterAll(() => { global.fetch = originalFetch; });
  const status = (code: number) => new Response(null, { status: code });

  it('renews cookies and retries the original request once', async () => {
    fetchMock.mockResolvedValueOnce(status(401)).mockResolvedValueOnce(status(401))
      .mockResolvedValueOnce(status(200)).mockResolvedValueOnce(status(200));
    expect((await apiFetch('http://localhost:3001/users')).status).toBe(200);
    expect(fetchMock).toHaveBeenNthCalledWith(3, expect.stringContaining('/auth/refresh'), expect.objectContaining({ method: 'POST', credentials: 'include', cache: 'no-store' }));
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
  it('shares one renewal across concurrent failures', async () => {
    let refreshed = false;
    fetchMock.mockImplementation(async (url: string) => {
      if (url.endsWith('/auth/refresh')) { refreshed = true; return status(200); }
      return status(refreshed ? 200 : 401);
    });
    const responses = await Promise.all([apiFetch('http://localhost:3001/users'), apiFetch('http://localhost:3001/users/1')]);
    expect(responses.map(r => r.status)).toEqual([200, 200]);
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/auth/refresh'))).toHaveLength(1);
  });
  it('stops after rejected refresh', async () => {
    fetchMock.mockResolvedValue(status(401));
    expect((await apiFetch('http://localhost:3001/auth/me')).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  it('does not turn refresh outages into sign-out', async () => {
    fetchMock.mockResolvedValueOnce(status(401)).mockResolvedValueOnce(status(401)).mockResolvedValueOnce(status(503));
    await expect(apiFetch('http://localhost:3001/auth/me')).rejects.toThrow('Unable to refresh');
  });
  it('does not renew logout or public signup requests', async () => {
    fetchMock.mockResolvedValue(status(401));
    await apiFetch('http://localhost:3001/auth/logout', { method: 'POST' });
    await apiFetch('http://localhost:3001/auth/signup/validate?token=bad');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('stops if the retried request is still unauthorized', async () => {
    fetchMock.mockResolvedValueOnce(status(401)).mockResolvedValueOnce(status(401)).mockResolvedValueOnce(status(200)).mockResolvedValueOnce(status(401));
    expect((await apiFetch('http://localhost:3001/users')).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
  it('sends the explicit remember-me choice', async () => {
    fetchMock.mockResolvedValue(new Response('{}'));
    await login({ email: 'a@test.com', password: 'password', rememberMe: true });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/auth/login'), expect.objectContaining({ body: JSON.stringify({ email: 'a@test.com', password: 'password', rememberMe: true }) }));
  });
});
