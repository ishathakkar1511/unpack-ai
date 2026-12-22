import { useCallback, useRef, useState } from 'react';
import { searchKnowledge } from '../api/search.js';

// Search state for one page. scope is 'history' or 'terms'.
// `results` is null when no search is active, otherwise an array.
export default function useKnowledgeSearch(scope) {
  const [query, setQuery] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [results, setResults] = useState(null);
  const [semantic, setSemantic] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const run = useCallback(async () => {
    const q = query.trim();
    if (!q) return;

    const id = ++requestId.current;
    setSearching(true);
    setError('');

    try {
      const data = await searchKnowledge(q, scope);
      if (id !== requestId.current) return; // a newer search (or a clear) won
      setResults(scope === 'terms' ? data.terms : data.explanations);
      setSemantic(data.semantic);
      setSearchedQuery(q);
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err.response?.data?.error || 'Search failed. Please try again.');
    } finally {
      if (id === requestId.current) setSearching(false);
    }
  }, [query, scope]);

  const clear = useCallback(() => {
    requestId.current += 1; // ignore any search still in flight
    setQuery('');
    setSearchedQuery('');
    setResults(null);
    setError('');
    setSearching(false);
  }, []);

  // Keeps the result list in sync when an item is deleted while searching.
  const removeResult = useCallback((id) => {
    setResults((prev) => (prev ? prev.filter((item) => item.id !== id) : prev));
  }, []);

  return { query, setQuery, searchedQuery, results, semantic, searching, error, run, clear, removeResult };
}