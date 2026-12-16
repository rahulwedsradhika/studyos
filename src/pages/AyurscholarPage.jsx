import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StudentAppShell from '../components/shell/StudentAppShell';

export default function AyurscholarPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <StudentAppShell>
        <div className="container py-5 text-center text-muted">Loading AyuScholar...</div>
      </StudentAppShell>
    );
  }

  if (!user?.ayurscholarEnabled) {
    return (
      <StudentAppShell>
        <div className="container py-5" style={{ maxWidth: 520 }}>
          <div className="card border-0 shadow-sm p-4 text-center">
            <div className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-light" style={{ width: 56, height: 56 }}>
              <Lock size={26} className="text-secondary" />
            </div>
            <h2 className="h5 fw-bold mb-2">AyuScholar Access Not Enabled</h2>
            <p className="text-muted small mb-4">
              AyuScholar content is only available when enabled for your account by the administrator.
            </p>
            <Link to="/app" className="btn btn-primary d-inline-flex align-items-center gap-2 mx-auto">
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </StudentAppShell>
    );
  }

  return (
    <StudentAppShell>
      <div style={{ width: '100%', height: 'calc(100dvh - 64px)', minHeight: 540, background: '#fff' }}>
        <iframe
          src="/ayurscholar/home"
          title="AyuScholar"
          style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
          allow="fullscreen; autoplay"
        />
      </div>
    </StudentAppShell>
  );
}
