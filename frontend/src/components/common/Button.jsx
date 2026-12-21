
function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  startIcon = null,
  endIcon = null,
  className = '',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#29231f] text-white hover:bg-[#a37547]',
    secondary:
      'bg-[#f5eee6] text-[#29231f] hover:bg-[#eae0d4]',
    outline:
      'border border-[#29231f] bg-transparent text-[#29231f] hover:bg-[#29231f] hover:text-white',
    danger:
      'bg-red-600 text-white hover:bg-red-700',
    ghost:
      'bg-transparent text-[#29231f] hover:bg-[#f5eee6]',
  };

  const sizes = {
    sm: 'min-h-9 px-4 py-2 text-xs',
    md: 'min-h-11 px-6 py-3 text-sm',
    lg: 'min-h-12 px-8 py-4 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={[
        'inline-flex items-center justify-center gap-2',
        'rounded-lg font-semibold tracking-wide',
        'transition-all duration-300',
        'focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-[#a37547] focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        startIcon
      )}

      <span className="inline-flex items-center">
        {loading ? 'PLEASE WAIT...' : children}
      </span>

      {!loading && endIcon}
    </button>
  );
}

export default Button;
