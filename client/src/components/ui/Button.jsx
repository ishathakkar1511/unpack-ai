export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium tracking-wide transition-transform duration-150 enabled:active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-accent text-ink hover:bg-accent-soft',
    secondary:
      'border border-line text-cream hover:border-accent/60 hover:text-accent-soft',
    ghost: 'border border-line text-muted hover:border-cream/40 hover:text-cream',
    danger: 'border border-line text-muted hover:border-danger hover:text-danger',
  };

  return (
    <button type={type} className={`${base} ${variants[variant] || variants.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
