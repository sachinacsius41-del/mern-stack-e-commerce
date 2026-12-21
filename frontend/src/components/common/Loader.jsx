
function Loader({
  size = 'md',
  fullScreen = false,
  text = 'Please wait...',
  label,
}) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`animate-spin rounded-full border-neutral-200 border-t-neutral-900 ${sizes[size] || sizes.md}`}
      />
      {(label || text) && (
        <p className="text-xs tracking-wide text-neutral-500">
          {label || text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}

export default Loader;
