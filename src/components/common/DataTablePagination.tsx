import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export interface PaginationSliceResult<T> {
  pagedItems: T[];
  paginatedItems: T[];
  totalPages: number;
  safePage: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
}

/**
 * Slices a data array using a state-based page indexer to display only 10-15 rows per page.
 */
export function paginateArray<T>(
  items: T[],
  currentPage: number,
  pageSize: number = 12
): PaginationSliceResult<T> {
  const safeSize = Math.min(15, Math.max(10, Number(pageSize) || 12));
  const totalItems = Array.isArray(items) ? items.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, Number(currentPage) || 1), totalPages);
  const startIndex = (safePage - 1) * safeSize;
  const endIndex = Math.min(startIndex + safeSize, totalItems);
  const pagedItems = Array.isArray(items) ? items.slice(startIndex, endIndex) : [];

  return {
    pagedItems,
    paginatedItems: pagedItems,
    totalPages,
    safePage,
    startIndex,
    endIndex,
    totalItems,
  };
}

interface DataTablePaginationProps {
  totalItems: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  itemLabel?: string;
}

export const DataTablePagination: React.FC<DataTablePaginationProps> = ({
  totalItems,
  currentPage,
  pageSize = 12,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'records',
}) => {
  const safeSize = Math.min(15, Math.max(10, Number(pageSize) || 12));
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * safeSize + 1;
  const endItem = Math.min(safePage * safeSize, totalItems);

  // Build visible page number window (up to 5 page buttons)
  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="glass-text-container rounded-2xl px-4 py-3 border border-slate-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold text-slate-800 tabular-nums">
          Showing <strong className="font-black text-slate-950">{startItem}</strong>–
          <strong className="font-black text-slate-950">{endItem}</strong> of{' '}
          <strong className="font-black text-slate-950">{totalItems}</strong> {itemLabel}
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <label className="text-[11px] font-semibold text-slate-700">Rows per page:</label>
            <select
              value={safeSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 bg-white cursor-pointer"
            >
              <option value={10}>10 rows</option>
              <option value={12}>12 rows</option>
              <option value={15}>15 rows</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={safePage <= 1}
          title="First Page"
          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-slate-800 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronsLeft className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-slate-900 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              className={`w-8 h-8 rounded-lg font-mono font-bold text-xs transition-colors cursor-pointer tabular-nums ${
                num === safePage
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages}
          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-slate-900 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={safePage >= totalPages}
          title="Last Page"
          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-slate-800 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronsRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
