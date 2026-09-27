import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function SavedTerms() {
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/saved-terms').then((res) => setTerms(res.data.saved_terms)).finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    await api.delete(`/saved-terms/${id}`);
    setTerms((prev) => prev.filter((t) => t.id !== id));
  }

  if (loading) return <div className="page"><p className="subtitle">Loading...</p></div>;

  return (
    <div className="page">
      <h1>Saved terms</h1>
      <p className="subtitle">Your personal glossary, built from terms you've saved along the way.</p>
      <div className="panel">
        {terms.length === 0 && <div className="empty-state">No saved terms yet — save one from any explanation.</div>}
        {terms.map((t) => (
          <div className="term-item" key={t.id}>
            <div>
              <strong>{t.term}</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem', color: 'var(--muted)' }}>{t.meaning}</p>
            </div>
            <button className="ghost" onClick={() => handleDelete(t.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
