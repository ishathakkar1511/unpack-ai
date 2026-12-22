// The fixed list of subject areas the AI must choose from. Keeping it to a short,
// fixed list is what makes "most-explained topics" chartable (free-text labels
// like "Web Security" vs "Security" would never group together).
export const TOPICS = [
  'Programming',
  'Web & APIs',
  'Data & Databases',
  'Security',
  'AI & ML',
  'Cloud & DevOps',
  'Science',
  'Business & Finance',
  'Law & Policy',
  'Health & Medicine',
  'Humanities',
  'Other',
];

// Whatever the AI returns, make it one of the allowed labels.
export function normalizeTopic(value) {
  const wanted = String(value || '').trim().toLowerCase();
  return TOPICS.find((topic) => topic.toLowerCase() === wanted) || 'Other';
}