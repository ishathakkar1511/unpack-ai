import { useState } from 'react';

const LEVELS = ['Beginner', 'Intermediate', 'Developer', 'Expert'];
const PURPOSES = ['General Understanding', 'Study', 'Interview Preparation', 'Project Learning'];

export default function ExplanationForm({ onSubmit, loading }) {
  const [inputText, setInputText] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [purpose, setPurpose] = useState('General Understanding');

  function handleSubmit(e) {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSubmit({ input_text: inputText, level, purpose });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <label htmlFor="text">Paste the text you want explained</label>
      <textarea
        id="text"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Paste an API doc, research abstract, job description..."
      />
      <div className="row">
        <div>
          <label htmlFor="level">Explanation level</label>
          <select id="level" value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="purpose">Purpose</label>
          <select id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
            {PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <button className="primary" type="submit" disabled={loading}>
        {loading ? 'Unpacking...' : 'Explain this'}
      </button>
    </form>
  );
}
