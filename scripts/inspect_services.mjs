import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

// Find all occurrences of URI assignments
const uriMatches = mainJs.match(/this\.[a-zA-Z0-9_]+Uri\s*=\s*["'`]([^"'`]+)["'`]/g);
console.log('URI assignments:', uriMatches);

// Find ApiService or equivalent service definition
const apiDefMatches = mainJs.match(/class\s+([a-zA-Z0-9_]+)\s*\{[^}]*apiUrl[^}]*\}/g);
if (apiDefMatches) {
  console.log('\nService classes containing apiUrl:');
  apiDefMatches.forEach((m, i) => console.log(`--- Service ${i + 1} ---\n`, m.slice(0, 500)));
}

// Let's search for "student-exam" or "test-paper" or "question" in main.js
const testPaperMatches = mainJs.match(/.{0,80}(?:test-paper|question|exam-mode|student-answersheet).{0,80}/g);
console.log('\nSample occurrences of test-paper/question in main.js:');
(testPaperMatches || []).slice(0, 15).forEach(m => console.log('...', m.trim(), '...'));

