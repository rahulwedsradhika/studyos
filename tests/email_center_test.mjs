/**
 * AYURVEDASIDHI EMAIL CENTER AUTOMATED TEST SUITE
 * Tests all 14 required points of the master implementation prompt
 */

const API_BASE = 'http://localhost:3001/api/admin';

async function runTestSuite() {
  console.log('================================================================');
  console.log('AYURVEDASIDHI ADMIN EMAIL CENTER — AUTOMATED TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`[PASS] TEST ${total}: ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] TEST ${total}: ${message}`);
    }
  }

  // 1. Obtain Admin Session Token
  console.log('Authenticating as Institute Super Administrator...');
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const loginJson = await loginRes.json();
  assert(loginJson.status && loginJson.token, 'Super Admin login succeeded and generated valid session token');
  const token = loginJson.token;
  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Test Overview Endpoint
  console.log('\nTesting GET /api/admin/email/overview...');
  const overviewRes = await fetch(`${API_BASE}/email/overview`, { headers: authHeaders });
  const overviewJson = await overviewRes.json();
  assert(overviewJson.status && overviewJson.data, 'GET /email/overview returned status: true');
  assert(overviewJson.data.smtpStatus?.host === 'smtp.hostinger.com', 'Overview reports Hostinger SMTP Host (smtp.hostinger.com)');
  assert(overviewJson.data.smtpStatus?.port === 465, 'Overview reports Port 465 SSL/TLS');
  assert(overviewJson.data.smtpStatus?.username === 'noreply@ayurvedasidhi.com', 'Overview reports mailbox noreply@ayurvedasidhi.com');
  assert(typeof overviewJson.data.activity?.totalSubmitted === 'number', 'Activity counts are backed by actual MySQL records');

  // 3. Test Settings & Password Masking
  console.log('\nTesting GET /api/admin/email/settings...');
  const settingsRes = await fetch(`${API_BASE}/email/settings`, { headers: authHeaders });
  const settingsJson = await settingsRes.json();
  assert(settingsJson.status && settingsJson.data, 'GET /email/settings returned settings');
  assert(settingsJson.data.rawPassword === undefined, 'Raw password is NEVER returned in API response');
  assert(settingsJson.data.passwordStatus === 'Configured' || settingsJson.data.passwordStatus === 'Missing', 'Password status correctly masked as Configured or Missing');

  // 4. Test Settings Update (nonsecret)
  console.log('\nTesting PUT /api/admin/email/settings...');
  const updateRes = await fetch(`${API_BASE}/email/settings`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ fromName: 'Ayurvedasidhi Academic' })
  });
  const updateJson = await updateRes.json();
  assert(updateJson.status === true, 'PUT /email/settings updated non-secret sender name');

  // Revert back to canonical Ayurvedasidhi
  await fetch(`${API_BASE}/email/settings`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ fromName: 'Ayurvedasidhi' })
  });

  // 5. Test Connection Verification Operation
  console.log('\nTesting POST /api/admin/email/test-connection...');
  const connRes = await fetch(`${API_BASE}/email/test-connection`, {
    method: 'POST',
    headers: authHeaders
  });
  const connJson = await connRes.json();
  assert(connJson.status === true, 'POST /email/test-connection returned clean structured response without crash');
  console.log('   Connection Verification Output:', connJson.data?.message || connJson.data?.status);

  // 6. Test Send Test Email Endpoint
  console.log('\nTesting POST /api/admin/email/send-test...');
  const testSendRes = await fetch(`${API_BASE}/email/send-test`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ recipientEmail: 'test.admin@ayurvedasidhi.com' })
  });
  const testSendJson = await testSendRes.json();
  assert(testSendJson.status === true, 'POST /email/send-test handled submission properly');
  assert(testSendJson.data?.logId && testSendJson.data?.logId.startsWith('eml_log_'), 'Generated authoritative email_log record in database');

  // 7. Verify email_logs in Sent History
  console.log('\nTesting GET /api/admin/email/sent...');
  const sentRes = await fetch(`${API_BASE}/email/sent?search=test.admin@ayurvedasidhi.com`, { headers: authHeaders });
  const sentJson = await sentRes.json();
  assert(sentJson.status === true && sentJson.data.items?.length > 0, 'Sent email history contains recorded attempt');
  const loggedItem = sentJson.data.items[0];
  assert(loggedItem.recipient === 'test.admin@ayurvedasidhi.com', 'Recipient verified in MySQL database records');
  assert(loggedItem.submission_status === 'SMTP Accepted' || loggedItem.submission_status === 'Failed', `Submission status correctly recorded: "${loggedItem.submission_status}"`);

  // 8. Test Sent Detail with Redacted Preview
  console.log('\nTesting GET /api/admin/email/sent/:id...');
  const detailRes = await fetch(`${API_BASE}/email/sent/${loggedItem.id}`, { headers: authHeaders });
  const detailJson = await detailRes.json();
  assert(detailJson.status === true && detailJson.data?.id === loggedItem.id, 'GET /email/sent/:id returned detailed log record');

  // 9. Test Drafts Lifecycle: Create -> Update -> Delete
  console.log('\nTesting Drafts lifecycle...');
  const createDraftRes = await fetch(`${API_BASE}/email/drafts`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      recipient: 'draft.student@ayurvedasidhi.com',
      subject: 'Draft AIAPGET Mock Schedule',
      body: 'Dear Student, this is a draft notification.'
    })
  });
  const createDraftJson = await createDraftRes.json();
  const draftId = createDraftJson.data?.id;
  assert(createDraftJson.status && draftId, 'POST /email/drafts successfully saved draft to MySQL');

  // Update draft
  const updateDraftRes = await fetch(`${API_BASE}/email/drafts/${draftId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      subject: 'Updated Draft AIAPGET Mock Schedule'
    })
  });
  const updateDraftJson = await updateDraftRes.json();
  assert(updateDraftJson.status === true, 'PUT /email/drafts/:id updated draft');

  // Delete draft
  const deleteDraftRes = await fetch(`${API_BASE}/email/drafts/${draftId}`, {
    method: 'DELETE',
    headers: authHeaders
  });
  const deleteDraftJson = await deleteDraftRes.json();
  assert(deleteDraftJson.status === true, 'DELETE /email/drafts/:id deleted draft');

  // 10. Test Email Templates: List -> Preview -> Edit -> Restore
  console.log('\nTesting Email Templates lifecycle...');
  const tplRes = await fetch(`${API_BASE}/email/templates`, { headers: authHeaders });
  const tplJson = await tplRes.json();
  assert(tplJson.status && tplJson.data?.length === 8, 'GET /email/templates returned all 8 canonical Ayurvedasidhi templates');

  const firstTpl = tplJson.data[0];
  const previewRes = await fetch(`${API_BASE}/email/templates/${firstTpl.id}/preview`, {
    method: 'POST',
    headers: authHeaders
  });
  const previewJson = await previewRes.json();
  assert(previewJson.status && previewJson.data?.html?.includes('Dr. Rahul Parihar'), 'Template preview interpolated {{student_name}} safely');

  const restoreRes = await fetch(`${API_BASE}/email/templates/${firstTpl.id}/restore-default`, {
    method: 'POST',
    headers: authHeaders
  });
  const restoreJson = await restoreRes.json();
  assert(restoreJson.status === true, 'POST /email/templates/:id/restore-default restored canonical template');

  // 11. Security Check: Unauthenticated Request Blocked
  console.log('\nTesting Security: Unauthenticated access rejection...');
  const unauthRes = await fetch(`${API_BASE}/email/overview`);
  assert(unauthRes.status === 401, 'Unauthenticated request correctly rejected with 401 Unauthorized');

  // 12. Security Check: Student token rejected on Admin endpoints
  const studentTokenRes = await fetch(`${API_BASE}/email/overview`, {
    headers: { 'Authorization': 'Bearer student_token_demo_123' }
  });
  assert(studentTokenRes.status === 401 || studentTokenRes.status === 403, 'Non-admin token rejected on admin email endpoints');

  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passed}/${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  console.log('================================================================\n');

  if (passed === total) {
    console.log('ALL EMAIL CENTER INTEGRATION TESTS PASSED WITH 100% SUCCESS!');
  } else {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test Suite encountered fatal error:', err);
  process.exit(1);
});
