import { useState } from 'react';
import api from '../api/client.js';
import ExplanationForm from '../components/ExplanationForm.jsx';
import ExplanationResult from '../components/ExplanationResult.jsx';

export default function Workspace() {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  async function handleSubmit(payload) {
    setLoading(true);
    setError('');
    setExplanation(null);
    try {
      const res = await api.post('/explanations', payload);
      setExplanation(res.data.explanation);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong generating the explanation.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTerm({ explanation_id, term, meaning }) {
    try {
      await api.post('/saved-terms', { explanation_id, term, meaning });
      setSavedMsg(`Saved "${term}" to your glossary.`);
      setTimeout(() => setSavedMsg(''), 2500);
    } catch {
      setError('Could not save that term. Please try again.');
    }
  }

  return (
    <div className="page">
      <h1>Unpack something complex</h1>
      <p className="subtitle">Paste in dense or unfamiliar text and choose how you want it explained.</p>
      {error && <div className="error-banner">{error}</div>}
      {savedMsg && <div className="panel" style={{ padding: '10px 16px', fontSize: '0.88rem' }}>{savedMsg}</div>}
      <ExplanationForm onSubmit={handleSubmit} loading={loading} />
      {explanation && (
        <div style={{ marginTop: 16 }}>
          <ExplanationResult explanation={explanation} onSaveTerm={handleSaveTerm} />
        </div>
      )}
    </div>
  );
}
