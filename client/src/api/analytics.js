import api from './client.js';

// range: '7d' | '30d' | '90d' | 'all'   -   timeZone: e.g. 'Asia/Kolkata'
export async function fetchAnalytics(range, timeZone) {
  const { data } = await api.get('/analytics', { params: { range, tz: timeZone } });
  return data;
}