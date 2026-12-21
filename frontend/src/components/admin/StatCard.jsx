
function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  trendType = 'positive',
  loading = false,
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 transition hover:shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-neutral-500">{title}</p>

          {loading ? (
            <div className="mt-3 h-8 w-28 animate-pulse rounded bg-neutral-100" />
          ) : (
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">
              {value ?? '—'}
            </h3>
          )}

          {description && (
            <p className="mt-2 text-xs text-neutral-400">{description}</p>
          )}
        </div>

        {Icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
            <Icon size={20} strokeWidth={1.7} />
          </div>
        )}
      </div>

      {trend && (
        <p
          className={`mt-4 text-xs font-medium ${
            trendType === 'negative' ? 'text-red-600' : 'text-green-700'
          }`}
        >
          {trend}
        </p>
      )}
    </div>
  );
}

export default StatCard;
