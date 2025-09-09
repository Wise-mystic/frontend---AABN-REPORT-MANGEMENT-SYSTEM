import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ user, loading = false, children }) {
  const location = useLocation();
  if (loading) {
    return <div className="glass-effect rounded-2xl p-6 text-gray-300">Loading...</div>;
  }
  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }
  return children;
}


