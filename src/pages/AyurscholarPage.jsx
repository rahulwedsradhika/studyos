import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StudentAppShell from '../components/shell/StudentAppShell';

export default function AyurscholarPage() {
  const { user, loading } = useAuth();
  const iframeRef = useRef(null);

  const handleBack = () => {
    try {
      const win = iframeRef.current?.contentWindow;
      const doc = win?.document;
      if (doc) {
        // 1. Dismiss topmost open Ionic modal (e.g. video player / query / notes modal)
        const modals = Array.from(doc.querySelectorAll('ion-modal'));
        const openModal = modals.reverse().find((m) => m.classList.contains('show-modal') || getComputedStyle(m).display !== 'none');
        if (openModal && typeof openModal.dismiss === 'function') {
          openModal.dismiss();
          return;
        }
        // 2. Click the topmost visible Ionic back button in the active page
        const backBtns = Array.from(doc.querySelectorAll('ion-back-button, button[aria-label="back"], .back-btn, ion-header img[src*="ic_back"]'));
        const visibleBack = backBtns.reverse().find((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });
        if (visibleBack) {
          (visibleBack.closest('button, ion-back-button, ion-button') || visibleBack).click();
          return;
        }
      }
      if (win && win.history && win.history.length > 1) {
        win.history.back();
        return;
      }
      if (iframeRef.current) {
        iframeRef.current.src = '/ayurscholar/home';
      }
    } catch {
      if (iframeRef.current) {
        iframeRef.current.src = '/ayurscholar/home';
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100dvh', background: '#f8fafc' }}>
        <div className="text-muted">Loading AyuScholar...</div>
      </div>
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
              <span>Back to Pratyaksh</span>
            </Link>
          </div>
        </div>
      </StudentAppShell>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', background: '#fff', zIndex: 1050 }}>
      <div
        style={{
          height: 44,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          background: '#0f172a',
          color: '#fff',
          fontSize: '0.82rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={handleBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.22)',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.76rem',
              cursor: 'pointer'
            }}
            title="Go back to previous AyuScholar screen"
          >
            <ArrowLeft size={13} />
            <span>Back</span>
          </button>
          <span style={{ fontWeight: 600, letterSpacing: '0.01em' }}>AyuScholar</span>
        </div>
        <Link
          to="/app"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: 999,
            background: '#2563eb',
            color: '#fff',
            fontWeight: 600,
            fontSize: '0.76rem',
            textDecoration: 'none'
          }}
        >
          <ArrowLeftRight size={13} />
          <span>Switch to Pratyaksh</span>
        </Link>
      </div>
      <iframe
        ref={iframeRef}
        src="/ayurscholar/home"
        title="AyuScholar"
        style={{ flex: 1, width: '100%', height: '100%', border: 'none', display: 'block' }}
        allow="fullscreen; autoplay"
      />
    </div>
  );
}
