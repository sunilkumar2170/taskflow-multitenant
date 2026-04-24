import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// This page handles the redirect from Google OAuth
// Backend redirects here with token + user info in query params
export default function GoogleSuccess() {
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token  = params.get('token');
    const userId = params.get('userId');
    const name   = params.get('name');
    const email  = params.get('email');
    const role   = params.get('role');
    const orgId  = params.get('orgId');

    if (token && userId) {
      const userData = {
        id: userId,
        name: decodeURIComponent(name || ''),
        email: decodeURIComponent(email || ''),
        role: role || 'member',
        organization_id: orgId,
        organization: null,
      };

      loginWithToken(token, userData);
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/login?error=google_failed', { replace: true });
    }
  }, [params, loginWithToken, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Signing you in with Google...</p>
      </div>
    </div>
  );
}
