// The test itself: question, options, timer, question navigator and the submit and leave dialogs.
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, CircleHelp, Clock3, Eraser, Grid2X2, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import RichText from './RichText';
import '../styles/examWorkspace.css';

function ExamDialog({ title, children, onClose }) {
  const ref = useRef(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} className="ex-dialog" aria-label={title} onCancel={event => { event.preventDefault(); close.current(); }}><header><h2>{title}</h2><button type="button" className="ex-icon" aria-label={`Close ${title}`} onClick={onClose}><X size={21} /></button></header>{children}</dialog>;
}

export default function ExamWorkspace(p) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const q = p.questions[p.currentIndex];
  const locked = p.timeLeft <= 0 || p.submitting;
  const attemptedPercent = Math.round(p.answeredCount / p.questions.length * 100);
  const palette = <div className="ex-palette-content"><div className="ex-palette-grid">{p.questions.map((question, index) => {
    const status = p.statusMap[question._id];
    return <button type="button" key={question._id} onClick={() => p.handleJumpToQuestion(index)} aria-current={index === p.currentIndex ? 'step' : undefined}
      aria-label={`Question ${index + 1}, ${status?.replace(/-/g, ' ')}${p.answers[question._id] ? ', answer selected' : ''}`} className={`ex-palette-cell is-${status} ${index === p.currentIndex ? 'is-current' : ''}`}>{index + 1}{status === 'marked' && <span aria-hidden="true">•</span>}</button>;
  })}</div><div className="ex-legend"><span><i className="is-answered" />Answered</span><span><i className="is-marked" />Review</span><span><i className="is-unanswered" />Unanswered</span><span><i />Not visited</span></div></div>;
  return <div className="exam-workspace">
    <header className="ex-header"><div className="ex-header-inner"><div className="ex-title-row"><button type="button" className="ex-icon" onClick={() => p.setShowExitModal(true)} aria-label="Leave exam"><ArrowLeft size={21} /></button><div><span className="ex-mode">Exam mode</span><h1>{p.paper.title}</h1></div><button type="button" className="ex-icon" onClick={toggleTheme} aria-label={`Use ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}>{resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button></div>
      <div className="ex-header-actions"><div className={`ex-timer ${p.timeLeft < 300 ? 'is-urgent' : ''}`} role="timer" aria-label={`Time remaining ${p.formatTimer(p.timeLeft)}`}><Clock3 size={21} aria-hidden="true" /><div><span>Time left</span><strong>{p.formatTimer(p.timeLeft)}</strong></div></div><button type="button" className="ex-button ex-questions" onClick={() => p.setShowMobilePalette(true)}><Grid2X2 size={18} aria-hidden="true" />Questions</button><button type="button" className="ex-button ex-primary" disabled={p.submitting} onClick={() => p.setShowSubmitModal(true)}>{p.submitting ? 'Submitting…' : 'Submit'}</button></div>
      <div className="ex-progress-row"><span>{p.answeredCount} of {p.questions.length} answered</span></div><div className="ex-progress" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={p.questions.length} aria-valuenow={p.answeredCount}><span style={{ width: `${attemptedPercent}%` }} /></div>
    </div></header>
    <main className="ex-main">{p.submissionError && <div className="ex-submit-error" role="alert"><div><strong>Not submitted yet</strong><p>{p.submissionError}</p></div><button type="button" className="ex-button" onClick={p.handleFinalSubmit} disabled={p.submitting}>{p.submitting ? 'Retrying…' : 'Retry submission'}</button></div>}<section className="ex-question" aria-label={`Question ${p.currentIndex + 1}`}>
      <div className="ex-question-top"><strong className="ex-question-number" aria-label={`Question ${p.currentIndex + 1} of ${p.questions.length}`}><span className="ex-question-word">Question </span>{p.currentIndex + 1}<span> / {p.questions.length}</span></strong><div className="ex-tools"><button type="button" className={`ex-save ${p.isBookmarked ? 'is-saved' : ''}`} aria-label={p.isBookmarked ? 'Remove bookmark' : 'Save this question'} title={p.isBookmarked ? 'Saved question' : 'Save question'} aria-pressed={p.isBookmarked} onClick={p.onBookmark}><Bookmark size={19} fill={p.isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" /><span>{p.isBookmarked ? 'Saved' : 'Save'}</span></button></div></div>
      <p className="ex-question-marking">+{p.paper.perQMarks} correct · −{p.paper.perQNegMarks} incorrect</p>
      <RichText content={q.question} className="ex-question-stem" />
      <p className="ex-selection-note ex-exam-hint">Choose one answer. You can change it before submitting.</p>
      <div className="ex-options" role="radiogroup" aria-label="Answer options">{q.options.map(option => {
        const selected = p.answers[q._id] === option.key;
        return <button type="button" role="radio" aria-checked={selected} disabled={locked} onClick={() => p.handleSelectOption(option.key)} key={option.key} className={`ex-option ${selected ? 'is-selected' : ''}`}><span className="ex-option-letter">{option.key}</span><span className="ex-option-text"><RichText content={option.text} />{selected && <small>Selected</small>}</span></button>;
      })}</div>
    </section><aside className="ex-desktop-palette"><h2>Questions</h2>{palette}</aside></main>
    <footer className="ex-footer"><div className="ex-footer-inner"><div className="ex-secondary-actions"><button type="button" className="ex-button" aria-label="Clear response" title="Clear response" onClick={p.handleClearResponse} disabled={locked || !p.answers[q._id]}><Eraser size={18} aria-hidden="true" /><span className="ex-control-label">Clear response</span></button><button type="button" className={`ex-button ${p.statusMap[q._id] === 'marked' ? 'ex-review-active' : ''}`} aria-label="Mark for review" title="Mark for review" aria-pressed={p.statusMap[q._id] === 'marked'} onClick={p.handleMarkForReview} disabled={locked}><CircleHelp size={18} aria-hidden="true" /><span className="ex-control-label">Mark for review</span></button></div><div className="ex-navigation"><button type="button" className="ex-button" aria-label="Previous question" title="Previous question" onClick={() => p.handleJumpToQuestion(p.currentIndex - 1)} disabled={p.currentIndex === 0 || p.submitting}><ArrowLeft size={18} aria-hidden="true" /><span className="ex-control-label">Previous</span></button><button type="button" className="ex-button ex-primary" onClick={p.handleSaveAndNext} disabled={p.submitting}>{p.currentIndex === p.questions.length - 1 ? 'Finish & review' : 'Save & next'}<ArrowRight size={18} aria-hidden="true" /></button></div></div></footer>
    {p.showMobilePalette && <ExamDialog title="Question navigator" onClose={() => p.setShowMobilePalette(false)}>{palette}</ExamDialog>}
    {p.showSubmitModal && <ExamDialog title="Submit your attempt?" onClose={() => !p.submitting && p.setShowSubmitModal(false)}><p>All selected answers will be submitted, including those marked for review.</p><dl className="ex-submit-counts"><div><dt>Answered</dt><dd>{p.answeredCount}</dd></div><div><dt>Unanswered</dt><dd>{p.questions.length - p.answeredCount}</dd></div><div><dt>For review</dt><dd>{p.markedCount}</dd></div></dl><div className="ex-dialog-actions"><button type="button" className="ex-button" onClick={() => p.setShowSubmitModal(false)} disabled={p.submitting}>Keep working</button><button type="button" className="ex-button ex-primary" onClick={p.handleFinalSubmit} disabled={p.submitting}>{p.submitting ? 'Submitting…' : 'Confirm submission'}</button></div></ExamDialog>}
    {p.showExitModal && <ExamDialog title="Leave this attempt?" onClose={() => p.setShowExitModal(false)}><p>Your answers are saved on this device, but the timer keeps running. You can come back and continue until it ends, or submit now to see your result.</p><div className="ex-dialog-actions"><button type="button" className="ex-button" onClick={() => p.setShowExitModal(false)}>Keep working</button><Link className="ex-button" to={p.backTo} replace>Leave for now</Link>{p.answeredCount > 0 && <button type="button" className="ex-button ex-primary" disabled={p.submitting} onClick={p.handleFinalSubmit}>{p.submitting ? 'Submitting…' : 'Submit now'}</button>}</div></ExamDialog>}
  </div>;
}
