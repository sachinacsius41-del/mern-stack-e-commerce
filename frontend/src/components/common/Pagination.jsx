import { ChevronLeft, ChevronRight } from 'lucide-react';

function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  siblingCount = 1,
}) {
  if (totalPages <= 1) return null;

  const pages = [];

  const start = Math.max(1, currentPage - siblingCount);
  const end = Math.min(totalPages, currentPage + siblingCount);

  if (start > 1) {
    pages.push(1);

    if (start > 2) {
      pages.push('start-ellipsis');
    }
  }

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < totalPages) {
    if (end < totalPages - 1) {
      pages.push('end-ellipsis');
    }

    pages.push(totalPages);
  }

  const baseButton =
    'inline-flex h-10 items-center justify-center rounded-xl border ' +
    'text-xs font-medium transition-all duration-300 ' +
    'focus-visible:outline-none focus-visible:ring-2 ' +
    'focus-visible:ring-[#a37547]/40 focus-visible:ring-offset-2';

  const inactiveButton =
    'border-[#e5ded4] bg-white text-[#625b52] ' +
    'shadow-[0_2px_5px_rgba(36,33,29,0.05)] ' +
    'hover:border-[#a37547] hover:bg-[#f8f3ec] ' +
    'hover:text-[#8f623b] ' +
    'hover:shadow-[0_4px_12px_rgba(163,117,71,0.15)]';

  const activeButton =
    'border-[#a37547] bg-[#24211d] text-white ' +
    'shadow-[0_4px_12px_rgba(36,33,29,0.22)]';

  const disabledButton =
    'disabled:cursor-not-allowed disabled:opacity-40 ' +
    'disabled:shadow-none disabled:hover:border-[#e5ded4] ' +
    'disabled:hover:bg-white disabled:hover:text-[#625b52]';

  return (
    <nav
      aria-label="Pagination"
      className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#e5ded4] bg-gradient-to-br from-white via-[#fdfbf8] to-[#f5f0e9] p-2.5 shadow-[0_8px_24px_rgba(36,33,29,0.08)] sm:gap-2.5 sm:p-3"
    >
      {/* Previous page */}
      <button
        type="button"
        aria-label="Previous page"
        disabled={currentPage <= 1}
        onClick={() => onPageChange?.(currentPage - 1)}
        className={`${baseButton} ${inactiveButton} ${disabledButton} gap-1.5 px-3 sm:px-4`}
      >
        <ChevronLeft size={16} strokeWidth={1.8} />

        <span className="hidden sm:inline">
          Previous
        </span>
      </button>

      {/* Page numbers */}
      {pages.map((page) =>
        typeof page === 'string' ? (
          <span
            key={page}
            aria-hidden="true"
            className="inline-flex h-10 min-w-6 items-center justify-center text-sm tracking-widest text-[#a3988b]"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            type="button"
            aria-label={`Page ${page}`}
            aria-current={currentPage === page ? 'page' : undefined}
            onClick={() => onPageChange?.(page)}
            className={`${baseButton} min-w-10 px-3 ${
              currentPage === page
                ? activeButton
                : inactiveButton
            }`}
          >
            {page}
          </button>
        ),
      )}

      {/* Next page */}
      <button
        type="button"
        aria-label="Next page"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange?.(currentPage + 1)}
        className={`${baseButton} ${inactiveButton} ${disabledButton} gap-1.5 px-3 sm:px-4`}
      >
        <span className="hidden sm:inline">
          Next
        </span>

        <ChevronRight size={16} strokeWidth={1.8} />
      </button>
    </nav>
  );
}

export default Pagination;