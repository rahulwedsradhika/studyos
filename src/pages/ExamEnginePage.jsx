// One test from start to finish: instructions, then the timed paper, then the result.
// The clock runs to a fixed end time and every answer is kept on this device, so a refresh or a lost connection is safe.
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import ExamInstructions from '../components/ExamInstructions';
import ExamWorkspace from '../components/ExamWorkspace';
import { studentFetch } from '../services/studentFetch';
import { playAppSound } from '../services/appSounds';
import { holdBack } from '../services/backGuard';
import { dropAttempt, isConnectionProblem, readAttempt, saveAttempt, statusesOf } from '../services/examAttempt';

const RETRY_MS = [4000, 8000, 15000, 30000];
const formatTimer = seconds => {
  const two = value => String(value).padStart(2, '0'), hours = Math.floor(seconds / 3600);
  return `${hours ? `${hours}:` : ''}${two(Math.floor(seconds % 3600 / 60))}:${two(seconds % 60)}`;
};

export default function ExamEnginePage() {
  const { id } = useParams();
  return <ExamSession key={id} id={id} />;
}

function ExamSession({ id }) {
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = location.state?.from || '/tests';
  const { showToast, toggleBookmark, bookmarks } = useApp();
  const { user } = useAuth();
  const studentId = user?.id ?? user?._id ?? 'student';

  const [paper, setPaper] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [examLoading, setExamLoading] = useState(true);
  const [examLoadError, setExamLoadError] = useState('');
  const [clock, setClock] = useState(null); // { startedAt, deadline } once the student pressed Start
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: 'A' | 'B' | 'C' | 'D' }
  const [statusMap, setStatusMap] = useState({}); // { [questionId]: 'answered' | 'marked' | 'unanswered' | 'not-visited' }
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const pending = useRef(false), finished = useRef(false), autoSubmitted = useRef(false), left = useRef(false), retry = useRef({ count: 0, timer: null });
  const submitNow = useRef(null), dialogs = useRef({});
  dialogs.current = { showSubmitModal, showExitModal, showMobilePalette, submitting };
  const started = Boolean(clock);

  // Load the paper. An attempt that is already running opens at once, without the instructions.
  useEffect(() => {
    let active = true;
    studentFetch(`/api/test-paper/${id}`)
      .then(async response => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok || !body.status || !body.data) throw new Error(body.message || 'The exam questions could not be loaded.');
        if (!active) return;
        const list = body.data.questions || [], source = body.data.paper || {}, perQMarks = source.perQMarks ?? 4;
        setPaper({ ...source, durationMinutes: source.durationMinutes || 90, perQMarks, perQNegMarks: source.perQNegMarks ?? 1,
          totalQuestions: list.length, totalMarks: source.totalMarks ?? list.length * perQMarks });
        setQuestions(list);
        const saved = readAttempt(studentId, id, list);
        setStatusMap(statusesOf(list, saved));
        if (!saved) return;
        setAnswers(saved.answers);
        setCurrentIndex(saved.index);
        setClock({ startedAt: saved.startedAt, deadline: saved.deadline });
        if (Date.now() < saved.deadline) playAppSound('start');
        else showToast('The time for this test is over. Your saved answers are being submitted.', 'info');
      })
      .catch(error => { if (active) setExamLoadError(isConnectionProblem(error) ? 'Check your internet connection and try again.' : error.message); })
      .finally(() => { if (active) setExamLoading(false); });
    return () => { active = false; };
  }, [id, studentId]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    const now = Date.now();
    setClock({ startedAt: now, deadline: now + paper.durationMinutes * 60000 });
  };

  // Keep everything on this device after every change.
  useEffect(() => {
    if (!clock || finished.current) return;
    const of = (...wanted) => Object.keys(statusMap).filter(key => wanted.includes(statusMap[key]));
    saveAttempt(studentId, id, { ...clock, answers, marked: of('marked'), visited: of('unanswered'), index: currentIndex });
  }, [clock, answers, statusMap, currentIndex, studentId, id]);

  // The clock counts to a fixed end, so a sleeping phone or a hidden tab cannot slow it down.
  useEffect(() => {
    if (!clock) return undefined;
    let last = null;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((clock.deadline - Date.now()) / 1000));
      if (remaining === last) return;
      const running = last !== null;
      last = remaining;
      setTimeLeft(remaining);
      if (remaining === 300 || remaining === 60) playAppSound('hurry');
      else if (running && remaining > 0 && remaining <= 10) playAppSound('tick');
      if (!remaining && !autoSubmitted.current) { autoSubmitted.current = true; setTimeout(() => submitNow.current?.(), 0); }
    };
    tick();
    const timer = setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, [clock]);
  useEffect(() => { const waiting = retry.current; left.current = false; return () => { left.current = true; clearTimeout(waiting.timer); }; }, []);

  // The phone's Back button first closes an open dialog, then asks before leaving the test.
  useEffect(() => {
    if (!started) return undefined;
    return holdBack(() => {
      const open = dialogs.current;
      if (open.submitting) return;
      if (open.showSubmitModal || open.showExitModal || open.showMobilePalette) { setShowSubmitModal(false); setShowExitModal(false); setShowMobilePalette(false); }
      else setShowExitModal(true);
    });
  }, [started]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [currentIndex, examLoading, started, submissionError]);

  const currentQ = questions[currentIndex];
  const open = timeLeft > 0 && !submitting;
  const setStatus = (questionId, status) => setStatusMap(previous => ({ ...previous, [questionId]: status }));
  const goTo = index => {
    const target = questions[index];
    if (!target) return;
    setStatusMap(previous => previous[target._id] === 'not-visited' ? { ...previous, [target._id]: 'unanswered' } : previous);
    setCurrentIndex(index);
  };
  const handleSelectOption = key => {
    if (!open) return;
    setAnswers(previous => ({ ...previous, [currentQ._id]: key }));
    if (statusMap[currentQ._id] !== 'marked') setStatus(currentQ._id, 'answered');
  };
  const handleClearResponse = () => {
    if (!open) return;
    setAnswers(({ [currentQ._id]: removed, ...rest }) => rest);
    setStatus(currentQ._id, 'unanswered');
  };
  const handleMarkForReview = () => {
    if (!open) return;
    setStatus(currentQ._id, 'marked');
    goTo(currentIndex + 1);
  };
  const handleSaveAndNext = () => {
    setStatus(currentQ._id, answers[currentQ._id] ? 'answered' : 'unanswered');
    if (currentIndex < questions.length - 1) goTo(currentIndex + 1);
    else setShowSubmitModal(true);
  };
  const handleJumpToQuestion = index => { goTo(index); setShowMobilePalette(false); };

  const handleFinalSubmit = async () => {
    if (!clock || pending.current || finished.current) return;
    pending.current = true;
    clearTimeout(retry.current.timer);
    setSubmitting(true);
    try {
      const response = await studentFetch('/api/test-response', {
        method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperId: paper._id || id, paperTitle: paper.title || 'Test', answers,
          timeSpentSeconds: Math.floor((Math.min(Date.now(), clock.deadline) - clock.startedAt) / 1000) }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.status) throw Object.assign(new Error(body.message || 'The test could not be submitted just now. Your answers are safe on this device.'), { status: response.status });
      finished.current = true;
      dropAttempt(studentId, id);
      if (left.current) return; // the student moved on; the result is in their list
      playAppSound('complete');
      navigate('/quiz-result', { replace: true, state: { result: body.data, paperTitle: paper.title } });
    } catch (error) {
      if (left.current) return;
      const connection = isConnectionProblem(error);
      setSubmissionError(connection ? 'No internet connection. Your answers are safe on this device.' : error.message);
      // Time is over: keep trying until the answers have arrived.
      if (connection && Date.now() >= clock.deadline) {
        const wait = RETRY_MS[Math.min(retry.current.count++, RETRY_MS.length - 1)];
        retry.current.timer = setTimeout(() => submitNow.current?.(), wait);
      }
    } finally {
      pending.current = false;
      setSubmitting(false);
      setShowSubmitModal(false); setShowExitModal(false);
    }
  };
  submitNow.current = handleFinalSubmit;

  if (!paper || !questions.length) return <div className="d-flex flex-column align-items-center justify-content-center min-vh-100 p-3 text-center" style={{ backgroundColor: 'var(--app-bg-canvas)', color: 'var(--app-text-primary)' }}>
    {examLoading && <div className="spinner-border mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem', color: 'var(--app-accent-warm)' }} />}
    <h1 className="h4 fw-semibold">{examLoading ? 'Getting your questions ready…' : examLoadError ? 'Unable to load exam questions' : 'No published questions for this exam'}</h1>
    <p className="small" style={{ color: 'var(--app-text-secondary)' }}>{examLoading ? 'This takes a moment.' : examLoadError || 'Please select a different test paper.'}</p>
    {!examLoading && <Link to={backTo} replace className="editorial-btn editorial-btn-primary mt-3">Go back</Link>}
  </div>;

  if (!started) return <ExamInstructions paper={paper} backTo={backTo} onStart={start} />;

  return <ExamWorkspace {...{
    paper, questions, currentIndex, answers, statusMap, timeLeft, formatTimer, submitting, submissionError, backTo,
    answeredCount: questions.filter(question => answers[question._id]).length,
    markedCount: Object.values(statusMap).filter(status => status === 'marked').length,
    isBookmarked: bookmarks.some(item => item.id === currentQ._id),
    showSubmitModal, setShowSubmitModal, showExitModal, setShowExitModal, showMobilePalette, setShowMobilePalette,
    handleJumpToQuestion, handleSelectOption, handleClearResponse, handleMarkForReview, handleSaveAndNext, handleFinalSubmit,
  }} onBookmark={() => toggleBookmark({ ...currentQ, paperId: paper._id || id, paperTitle: paper.title })} />;
}
