export default function ExplanationResult({ explanation, onSaveTerm }) {
  if (!explanation) return null;
  const { ai_response: r, id } = explanation;

  return (
    <div className="panel">
      <div className="result-section">
        <h3>Simple meaning</h3>
        <p>{r.simple_meaning}</p>
      </div>

      {r.jargon_terms?.length > 0 && (
        <div className="result-section">
          <h3>Jargon &amp; key terms</h3>
          <div className="term-list">
            {r.jargon_terms.map((t, i) => (
              <span className="term-chip" key={i}>
                <span><strong>{t.term}</strong> — {t.meaning}</span>
                {onSaveTerm && (
                  <button
                    className="save-btn"
                    onClick={() => onSaveTerm({ explanation_id: id, term: t.term, meaning: t.meaning })}
                  >
                    save
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="result-section">
        <h3>Context</h3>
        <p>{r.context}</p>
      </div>

      {r.examples?.length > 0 && (
        <div className="result-section">
          <h3>Examples &amp; analogies</h3>
          <ul className="example-list">
            {r.examples.map((ex, i) => <li key={i}>{ex}</li>)}
          </ul>
        </div>
      )}

      <div className="result-section">
        <h3>Practical relevance</h3>
        <p>{r.relevance}</p>
      </div>
    </div>
  );
}
