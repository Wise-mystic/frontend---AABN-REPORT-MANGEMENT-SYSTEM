import React from 'react';
import Auth from '@/components/Auth';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AuthPage({ onAuthenticated, setAuthLoading }) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  function handleAuthenticated(user) {
    onAuthenticated?.(user);
    setAuthLoading?.(false);
    navigate(from, { replace: true });
  }

  return (
    <div className="max-w-7xl mx-auto">
      <Auth onAuthenticated={handleAuthenticated} />
    </div>
  );
}


