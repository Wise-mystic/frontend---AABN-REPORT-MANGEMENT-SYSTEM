import React from 'react';

export function CardSkeleton({ rows = 3 }) {
  return (
    <div className="glass-effect rounded-2xl p-6 animate-pulse">
      <div className="h-6 w-1/3 bg-white/10 rounded mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-4 w-full bg-white/10 rounded mb-2" />
      ))}
    </div>
  );
}

export function ListSkeleton({ items = 5 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="h-16 bg-white/10 rounded-xl" />
      ))}
    </div>
  );
}


