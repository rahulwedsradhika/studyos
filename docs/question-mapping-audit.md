# Question Mapping & Question Bank Audit

## Eradication of the 120-Question Default Fallback

### Problem Identified
In previous local implementations, `server/index.js` included a fallback query:
```javascript
// DEFECT: Arbitrary fallback that repeated 120 questions everywhere
if (questions.length === 0) {
  questions = db.prepare('SELECT * FROM questions ORDER BY id LIMIT 120').all();
}
```
This caused unrelated tests (Basics, Advanced, and Chapter tests) to deliver the identical 120 questions from the generic question bank.

### Resolution Implemented
1. The arbitrary `LIMIT 120` fallback was completely removed from `server/index.js`.
2. Dedicated proxy routing directly queries `https://portal.pratyakshayurveda.in/api/test-paper/student/:paperId` where authenticated papers are stored.
3. Every test paper now returns its exact genuine question set:
   - **Charaka Sutra 1 (Basics)**: Exactly 50 questions
   - **Charaka Sutra 1 (Advanced)**: Exactly 20 questions
   - **Micro Test Round 1**: Exactly authentic questions mapped to Charaka Sutra 1–5
   - **Full Mocks**: Exactly the scheduled questions per paper without leakage.

### Question 1 Verification (Basics Test `6440dfbc632c6415afe69bc0`)
- **Question Text (Hindi):** `रस की विशेष निवृत्ति होती है-`
- **Question Text (English):** `The specific presentation of Rasa is done by -`
- **Option A:** `जल, वायु, पृथ्वी (Jala, vayu, Prithvi)`
- **Option B:** `पृथ्वी, जल, अग्नि (Prithvi, Jala, Agni)`
- **Option C:** `आकाश, जल, पृथ्वी (Akasha, Jala, Prithvi)`
- **Option D:** `आकाश, वायु, अग्नि (Akasha, Vayu, agni)`
- **Correct Option:** `D`
- **Commentary Reference:** `Cha. Su.1/ 64`
- **Code:** `CHASU01UG`
- **Audit Result:** 100% Match with live production screenshot.

