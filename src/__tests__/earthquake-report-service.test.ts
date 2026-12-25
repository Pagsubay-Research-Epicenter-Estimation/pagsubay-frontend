import {
  estimateEpicenter,
  fetchEarthquakeReport,
  fetchEarthquakeReports,
} from '../lib/services/earthquake-report-service';
import { getCurrentCatalogMonth } from '../lib/config/historical-catalog';

describe('earthquake report service', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  beforeEach(() => { global.fetch = fetchMock; fetchMock.mockReset(); });
  afterAll(() => { global.fetch = originalFetch; });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const emptyPage = {
    data: [],
    pagination: { month: '2025-09', previousMonth: '2025-08', nextMonth: '2025-10', total: 0 },
  };

  it('sends the area and month as query values', async () => {
    fetchMock.mockResolvedValue(json(emptyPage));
    await expect(
      fetchEarthquakeReports({ latitude: 14.1, longitude: 121.2, radiusKm: 15, month: '2025-09' }),
    ).resolves.toEqual(emptyPage);
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe('/earthquake-reports');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '14.1', longitude: '121.2', radiusKm: '15', month: '2025-09',
    });
  });

  it('defaults to the current Philippine month when no date is set', async () => {
    fetchMock.mockResolvedValue(json(emptyPage));
    await fetchEarthquakeReports({ month: undefined });
    expect(Object.fromEntries(new URL(fetchMock.mock.calls[0][0]).searchParams)).toEqual({
      month: getCurrentCatalogMonth(),
    });
  });

  it('preserves an explicit date range', async () => {
    fetchMock.mockResolvedValue(json(emptyPage));
    await fetchEarthquakeReports({ startDate: '2025-09-01', endDate: '2025-09-30' });
    expect(Object.fromEntries(new URL(fetchMock.mock.calls[0][0]).searchParams)).toEqual({
      startDate: '2025-09-01', endDate: '2025-09-30',
    });
  });

  it('unwraps one earthquake from data', async () => {
    const quake = { id: 'abc', intensityObservations: [] };
    fetchMock.mockResolvedValue(json({ data: quake }));
    await expect(fetchEarthquakeReport('abc')).resolves.toEqual(quake);
    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/earthquake-reports/abc');
  });

  it('shows the backend message when a request fails', async () => {
    fetchMock.mockResolvedValue(json({ message: ['month must be in YYYY-MM format'] }, 400));
    await expect(fetchEarthquakeReports({ month: '2025-13' })).rejects.toThrow(
      'month must be in YYYY-MM format',
    );
  });

  it('posts a single intensity to the selected database ID using the authenticated client', async () => {
    const estimate = { earthquakeEntryId: 'db/id', intensity: 5, calculation: {}, pdf: { filename: 'report.pdf', mimeType: 'application/pdf', base64: 'JVBERg==' } };
    fetchMock.mockResolvedValue(json({ data: estimate }));
    const controller = new AbortController();
    await expect(estimateEpicenter('db/id', 5, controller.signal)).resolves.toEqual(estimate);
    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(url).pathname).toBe('/earthquake-reports/db%2Fid/epicenter-estimates');
    expect(init).toMatchObject({
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intensity: 5 }),
      signal: controller.signal,
    });
  });

  it('returns the computation failure message without retrying the POST', async () => {
    fetchMock.mockResolvedValue(json({ message: 'At least 3 distinct locations are required.' }, 422));
    await expect(estimateEpicenter('db-id', 5)).rejects.toThrow('At least 3 distinct locations are required.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports an expired session when authentication cannot be refreshed', async () => {
    fetchMock.mockImplementation(async () => json({ message: 'Unauthorized' }, 401));
    await expect(estimateEpicenter('db-id', 5)).rejects.toThrow('Your session has expired. Please sign in again.');
    expect(fetchMock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
      '/earthquake-reports/db-id/epicenter-estimates', '/auth/me', '/auth/refresh',
    ]);
  });
});
