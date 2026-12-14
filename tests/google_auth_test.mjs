import assert from 'assert';
import { db } from '../server/db.js';
import { 
  validateGoogleClientId, 
  resolveGoogleStudent, 
  getGoogleAuthSettings, 
  updateGoogleAuthSettings 
} from '../server/googleAuthService.js';

const API_BASE = 'http://localhost:3001/api';

async function runTestSuite() {
  console.log('================================================================');
  console.log('AYURVEDASIDHI GOOGLE LOGIN & ADMIN CONFIGURATION TEST SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function test(description, fn) {
    totalTests++;
    try {
      fn();
      console.log(`[PASS] TEST ${totalTests}: ${description}`);
      passedTests++;
    } catch (err) {
      console.error(`[FAIL] TEST ${totalTests}: ${description}`);
      console.error(`       Error: ${err.message}`);
    }
  }

  async function asyncTest(description, fn) {
    totalTests++;
    try {
      await fn();
      console.log(`[PASS] TEST ${totalTests}: ${description}`);
      passedTests++;
    } catch (err) {
      console.error(`[FAIL] TEST ${totalTests}: ${description}`);
      console.error(`       Error: ${err.message}`);
    }
  }

  // --------------------------------------------------------------------------
  // PART 1: Format Validation Unit Tests
  // --------------------------------------------------------------------------
  console.log('--- PART 1: Google Client ID Format Validation ---');

  test('Valid Google Web Client ID is accepted', () => {
    const res = validateGoogleClientId('1084291829102-abc123xyz.apps.googleusercontent.com');
    assert.strictEqual(res.valid, true);
    assert.strictEqual(res.clientId, '1084291829102-abc123xyz.apps.googleusercontent.com');
  });

  test('Empty string is rejected', () => {
    const res = validateGoogleClientId('');
    assert.strictEqual(res.valid, false);
  });

  test('Arbitrary URL is rejected', () => {
    const res = validateGoogleClientId('https://evil-attacker.com/oauth');
    assert.strictEqual(res.valid, false);
  });

  test('HTML / XSS injection is rejected', () => {
    const res = validateGoogleClientId('<script>alert("hack")</script>.apps.googleusercontent.com');
    assert.strictEqual(res.valid, false);
  });

  test('Missing .apps.googleusercontent.com suffix is rejected', () => {
    const res = validateGoogleClientId('1084291829102-abc123xyz.google.com');
    assert.strictEqual(res.valid, false);
  });

  // --------------------------------------------------------------------------
  // PART 2: Admin Authentication & Settings API
  // --------------------------------------------------------------------------
  console.log('\n--- PART 2: Admin Authentication & Settings API ---');

  let adminToken = '';
  await asyncTest('Super Admin login returns valid administrative session token', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
    });
    const data = await res.json();
    assert.strictEqual(data.status, true);
    assert.ok(data.token.startsWith('adm_token_'));
    adminToken = data.token;
  });

  await asyncTest('GET /api/admin/auth/google/settings returns configuration model', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const data = await res.json();
    assert.strictEqual(data.status, true);
    assert.strictEqual(data.data.provider, 'google');
    assert.ok(Array.isArray(data.data.registeredOrigins));
    assert.strictEqual(data.data.registeredOrigins.length, 2);
  });

  await asyncTest('PUT /api/admin/auth/google/settings rejects invalid client ID', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ clientId: 'invalid-client-id', isEnabled: true })
    });
    const data = await res.json();
    assert.strictEqual(data.status, false);
  });

  const testValidClientId = '9876543210-ayurvedasidhitest123.apps.googleusercontent.com';
  await asyncTest('PUT /api/admin/auth/google/settings saves valid Client ID to database', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ clientId: testValidClientId, isEnabled: true })
    });
    const data = await res.json();
    assert.strictEqual(data.status, true);
    assert.strictEqual(data.data.clientId, testValidClientId);
    assert.strictEqual(data.data.isEnabled, true);
    assert.strictEqual(data.data.status, 'Enabled');
  });

  // --------------------------------------------------------------------------
  // PART 3: Public Providers Endpoint
  // --------------------------------------------------------------------------
  console.log('\n--- PART 3: Public Providers Endpoint Synchronization ---');

  await asyncTest('GET /api/public/auth/providers exposes Google when enabled', async () => {
    const res = await fetch(`${API_BASE}/public/auth/providers`);
    const data = await res.json();
    assert.strictEqual(data.status, true);
    assert.strictEqual(data.providers.google.enabled, true);
    assert.strictEqual(data.providers.google.clientId, testValidClientId);
  });

  await asyncTest('Disabling Google Login in admin panel hides it from public endpoint', async () => {
    // Disable in admin settings
    const putRes = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ clientId: testValidClientId, isEnabled: false })
    });
    const putData = await putRes.json();
    assert.strictEqual(putData.data.isEnabled, false);

    // Verify public endpoint
    const pubRes = await fetch(`${API_BASE}/public/auth/providers`);
    const pubData = await pubRes.json();
    assert.strictEqual(pubData.providers.google.enabled, false);
    assert.strictEqual(pubData.providers.google.clientId, null);
  });

  // Re-enable for subsequent authentication tests
  await asyncTest('Re-enabling Google Login in admin panel updates status back to Enabled', async () => {
    const putRes = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ clientId: testValidClientId, isEnabled: true })
    });
    const putData = await putRes.json();
    assert.strictEqual(putData.data.isEnabled, true);
  });

  // --------------------------------------------------------------------------
  // PART 4: Student Account Resolution & Account Linking
  // --------------------------------------------------------------------------
  console.log('\n--- PART 4: Student Database Integration & Identity Mapping ---');

  const testGoogleSub = `goog_sub_${Date.now()}`;
  const testGoogleEmail = `scholar.google.${Date.now()}@test.ayurvedasidhi.com`;

  test('New Google student creation creates student record and identity link without paid membership', () => {
    const profile = {
      sub: testGoogleSub,
      email: testGoogleEmail,
      emailVerified: true,
      fullName: 'Dr. Test Google Scholar',
      picture: 'https://lh3.googleusercontent.com/test-avatar.jpg'
    };

    const result = resolveGoogleStudent(profile, '127.0.0.1');
    assert.strictEqual(result.isNewUser, true);
    assert.ok(result.student.id.startsWith('student_goog_'));
    assert.strictEqual(result.student.email, testGoogleEmail);
    assert.strictEqual(result.student.auth_provider, 'google');
    assert.strictEqual(result.student.email_verified, 1);
    assert.strictEqual(result.student.role, 'student');

    // Verify identity link in user_auth_identities table
    const identity = db.prepare("SELECT * FROM user_auth_identities WHERE provider = 'google' AND provider_subject = ?").get(testGoogleSub);
    assert.ok(identity, 'Identity mapping row created in user_auth_identities');
    assert.strictEqual(identity.student_id, result.student.id);

    // Verify that NO membership is automatically granted
    const membership = db.prepare('SELECT * FROM memberships WHERE student_id = ?').get(result.student.id);
    assert.strictEqual(membership, undefined, 'Google authentication must NOT grant automated paid membership');
  });

  test('Returning Google student retrieval preserves existing student identity', () => {
    const profile = {
      sub: testGoogleSub,
      email: testGoogleEmail,
      emailVerified: true,
      fullName: 'Dr. Test Google Scholar',
      picture: 'https://lh3.googleusercontent.com/test-avatar.jpg'
    };

    const result = resolveGoogleStudent(profile, '127.0.0.1');
    assert.strictEqual(result.isNewUser, false);
    assert.strictEqual(result.student.email, testGoogleEmail);
  });

  test('Existing email-based student securely links with Google account without duplicating', () => {
    // 1. Create a prior email student
    const existingEmail = `traditional.student.${Date.now()}@test.ayurvedasidhi.com`;
    const priorStudentId = `student_trad_${Date.now()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO students (id, email, password_hash, full_name, role, auth_provider, email_verified, onboarding_state, created_at, updated_at)
      VALUES (?, ?, 'hashed_pass_123', 'Traditional Scholar', 'student', 'email', 1, 'verified_pending_payment', ?, ?)
    `).run(priorStudentId, existingEmail, now, now);

    // 2. Google sign-in with the matching verified email
    const newGoogleSub = `sub_link_${Date.now()}`;
    const linkProfile = {
      sub: newGoogleSub,
      email: existingEmail,
      emailVerified: true,
      fullName: 'Traditional Scholar Google',
      picture: null
    };

    const linkResult = resolveGoogleStudent(linkProfile, '127.0.0.1');
    assert.strictEqual(linkResult.isNewUser, false);
    assert.strictEqual(linkResult.newlyLinked, true);
    assert.strictEqual(linkResult.student.id, priorStudentId, 'Must reuse the exact same student record');

    // 3. Verify user_auth_identities contains link
    const linkIdentity = db.prepare("SELECT * FROM user_auth_identities WHERE provider = 'google' AND provider_subject = ?").get(newGoogleSub);
    assert.ok(linkIdentity);
    assert.strictEqual(linkIdentity.student_id, priorStudentId);
  });

  // --------------------------------------------------------------------------
  // PART 5: Public Google Auth API Endpoint Negative Testing
  // --------------------------------------------------------------------------
  console.log('\n--- PART 5: Authentication Endpoint & Rejection Tests ---');

  await asyncTest('POST /api/auth/google rejects request missing credential', async () => {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const data = await res.json();
    assert.strictEqual(res.status, 400);
    assert.strictEqual(data.status, false);
  });

  await asyncTest('POST /api/auth/google rejects malformed or unverified token', async () => {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: 'fake_unverified_token' })
    });
    const data = await res.json();
    assert.strictEqual(res.status, 400);
    assert.strictEqual(data.status, false);
  });

  // --------------------------------------------------------------------------
  // PART 6: Activity Logging & Audit Trail
  // --------------------------------------------------------------------------
  console.log('\n--- PART 6: Activity Logging & Audit Trail ---');

  await asyncTest('GET /api/admin/auth/activity returns recorded authentication logs', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/activity`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const data = await res.json();
    assert.strictEqual(data.status, true);
    assert.ok(Array.isArray(data.data));
    assert.ok(data.data.length > 0);
  });

  // --------------------------------------------------------------------------
  // PART 7: Security & Role-Based Access Control (RBAC)
  // --------------------------------------------------------------------------
  console.log('\n--- PART 7: Security & Role-Based Access Control ---');

  await asyncTest('Unauthenticated request to admin settings is rejected with 401', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/google/settings`);
    assert.strictEqual(res.status, 401);
  });

  await asyncTest('Student token submitted to admin settings is rejected', async () => {
    const res = await fetch(`${API_BASE}/admin/auth/google/settings`, {
      headers: { 'Authorization': 'Bearer jwt_mock_student_123_456' }
    });
    assert.strictEqual(res.status, 401);
  });

  // --------------------------------------------------------------------------
  // Summary
  // --------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================\n');

  if (passedTests === totalTests) {
    console.log('ALL GOOGLE AUTHENTICATION INTEGRATION TESTS PASSED WITH 100% SUCCESS!');
  } else {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
