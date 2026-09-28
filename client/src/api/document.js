import api from './client.js';

export async function extractDocument(file) {
  const form = new FormData();
  form.append('file', file);

  try {
    const { data } = await api.post('/documents/extract', form);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || 'Could not read this PDF.');
  }
}