# No-Persistence & Stateless Architecture Verification

## Requirements
The system must guarantee:
1. No mutation of production accounts or live learner records on `portal.pratyakshayurveda.in`.
2. No persistent database pollution in local SQLite (`database.sqlite`) with dummy test attempts or fake progress counters.
3. Completely credential-free localhost student access.

---

## Architectural Protections

### 1. In-Memory Ephemeral Storage
In `server/index.js`, the test submission handler now uses an in-memory Map:
```javascript
// In-memory ephemeral storage for test attempts (stateless, zero persistent DB mutations)
const inMemoryAttempts = new Map();

app.post(['/api/test-response/student/startend', '/api/test-response'], (req, res) => {
  ...
  // Store purely in ephemeral memory
  inMemoryAttempts.set(attemptId, {
    attemptId,
    paperId,
    score: marksObtained,
    accuracy,
    correctCount,
    incorrectCount,
    unattemptedCount,
    detailedReview
  });

  res.json({
    status: true,
    message: 'Test submitted and evaluated successfully [EPHEMERAL_MODE]',
    data: { ... }
  });
});
```

### 2. Zero Remote Account Writes
All remote API proxy endpoints (`/api/test-paper/student/:id`, `/api/chapter/:id`, `/upload/*`) are strictly `GET` operations. No user tokens or mutation payloads are forwarded to the remote production backend.

### 3. Local Database Cleanliness Audit
- SQLite table `test_attempts` receives zero new records during test practice or mock exam simulations.
- Resetting the server or clearing browser session cleanly resets any active learner state without leaving orphaned mock attempt data.

