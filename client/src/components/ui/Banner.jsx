export default function Banner({ children, tone = 'error' }) {
  const styles =
    tone === 'success'
      ? 'border-sage/40 bg-sage/10 text-sage'
      : 'border-danger/40 bg-danger/10 text-danger';

  return (
    <div role="alert" className={`mb-4 border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
