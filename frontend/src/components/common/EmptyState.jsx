
import { PackageOpen } from 'lucide-react';
import Button from './Button';

function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'There is no data to display right now.',
  actionLabel,
  onAction,
  actionLink,
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
        <Icon size={28} strokeWidth={1.5} />
      </div>

      <h3 className="text-lg font-medium text-neutral-900">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
        {description}
      </p>

      {actionLabel && (onAction || actionLink) && (
        <div className="mt-6">
          {actionLink ? (
            <a
              href={actionLink}
              className="inline-flex bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              {actionLabel}
            </a>
          ) : (
            <Button onClick={onAction}>{actionLabel}</Button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
