import 'dotenv/config';import {getGatewaySettings,getRazorpayClient} from '../server/razorpayService.js';import {createSmtpTransporter} from '../server/emailService.js';import {closeMysqlPool} from '../server/db_mysql.js';import fs from 'node:fs';
if(process.env.DB_HOST!=='127.0.0.1'||!/^ayurvedasidhi_.*test$/.test(process.env.DB_NAME||''))throw Error('Local MySQL test configuration required.');
const results={};
try{
  const settings=await getGatewaySettings('test');if(settings.mode!=='test'||!settings.keyId.startsWith('rzp_test_'))throw Error('Only Razorpay Test mode may be probed.');
  try{const {client}=await getRazorpayClient('test');await client.orders.all({count:1});results.razorpayTestAuthentication='PASS: authenticated read-only request';}catch{results.razorpayTestAuthentication='BLOCKED: provider read-only probe failed';}
  let transport;try{transport=await createSmtpTransporter();await transport.verify();results.smtp='PASS: TLS authentication verified; no email sent';}catch{results.smtp='BLOCKED: SMTP TLS/authentication probe failed';}finally{transport?.close();}
  fs.writeFileSync('.local-tools/service-probes.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await closeMysqlPool();}
