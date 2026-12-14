import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveApiUrl } from '../services/apiBase';

export default function DemoAccessPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { refreshStudentState } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function activate() {
      try {
        const res = await fetch(resolveApiUrl('/api/public/demo/activate'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.status || !data?.token) {
          if (active) setError(data?.message || 'This demo link is invalid or has expired.');
          return;
        }
        localStorage.setItem('ayur_auth_token', data.token);
        await refreshStudentState();
        if (active) navigate('/app', { replace: true });
      } catch {
        if (active) setError('Unable to activate demo link right now. Please try again.');
      }
    }
    activate();
    return () => {
      active = false;
    };
  }, [token, navigate, refreshStudentState]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backgroundColor: 'var(--bg-canvas, #F8F7F4)' }}>
      <div className="editorial-card text-center p-5" style={{ maxWidth: '460px', width: '100%' }}>
        {error ? (
          <>
            <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Demo Link Unavailable
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/pricing" className="editorial-btn editorial-btn-primary">
                <span>View Membership Plans</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/login" className="editorial-btn editorial-btn-secondary">
                Sign In
              </Link>
            </div>
          </>
        ) : (
          <>
            <Sparkles size={38} color="var(--brand-terracotta, #b45309)" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
              Opening Classroom Demo...
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Preparing your temporary preview access to Pratyaksh Ayurveda.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
