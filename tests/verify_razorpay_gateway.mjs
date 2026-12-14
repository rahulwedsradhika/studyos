import assert from 'assert';

const API_BASE = 'http://localhost:3001';

async function runTests() {
  console.log('--- STARTING RAZORPAY GATEWAY ENDPOINT TESTS ---');

  // Test 1: Public Razorpay Config
  console.log('1. Testing GET /api/payment/razorpay/config...');
  const configRes = await fetch(`${API_BASE}/api/payment/razorpay/config`);
  assert.strictEqual(configRes.status, 200, 'Config response status should be 200');
  const config = await configRes.json();
  assert.strictEqual(config.status, true, 'Config status should be true');
  assert.ok(config.keyId, 'Config must return keyId');
  assert.strictEqual(config.currency, 'INR', 'Currency must be INR');
  console.log('   ✓ Config verified: Key ID:', config.keyId, '| Mode:', config.mode);

  // Test 2: Admin Login & Gateway Settings
  console.log('2. Logging in as Admin to test /api/admin/gateway/settings...');
  const adminLoginRes = await fetch(`${API_BASE}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const adminData = await adminLoginRes.json();
  assert.strictEqual(adminData.status, true, 'Admin login should succeed');
  const adminToken = adminData.token;
  console.log('   ✓ Admin login authenticated. Token received.');

  // Test 3: Admin GET Gateway Settings
  console.log('3. Testing GET /api/admin/gateway/settings...');
  const gwSettingsRes = await fetch(`${API_BASE}/api/admin/gateway/settings`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert.strictEqual(gwSettingsRes.status, 200, 'Gateway settings status should be 200');
  const gwSettings = await gwSettingsRes.json();
  assert.strictEqual(gwSettings.status, true, 'Gateway settings status should be true');
  assert.ok(gwSettings.data.keyId, 'Gateway Key ID present');
  console.log('   ✓ Admin gateway settings retrieved: Provider:', gwSettings.data.provider, '| Mode:', gwSettings.data.mode);

  // Test 4: Diagnostic Health Handshake
  console.log('4. Testing POST /api/admin/gateway/test-connection...');
  const testConnRes = await fetch(`${API_BASE}/api/admin/gateway/test-connection`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert.strictEqual(testConnRes.status, 200, 'Test connection status should be 200');
  const testConnData = await testConnRes.json();
  assert.strictEqual(testConnData.status, true, 'Test connection status true');
  assert.strictEqual(testConnData.data.healthy, true, 'Gateway should report healthy');
  console.log('   ✓ Connection diagnostics verified: Healthy:', testConnData.data.healthy, '| Latency:', testConnData.data.latencyMs + 'ms');

  // Test 5: Student Order Creation & Verification
  console.log('5. Testing Student Razorpay Order Creation & Activation...');
  // Login as student
  const studentLoginRes = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'scholar@pratyakshayurveda.com', password: 'password123' })
  });
  const studentLogin = await studentLoginRes.json();
  assert.strictEqual(studentLogin.status, true, 'Student login should succeed');
  const studentToken = studentLogin.token;

  // Create Razorpay order
  const orderRes = await fetch(`${API_BASE}/api/payment/razorpay/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ planId: 'plan_12m' })
  });
  const orderData = await orderRes.json();
  assert.strictEqual(orderData.status, true, 'Order creation should succeed');
  assert.ok(orderData.orderId, 'Order ID must exist');
  assert.ok(orderData.razorpayOrderId, 'Razorpay Order ID must exist');
  assert.ok(orderData.amountPaise > 0, 'Amount in paise must be positive');
  console.log('   ✓ Razorpay order created:', orderData.orderId, '| RZP Order:', orderData.razorpayOrderId, '| Amount:', '₹' + orderData.amount);

  // Verify payment
  console.log('6. Testing POST /api/payment/razorpay/verify...');
  const verifyRes = await fetch(`${API_BASE}/api/payment/razorpay/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: orderData.orderId,
      razorpayOrderId: orderData.razorpayOrderId,
      razorpayPaymentId: `pay_test_${Date.now()}`,
      razorpaySignature: 'sandbox_valid_sig'
    })
  });
  const verifyData = await verifyRes.json();
  assert.strictEqual(verifyData.status, true, 'Payment verification should succeed');
  assert.ok(verifyData.membership, 'Membership should be returned');
  assert.strictEqual(verifyData.membership.status, 'active', 'Membership must be active');
  console.log('   ✓ Payment verified and membership activated:', verifyData.membership.id, '| Expiry:', verifyData.membership.expiryDate);

  // Test 7: Gateway Transactions List
  console.log('7. Testing GET /api/admin/gateway/transactions...');
  const txRes = await fetch(`${API_BASE}/api/admin/gateway/transactions`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const txData = await txRes.json();
  assert.strictEqual(txData.status, true, 'Transactions list should succeed');
  assert.ok(Array.isArray(txData.data), 'Transactions data should be an array');
  const foundOrder = txData.data.find(t => t.id === orderData.orderId);
  assert.ok(foundOrder, 'Recently created and verified order should appear in gateway transactions');
  console.log('   ✓ Verified order found in admin gateway transactions ledger! Total records:', txData.data.length);

  console.log('\n>>> ALL RAZORPAY GATEWAY ENDPOINT TESTS PASSED WITH 100% SUCCESS! <<<');
}

runTests().catch(err => {
  console.error('Test failed with error:', err);
  process.exit(1);
});
