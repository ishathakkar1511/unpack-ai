import api from './client.js';

// scope: 'history' | 'terms' | 'all'
export async function searchKnowledge(query, scope = 'all') {
  const { data } = await api.get('/search', { params: { q: query, scope } });
  return data;
}