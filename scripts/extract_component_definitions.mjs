import fs from 'fs';

const main = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Function to find definition of component
function findComponentSnippet(varName) {
  // Angular components typically have varName.ɵfac = ... and varName.ɵcmp = ...
  const cmpIndex = main.indexOf(`${varName}.ɵcmp`);
  if (cmpIndex !== -1) {
    return main.slice(Math.max(0, cmpIndex - 300), Math.min(main.length, cmpIndex + 2500));
  }
  return null;
}

const interestingComponents = {
  Home: 'rr',
  AboutUs: 'v',
  Vision: 'vl',
  Faculty: 'Vt',
  FacultyDetails: 'Rn',
  Results: 'Fl',
  StudentsReview: 'ra',
  LatestNews: 'sl',
  NewsDetails: 'Ko',
  Books: 'oe',
  ContactUs: 'Tn',
  Privacy: 'ks',
  Terms: 'zl',
  CourseCategory: 'Kt',
  Courses: 'Nt',
  PricePlan: 'sr',
  Cart: 'yn',
  Checkout: 'ft',
  Dashboard: 'oo',
  StudentCourses: 'Nc',
  Subjects: 'wl',
  Chapters: 'St',
  ChapterDetails: 'al',
  StudentTests: 'Or',
  TestPaper: 'g',
  QuizTest: 'Fh',
  QuizResult: 'ul',
  PracticeMode: 'Nl',
  ExamMode: 'zd',
  MyPerformance: 'is'
};

const extracted = {};
for (const [name, varName] of Object.entries(interestingComponents)) {
  const snippet = findComponentSnippet(varName);
  if (snippet) {
    extracted[name] = { varName, snippetLength: snippet.length, snippet: snippet.slice(0, 1500) };
  } else {
    extracted[name] = { varName, found: false };
  }
}

fs.writeFileSync('temp_discovery/components_extracted.json', JSON.stringify(extracted, null, 2));
console.log('Extracted component definitions to temp_discovery/components_extracted.json');

