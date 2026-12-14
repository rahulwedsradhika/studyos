import crypto from 'crypto';

function demoSessionSecret() {
  return process.env.AUTH_SESSION_SECRET || process.env.SESSION_SECRET || process.env.ADMIN_JWT_SECRET || 'pratyaksh_demo_fallback_secret';
}

export async function ensureDemoLinksTable(db) {
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS demo_links (
        id VARCHAR(100) PRIMARY KEY,
        token VARCHAR(128) NOT NULL UNIQUE,
        label VARCHAR(200) NOT NULL,
        student_name VARCHAR(200) NULL,
        student_phone VARCHAR(40) NULL,
        notes TEXT NULL,
        expires_at VARCHAR(64) NOT NULL,
        is_revoked TINYINT(1) NOT NULL DEFAULT 0,
        use_count INT NOT NULL DEFAULT 0,
        last_used_at VARCHAR(64) NULL,
        created_by VARCHAR(200) NULL,
        created_at VARCHAR(64) NOT NULL
      )
    `).run();
  } catch (err) {
    console.warn('[DemoLinks] Table initialization warning:', err.message);
  }
}

export function signDemoSessionToken(linkId, expiresAt) {
  const expMs = new Date(expiresAt).getTime();
  const payload = Buffer.from(JSON.stringify({ id: linkId, exp: expMs }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', demoSessionSecret()).update(payload).digest('base64url');
  return `demo_${payload}.${sig}`;
}

export async function verifyDemoSessionToken(db, token) {
  if (!token || typeof token !== 'string' || !token.startsWith('demo_')) return null;
  const raw = token.slice(5);
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return null;

  const expected = crypto.createHmac('sha256', demoSessionSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!decoded?.id || !decoded?.exp || Date.now() > Number(decoded.exp)) return null;

  const link = await db.prepare('SELECT * FROM demo_links WHERE id = ?').get(decoded.id);
  if (!link || Number(link.is_revoked) === 1) return null;
  if (new Date(link.expires_at).getTime() <= Date.now()) return null;

  return {
    id: `demo_guest_${link.id}`,
    email: `demo+${link.id}@ayurvedasidhi.com`,
    full_name: link.student_name || link.label || 'Demo Scholar',
    role: 'demo_student',
    email_verified: 1,
    is_suspended: 0,
    is_demo: true,
    demo_link_id: link.id,
    demo_expires_at: link.expires_at
  };
}

function linkStatus(row) {
  if (Number(row.is_revoked) === 1) return 'revoked';
  if (new Date(row.expires_at).getTime() <= Date.now()) return 'expired';
  return 'active';
}

function formatDemoLink(row) {
  return {
    id: row.id,
    token: row.token,
    label: row.label,
    studentName: row.student_name || '',
    studentPhone: row.student_phone || '',
    notes: row.notes || '',
    expiresAt: row.expires_at,
    isRevoked: Number(row.is_revoked) === 1,
    status: linkStatus(row),
    useCount: Number(row.use_count) || 0,
    lastUsedAt: row.last_used_at || null,
    createdBy: row.created_by || '',
    createdAt: row.created_at
  };
}

export function installDemoLinks(app, db, requireAdminAuth) {
  // Admin: List all demo links
  app.get('/api/admin/demo-links', requireAdminAuth, async (_req, res) => {
    try {
      const rows = await db.prepare('SELECT * FROM demo_links ORDER BY created_at DESC').all();
      return res.json({ status: true, data: rows.map(formatDemoLink) });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  });

  // Admin: Create a new demo link with custom expiry
  app.post('/api/admin/demo-links', requireAdminAuth, async (req, res) => {
    try {
      const label = String(req.body?.label || '').trim().slice(0, 200);
      const studentName = String(req.body?.studentName || '').trim().slice(0, 200);
      const studentPhone = String(req.body?.studentPhone || '').trim().slice(0, 40);
      const notes = String(req.body?.notes || '').trim().slice(0, 1000);
      const expiresInHours = Number(req.body?.expiresInHours);
      const explicitExpiresAt = req.body?.expiresAt ? new Date(req.body.expiresAt) : null;

      if (!label) {
        return res.status(400).json({ status: false, error: 'A demo link label (e.g. Student Name or Batch Demo) is required.' });
      }

      let expiresAtDate;
      if (explicitExpiresAt && !Number.isNaN(explicitExpiresAt.getTime())) {
        expiresAtDate = explicitExpiresAt;
      } else {
        const hours = Number.isFinite(expiresInHours) && expiresInHours > 0 ? Math.min(expiresInHours, 24 * 90) : 24;
        expiresAtDate = new Date(Date.now() + hours * 3600 * 1000);
      }

      if (expiresAtDate.getTime() <= Date.now() + 60 * 1000) {
        return res.status(400).json({ status: false, error: 'Expiry time must be in the future.' });
      }

      const id = `demo_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const token = crypto.randomBytes(16).toString('base64url');
      const now = new Date().toISOString();
      const expiresAt = expiresAtDate.toISOString();
      const createdBy = req.adminUser?.email || req.adminUser?.fullName || 'admin';

      await db.prepare(`
        INSERT INTO demo_links (id, token, label, student_name, student_phone, notes, expires_at, is_revoked, use_count, last_used_at, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, NULL, ?, ?)
      `).run(id, token, label, studentName || null, studentPhone || null, notes || null, expiresAt, createdBy, now);

      const created = await db.prepare('SELECT * FROM demo_links WHERE id = ?').get(id);
      return res.json({ status: true, data: formatDemoLink(created) });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  });

  // Admin: Extend expiry or revoke/reactivate demo link
  app.patch('/api/admin/demo-links/:id', requireAdminAuth, async (req, res) => {
    try {
      const existing = await db.prepare('SELECT * FROM demo_links WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ status: false, error: 'Demo link not found.' });

      let nextExpiresAt = existing.expires_at;
      if (req.body?.extendHours) {
        const addHrs = Math.min(Math.max(Number(req.body.extendHours) || 24, 1), 24 * 90);
        const baseMs = Math.max(Date.now(), new Date(existing.expires_at).getTime());
        nextExpiresAt = new Date(baseMs + addHrs * 3600 * 1000).toISOString();
      } else if (req.body?.expiresAt) {
        const parsed = new Date(req.body.expiresAt);
        if (Number.isNaN(parsed.getTime())) return res.status(400).json({ status: false, error: 'Invalid expiry date.' });
        nextExpiresAt = parsed.toISOString();
      }

      const nextRevoked = typeof req.body?.isRevoked === 'boolean' ? (req.body.isRevoked ? 1 : 0) : Number(existing.is_revoked);

      await db.prepare('UPDATE demo_links SET expires_at = ?, is_revoked = ? WHERE id = ?').run(nextExpiresAt, nextRevoked, existing.id);
      const updated = await db.prepare('SELECT * FROM demo_links WHERE id = ?').get(existing.id);
      return res.json({ status: true, data: formatDemoLink(updated) });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  });

  // Admin: Delete demo link
  app.delete('/api/admin/demo-links/:id', requireAdminAuth, async (req, res) => {
    try {
      await db.prepare('DELETE FROM demo_links WHERE id = ?').run(req.params.id);
      return res.json({ status: true });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  });

  // Public: Activate a demo link for a prospective student
  app.post('/api/public/demo/activate', async (req, res) => {
    try {
      const token = String(req.body?.token || '').trim();
      if (!token) return res.status(400).json({ status: false, message: 'Demo token is required.' });

      const link = await db.prepare('SELECT * FROM demo_links WHERE token = ?').get(token);
      if (!link) {
        return res.status(404).json({ status: false, message: 'This demo link is invalid or no longer exists.' });
      }
      if (Number(link.is_revoked) === 1) {
        return res.status(403).json({ status: false, message: 'This demo link has been deactivated by the administrator.' });
      }
      if (new Date(link.expires_at).getTime() <= Date.now()) {
        return res.status(403).json({ status: false, message: 'This demo link has expired. Choose a membership plan or request a new demo link.' });
      }

      const now = new Date().toISOString();
      await db.prepare('UPDATE demo_links SET use_count = COALESCE(use_count, 0) + 1, last_used_at = ? WHERE id = ?').run(now, link.id);

      const sessionToken = signDemoSessionToken(link.id, link.expires_at);
      return res.json({
        status: true,
        token: sessionToken,
        demo: {
          label: link.label,
          studentName: link.student_name || link.label,
          expiresAt: link.expires_at
        }
      });
    } catch (err) {
      return res.status(500).json({ status: false, message: err.message });
    }
  });
}
