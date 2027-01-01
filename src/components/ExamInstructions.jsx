// The screen before a test: what it contains and the rules. The timer starts only when the student presses Start.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import '../styles/examInstructions.css';

export default function ExamInstructions({ paper, onStart, backTo }) {
  const [accepted, setAccepted] = useState(false);
  return <main className="exam-instructions"><div className="exam-instructions-inner">
    <Link to={backTo} replace className="exam-instructions-back" aria-label="Back to papers"><ArrowLeft size={18} aria-hidden="true" /><span>Back to papers</span></Link>
    <header><p className="exam-instructions-kicker">Exam mode</p><h1>{paper.title}</h1><p>Read the instructions before you begin. Your timer has not started.</p></header>
    <dl className="exam-instructions-summary"><div><dt>Questions</dt><dd>{paper.totalQuestions}</dd></div><div><dt>Duration</dt><dd>{paper.durationMinutes} min</dd></div><div><dt>Maximum marks</dt><dd>{paper.totalMarks}</dd></div><div><dt>Marking</dt><dd>+{paper.perQMarks} / −{paper.perQNegMarks}</dd></div></dl>
    <section className="exam-instructions-card"><h2>Instructions</h2><ol>
      <li>Correct answer: +{paper.perQMarks} marks. Incorrect answer: −{paper.perQNegMarks} marks. Unanswered questions: 0 marks.</li>
      <li>Your answers are saved automatically on this device as you choose them.</li>
      <li>The {paper.durationMinutes}-minute timer starts when you press Start and does not pause. At zero, your answers are submitted for you.</li>
      <li>If the page closes, open this test again on the same device to continue until the timer ends. After that, your saved answers are submitted when you open it.</li>
      <li>Choose one option. Change or clear it before submitting; answers appear afterward. Use the question palette to move around. Selected answers marked for review also count.</li>
      <li>Press Submit, check the summary, then confirm. Your result opens straight away.</li>
    </ol></section>
    <footer className="exam-instructions-start">
      <button type="button" role="checkbox" aria-checked={accepted} onClick={() => setAccepted(value => !value)} className={`exam-ready ${accepted ? 'is-checked' : ''}`}>
        <span className="exam-ready-box" aria-hidden="true">{accepted ? '✓' : ''}</span><span>I have read the instructions</span>
      </button>
      <button data-sound="start" type="button" className="exam-start-button" disabled={!accepted} onClick={onStart}>Start exam</button>
    </footer>
  </div></main>;
}
