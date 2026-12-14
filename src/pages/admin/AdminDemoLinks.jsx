import React, { useEffect, useState } from 'react';
import { Link2, Copy, Check, Plus, Trash2, Clock, ShieldOff, RefreshCw, ExternalLink } from 'lucide-react';
import { adminFetch } from '../../services/adminFetch';

const PRESET_HOURS = [
  { label: '2 Hours', value: 2 },
  { label: '6 Hours', value: 6 },
  { label: '24 Hours', value: 24 },
  { label: '48 Hours', value: 48 },
  { label: '7 Days', value: 168 },
  { label: 'Custom', value: 'custom' }
];

function formatRemaining(expiresAt, status) {
  if (status === 'revoked') return 'Revoked';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m left`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return `${hrs}h ${mins % 60}m left`;
  const days = Math.floor(hrs / 24);
  return `${days}d ${hrs % 24}h left`;
}

export default function AdminDemoLinks() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const [label, setLabel] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [preset, setPreset] = useState(24);
  const [customExpiresAt, setCustomExpiresAt] = useState('');

  const loadLinks = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminFetch('/api/admin/demo-links');
      const data = await res.json();
      if (data?.status && Array.isArray(data.data)) {
        setLinks(data.data);
      } else {
        setError(data?.error || 'Could not load demo links.');
      }
    } catch {
      setError('Failed to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const buildShareUrl = (token) => `${window.location.origin}/#/demo/${token}`;

  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(item.token));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(''), 2200);
    } catch {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!label.trim()) {
      setError('Please enter a label for this demo link.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const payload = {
        label: label.trim(),
        studentName: studentName.trim(),
        studentPhone: studentPhone.trim(),
        notes: notes.trim()
      };
      if (preset === 'custom') {
        if (!customExpiresAt) {
          setError('Please select a custom expiry date & time.');
          setCreating(false);
          return;
        }
        payload.expiresAt = new Date(customExpiresAt).toISOString();
      } else {
        payload.expiresInHours = preset;
      }

      const res = await adminFetch('/api/admin/demo-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data?.status) {
        setError(data?.error || 'Could not create demo link.');
        return;
      }
      setLinks((prev) => [data.data, ...prev]);
      setLabel('');
      setStudentName('');
      setStudentPhone('');
      setNotes('');
      handleCopy(data.data);
    } catch {
      setError('Network error while creating demo link.');
    } finally {
      setCreating(false);
    }
  };

  const handleExtend = async (item, hours = 24) => {
    try {
      const res = await adminFetch(`/api/admin/demo-links/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extendHours: hours, isRevoked: false })
      });
      const data = await res.json();
      if (data?.status && data.data) {
        setLinks((prev) => prev.map((x) => (x.id === item.id ? data.data : x)));
      }
    } catch {}
  };

  const handleToggleRevoke = async (item) => {
    try {
      const res = await adminFetch(`/api/admin/demo-links/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRevoked: !item.isRevoked })
      });
      const data = await res.json();
      if (data?.status && data.data) {
        setLinks((prev) => prev.map((x) => (x.id === item.id ? data.data : x)));
      }
    } catch {}
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete demo link "${item.label}"?`)) return;
    try {
      const res = await adminFetch(`/api/admin/demo-links/${item.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data?.status) {
        setLinks((prev) => prev.filter((x) => x.id !== item.id));
      }
    } catch {}
  };

  const activeCount = links.filter((l) => l.status === 'active').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--admin-text-primary)', margin: 0 }}>
            Student Demo Links
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-secondary)', margin: '0.25rem 0 0' }}>
            Generate time-limited preview links so prospective students can explore the classroom before purchasing.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="admin-badge admin-badge-success">{activeCount} Active</span>
          <button type="button" onClick={loadLinks} className="admin-btn admin-btn-secondary" style={{ fontSize: '0.82rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-card" style={{ borderColor: 'rgba(220,38,38,0.4)', backgroundColor: 'rgba(220,38,38,0.08)', color: '#ef4444', padding: '0.85rem 1rem', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {/* Create Demo Link Form */}
      <div className="admin-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 650, color: 'var(--admin-text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={16} /> Create New Demo Link
        </h3>
        <form onSubmit={handleCreate} className="row g-3">
          <div className="col-12 col-md-4">
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--admin-text-secondary)', display: 'block', marginBottom: '0.35rem' }}>
              Link Label *
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. AIAPGET Demo - Dr. Sharma"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--admin-text-secondary)', display: 'block', marginBottom: '0.35rem' }}>
              Prospect Name (optional)
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Dr. Priya Verma"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--admin-text-secondary)', display: 'block', marginBottom: '0.35rem' }}>
              Phone / WhatsApp (optional)
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="+91 98765 43210"
              value={studentPhone}
              onChange={(e) => setStudentPhone(e.target.value)}
            />
          </div>

          <div className="col-12">
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--admin-text-secondary)', display: 'block', marginBottom: '0.45rem' }}>
              Expiry Duration
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {PRESET_HOURS.map((p) => (
                <button
                  key={String(p.value)}
                  type="button"
                  onClick={() => setPreset(p.value)}
                  className={`admin-btn ${preset === p.value ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
                >
                  {p.label}
                </button>
              ))}
              {preset === 'custom' && (
                <input
                  type="datetime-local"
                  className="form-control"
                  style={{ maxWidth: '240px' }}
                  value={customExpiresAt}
                  onChange={(e) => setCustomExpiresAt(e.target.value)}
                  required
                />
              )}
            </div>
          </div>

          <div className="col-12 col-md-9">
            <input
              type="text"
              className="form-control"
              placeholder="Internal notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-3 d-flex justify-content-end">
            <button type="submit" disabled={creating} className="admin-btn admin-btn-primary w-100">
              <Link2 size={15} />
              <span>{creating ? 'Generating...' : 'Generate & Copy Link'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Demo Links List */}
      <div className="admin-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 650, color: 'var(--admin-text-primary)', marginBottom: '1rem' }}>
          Generated Demo Links ({links.length})
        </h3>
        {loading ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-secondary)' }}>Loading demo links...</p>
        ) : links.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-secondary)' }}>
            No demo links created yet. Use the form above to generate your first time-limited demo link.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle" style={{ color: 'var(--admin-text-primary)', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--admin-border-subtle)', color: 'var(--admin-text-secondary)' }}>
                  <th>Label / Prospect</th>
                  <th>Status</th>
                  <th>Expiry</th>
                  <th>Visits</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--admin-border-subtle)' }}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.label}</div>
                      {(item.studentName || item.studentPhone) && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--admin-text-secondary)' }}>
                          {[item.studentName, item.studentPhone].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', wordBreak: 'break-all', marginTop: '0.2rem' }}>
                        {buildShareUrl(item.token)}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.status === 'active'
                            ? 'admin-badge-success'
                            : item.status === 'revoked'
                            ? 'admin-badge-danger'
                            : 'admin-badge-warning'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{formatRemaining(item.expiresAt, item.status)}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-secondary)' }}>
                        {new Date(item.expiresAt).toLocaleString()}
                      </div>
                    </td>
                    <td>{item.useCount}</td>
                    <td className="text-end">
                      <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          className="admin-btn admin-btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                          title="Copy shareable link"
                        >
                          {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a
                          href={buildShareUrl(item.token)}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn admin-btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                          title="Open demo link"
                        >
                          <ExternalLink size={13} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleExtend(item, 24)}
                          className="admin-btn admin-btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                          title="Extend by 24 hours"
                        >
                          <Clock size={13} /> +24h
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleRevoke(item)}
                          className="admin-btn admin-btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                          title={item.isRevoked ? 'Reactivate' : 'Revoke'}
                        >
                          <ShieldOff size={13} /> {item.isRevoked ? 'Enable' : 'Revoke'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="admin-btn admin-btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', color: '#ef4444' }}
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
