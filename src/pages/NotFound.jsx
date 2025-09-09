import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="glass-effect rounded-2xl p-10 text-center">
      <div className="text-3xl font-bold text-white mb-2">404</div>
      <div className="text-gray-300 mb-4">Page not found</div>
      <Link to="/dashboard" className="text-yellow-300">Go to Dashboard</Link>
    </div>
  );
}


