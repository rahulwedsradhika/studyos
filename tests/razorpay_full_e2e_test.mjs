import fetch from 'node-fetch';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:3001';

async function runTests() {
  console.log('=== STARTING AYURVEDASIDHI RAZORPAY & AUTH E2E TEST ===\n');
  let passed = 0;
  let total = 0;

  function assert(condition, name) {
    total++;
    if (condition) {
      console.log(`[PASS] ${name}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name}`);
    }
  }

  // 1. Health check
  console.log('--- 1. Health Check ---');
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  const healthJson = await healthRes.json();
  assert(healthJson.status === 'healthy', 'API Health Check returns healthy');

  // 2. Razorpay Public Config
  console.log('\n--- 2. Public Gateway Config ---');
  const configRes = await fetch(`${BASE_URL}/api/payment/razorpay/config`);
  const configJson = await configRes.json();
  assert(configJson.status === true, 'Razorpay config returned status true');
  assert(configJson.keyId === 'rzp_test_U0q6ol34yLQLhz', `Key ID matches real test key: ${configJson.keyId}`);
  assert(configJson.mode === 'test', 'Mode is test');

  // 3. Admin Authentication & Gateway Settings
  console.log('\n--- 3. Admin Gateway Settings ---');
  const adminLoginRes = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@ayurvedasidhi.com', password: 'AdminPassword123!' })
  });
  const adminLoginJson = await adminLoginRes.json();
  assert(adminLoginJson.status === true, 'Admin login succeeded');
  const adminToken = adminLoginJson.token || adminLoginJson.data?.token;

  const gwSettingsRes = await fetch(`${BASE_URL}/api/admin/gateway/settings`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const gwSettingsJson = await gwSettingsRes.json();
  assert(gwSettingsJson.status === true, 'Admin fetched gateway settings');
  assert(gwSettingsJson.data.keyId === 'rzp_test_U0q6ol34yLQLhz', 'Gateway key ID verified');
  assert(gwSettingsJson.data.keySecretMasked.includes('••••'), 'Key Secret is masked at rest');
  assert(gwSettingsJson.data.hasKeySecret === true, 'Key Secret is securely present');

  // 4. Live Razorpay Handshake Test Connection
  console.log('\n--- 4. Live Razorpay API Handshake Test ---');
  const testConnRes = await fetch(`${BASE_URL}/api/admin/gateway/test-connection`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const testConnJson = await testConnRes.json();
  if (!testConnJson.status) {
    console.log('testConn error debug:', testConnJson);
  }
  assert(testConnJson.status === true, 'Razorpay connection test returned status true');
  assert(testConnJson.data?.healthy === true, 'Razorpay test connection is healthy');
  assert(testConnJson.data?.checks?.apiAuthenticationVerified === true, 'Razorpay API verified authentication');
  console.log(`   * Razorpay API latency: ${testConnJson.data?.latencyMs}ms`);
  console.log(`   * Razorpay message: ${testConnJson.data?.message}`);

  // 5. Student Login or Registration
  console.log('\n--- 5. Student Authentication ---');
  const studentEmail = `scholar_${Date.now()}@ayurvedasidhi.com`;
  const studentLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: studentEmail,
      authProvider: 'google'
    })
  });
  const studentLoginJson = await studentLoginRes.json();
  assert(studentLoginJson.status === true, `Student registered & signed in successfully (${studentEmail})`);
  const studentToken = studentLoginJson.token;
  const studentUser = studentLoginJson.student;

  // 6. Real Razorpay Order Creation via Server
  console.log('\n--- 6. Real Razorpay Order Creation ---');
  const orderRes = await fetch(`${BASE_URL}/api/payment/razorpay/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      planId: 'plan_12m',
      couponCode: 'WELCOME10'
    })
  });
  const orderJson = await orderRes.json();
  assert(orderJson.status === true, 'Order created successfully');
  assert(orderJson.razorpayOrderId.startsWith('order_'), `Genuine Razorpay Order ID created: ${orderJson.razorpayOrderId}`);
  assert(orderJson.keyId === 'rzp_test_U0q6ol34yLQLhz', 'Order returned authorized Key ID');
  assert(orderJson.amountPaise > 0, `Amount in paise: ${orderJson.amountPaise} (₹${orderJson.amount})`);
  console.log(`   * Created internal Order ID: ${orderJson.orderId}`);
  console.log(`   * Created Razorpay Order ID: ${orderJson.razorpayOrderId}`);

  // 7. Payment Verification & Membership Activation
  console.log('\n--- 7. Payment Cryptographic Verification ---');
  // Generate valid test signature with key secret
  const keySecret = 'fw35BdlglO1X90I1cH6h4ivy';
  const testPaymentId = `pay_sim_${Date.now()}`;
  const sigPayload = `${orderJson.razorpayOrderId}|${testPaymentId}`;
  const validSig = crypto.createHmac('sha256', keySecret).update(sigPayload).digest('hex');

  const verifyRes = await fetch(`${BASE_URL}/api/payment/razorpay/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: orderJson.orderId,
      razorpayOrderId: orderJson.razorpayOrderId,
      razorpayPaymentId: testPaymentId,
      razorpaySignature: validSig
    })
  });
  const verifyJson = await verifyRes.json();
  assert(verifyJson.status === true, 'Payment verification succeeded');
  assert(verifyJson.membershipId !== undefined, `Membership created: ${verifyJson.membershipId}`);
  assert(verifyJson.membership?.status === 'active', 'Membership is marked active');

  // 8. Idempotency test (repeating verification should not double activate)
  console.log('\n--- 8. Idempotent Re-verification Test ---');
  const reverifyRes = await fetch(`${BASE_URL}/api/payment/razorpay/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: orderJson.orderId,
      razorpayOrderId: orderJson.razorpayOrderId,
      razorpayPaymentId: testPaymentId,
      razorpaySignature: validSig
    })
  });
  const reverifyJson = await reverifyRes.json();
  assert(reverifyJson.status === true, 'Re-verification returned status true (idempotent)');

  // 9. Tampered Signature Rejection Test
  console.log('\n--- 9. Security: Tampered Signature Rejection ---');
  const badOrderRes = await fetch(`${BASE_URL}/api/payment/razorpay/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ planId: 'plan_3m' })
  });
  const badOrderJson = await badOrderRes.json();
  const tamperedSigRes = await fetch(`${BASE_URL}/api/payment/razorpay/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: badOrderJson.orderId,
      razorpayOrderId: badOrderJson.razorpayOrderId,
      razorpayPaymentId: `pay_tampered_${Date.now()}`,
      razorpaySignature: 'invalid_forged_signature_hex_0123456789abcdef0123456789abcdef0123456789abcdef'
    })
  });
  assert(tamperedSigRes.status === 400, 'Tampered signature returned HTTP 400 Bad Request');

  // 10. Admin Revenue & Ledger Reflection
  console.log('\n--- 10. Admin Revenue Reports Reflection ---');
  const reportsRes = await fetch(`${BASE_URL}/api/admin/reports/revenue?range=7d`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const reportsJson = await reportsRes.json();
  assert(reportsJson.status === true, 'Admin reports revenue returned status true');
  assert(reportsJson.data.totalRevenue > 0, `Total revenue tracked: ₹${reportsJson.data.totalRevenue}`);
  assert(reportsJson.data.razorpayRevenue > 0, `Razorpay revenue tracked: ₹${reportsJson.data.razorpayRevenue}`);

  console.log(`\n======================================================`);
  console.log(`FINAL RESULT: ${passed} / ${total} CHECKS PASSED`);
  console.log(`======================================================`);
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
