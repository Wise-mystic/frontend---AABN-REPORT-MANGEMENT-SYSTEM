import React from 'react';

export default function Container({ children }) {
  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {children}
      </div>
    </div>
  );
}


