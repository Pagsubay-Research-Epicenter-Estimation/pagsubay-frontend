import {
  fetchEarthquakeReport,
  fetchEarthquakeReports,
} from '../lib/services/earthquake-report-service';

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

  it('leaves out filters that are not set', async () => {
    fetchMock.mockResolvedValue(json(emptyPage));
    await fetchEarthquakeReports({ month: undefined });
    expect(new URL(fetchMock.mock.calls[0][0]).search).toBe('');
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
});
