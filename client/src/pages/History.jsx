import { useEffect, useState } from 'react';
import api from '../api/client.js';
import ExplanationResult from '../components/ExplanationResult.jsx';

export default function History() {
  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/explanations').then((res) => setItems(res.data.explanations)).finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    await api.delete(`/explanations/${id}`);
    setItems((prev) => prev.filter((e) => e.id !== id));
  }

  if (loading) return <div className="page"><p className="subtitle">Loading...</p></div>;

  return (
    <div className="page">
      <h1>History</h1>
      <p className="subtitle">Every explanation you've generated, saved automatically.</p>
      <div className="panel">
        {items.length === 0 && <div className="empty-state">No explanations yet — go unpack something.</div>}
        {items.map((item) => (
          <div className="history-item" key={item.id}>
            <div style={{ flex: 1 }}>
              <div className="meta">{item.level} · {item.purpose} · {new Date(item.created_at).toLocaleDateString()}</div>
              <div className="snippet">{item.input_text.slice(0, 140)}{item.input_text.length > 140 ? '...' : ''}</div>
              <button className="ghost" style={{ marginTop: 8 }} onClick={() => setOpenId(openId === item.id ? null : item.id)}>
                {openId === item.id ? 'Hide' : 'View explanation'}
              </button>
            </div>
            <button className="ghost" onClick={() => handleDelete(item.id)}>Delete</button>
          </div>
        ))}
      </div>
      {openId && (
        <div style={{ marginTop: 16 }}>
          <ExplanationResult explanation={items.find((i) => i.id === openId)} />
        </div>
      )}
    </div>
  );
}
