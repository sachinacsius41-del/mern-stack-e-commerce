
import { ChevronLeft, ChevronRight } from 'lucide-react';

function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found.',
  rowKey = '_id',
  pagination,
  onPageChange,
}) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-10 animate-pulse rounded bg-neutral-100"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {data.length > 0 ? (
              data.map((row, index) => (
                <tr
                  key={row[rowKey] || row.id || index}
                  className="transition hover:bg-neutral-50"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-5 py-4 text-sm text-neutral-700"
                    >
                      {column.render
                        ? column.render(row, index)
                        : row[column.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="px-5 py-14 text-center text-sm text-neutral-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-3 border-t border-neutral-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            Page {pagination.page || 1} of {pagination.pages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={(pagination.page || 1) <= 1}
              onClick={() => onPageChange?.((pagination.page || 1) - 1)}
              className="flex items-center gap-1 border border-neutral-200 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <button
              type="button"
              disabled={(pagination.page || 1) >= (pagination.pages || 1)}
              onClick={() => onPageChange?.((pagination.page || 1) + 1)}
              className="flex items-center gap-1 border border-neutral-200 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
