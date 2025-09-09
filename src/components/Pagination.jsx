import React from 'react';

export default function Pagination({ page, limit, total, onPageChange }) {
  if (!total || total <= limit) return null;
  const totalPages = Math.ceil(total / limit);
  return (
    <div className="mt-6 flex items-center justify-center gap-2">
      <button
        className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-gray-200 disabled:opacity-40"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
      >
        Prev
      </button>
      <span className="text-gray-300 text-sm">Page {page} of {totalPages}</span>
      <button
        className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-gray-200 disabled:opacity-40"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </div>
  );
}


