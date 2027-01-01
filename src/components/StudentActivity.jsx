// The student's own learning history: the "Continue learning" card and the two history lists on Home.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpenText, ChevronRight, GraduationCap, Play, Radio, Sparkles } from 'lucide-react';
import { studentFetch } from '../services/studentFetch';
import { readSaved, writeSaved } from '../services/savedData';
import { withDeviceHistory } from '../services/lectureHistory';
import { Banner, Empty, PictureCard, Row, SectionHead } from './study/StudyKit';
import '../styles/skeleton.css';

const SHOWN = 4;
const lectureLink = item => `/lesson/${encodeURIComponent(item.chapter_id)}?lecture=${encodeURIComponent(item.lecture_id)}`;
const dateLabel = value => new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const withDevice = data => data && { ...data, lectures: withDeviceHistory(data.lectures) };

export function useStudentActivity() {
  const [activity, setActivity] = useState(() => withDevice(readSaved('activity'))); // last known history at once, then the fresh one
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    function refresh() {
      studentFetch('/api/student/activity', { cache: 'no-store' }).then(async response => {
        const body = await response.json();
        if (!response.ok || !body.status) throw new Error('Activity unavailable');
        if (active) { setActivity(withDevice(body.data)); setError(false); }
        writeSaved('activity', body.data);
      }).catch(() => { if (active) setError(true); });
    }
    refresh();
    window.addEventListener('student-activity-saved', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('student-activity-saved', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const retry = () => { setError(false); window.dispatchEvent(new Event('student-activity-saved')); };
  return { activity, error, retry };
}

// The history has no pictures of its own, so the banner of each listed chapter is read once and remembered.
export function useChapterBanners(lectures, all) {
  const ids = [...new Set((lectures || []).slice(0, all ? undefined : SHOWN).map(item => String(item.chapter_id)))].join(',');
  const [images, setImages] = useState(() => readSaved('chapter-banners') || {});
  useEffect(() => {
    let active = true;
    (async () => { // one after another, to stay light on the server
      for (const id of ids.split(',').filter(value => value && !(value in images))) {
        if (!active) return;
        try {
          const body = await (await studentFetch(`/api/student/chapter-details/${encodeURIComponent(id)}`)).json();
          if (active && body?.status) setImages(known => {
            const next = { ...known, [id]: body.data?.img || body.data?.videos?.[0]?.thumbnailUrl || '' };
            writeSaved('chapter-banners', next);
            return next;
          });
        } catch { /* the card keeps its plain cover */ }
      }
    })();
    return () => { active = false; };
  }, [ids]);
  return images;
}

const SHORTCUTS = [
  { to: '/courses', label: 'Lectures', icon: BookOpenText },
  { to: '/tests', label: 'Test series', icon: GraduationCap },
  { to: '/learn-live', label: 'Live classes', icon: Radio },
  { to: '/bookmarks', label: 'Saved', icon: Bookmark }
];

export function ContinueDesk({ activity, error, banners = {} }) {
  const lecture = activity?.lectures?.[0];
  const banner = lecture && banners[lecture.chapter_id];
  return <div className="desk-top">
    {!activity && !error ? <div className="sk desk-wait" role="status" aria-label="Loading your learning history" /> : <section className={`desk-feature${banner ? ' has-art' : ''}`} aria-label="Continue learning">
      {banner && <div className="desk-art"><Banner img={banner} title={lecture.chapter_title} /></div>}
      <svg className="desk-botanical" viewBox="0 0 200 200" fill="none" stroke="#ffcf9a" strokeWidth="1.2" aria-hidden="true">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(turn => <path key={turn} d="M100 100C78 74 78 42 100 14c22 28 22 60 0 86Z" transform={`rotate(${turn} 100 100)`} />)}
        <circle cx="100" cy="100" r="16" />
      </svg>
      <span className="desk-kicker">{lecture ? <Play size={15} aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}{lecture ? 'Continue learning' : 'Start learning'}</span>
      <h2>{lecture?.title || 'Choose your next lecture'}</h2>
      <p>{lecture ? `${lecture.chapter_title} · Last watched ${dateLabel(lecture.last_watched_at)}` : 'Open a course, choose a chapter and play a lecture. It will be kept here for next time.'}</p>
      <div className="desk-buttons">
        <Link to={lecture ? lectureLink(lecture) : '/courses'}><Play size={16} aria-hidden="true" />{lecture ? 'Resume' : 'Courses'}</Link>
        <Link to={lecture ? `/lesson/${encodeURIComponent(lecture.chapter_id)}` : '/tests'}>{lecture ? 'Open chapter' : 'Test series'}</Link>
      </div>
    </section>}
    <nav className="desk-links" aria-label="Shortcuts">
      {SHORTCUTS.map(({ to, label, icon: Icon }) => <Link key={to} to={to}><span aria-hidden="true"><Icon size={19} /></span>{label}<ChevronRight size={16} aria-hidden="true" /></Link>)}
    </nav>
  </div>;
}

function HistoryList({ id, title, items, empty, all, setAll, cards = false, children }) {
  return <section className="pm-section" aria-labelledby={id}>
    <SectionHead id={id} title={title} action={items.length > SHOWN &&
      <button type="button" aria-expanded={all} onClick={() => setAll(value => !value)}>{all ? 'Show less' : `See all ${items.length}`}</button>} />
    {items.length ? <div className={cards ? all ? 'pc-grid is-small' : 'pc-rail' : 'fd-list'}>{(all ? items : items.slice(0, SHOWN)).map(children)}</div> : empty}
  </section>;
}

export default function StudentActivity({ activity, error, retry, banners = {}, allLectures, setAllLectures }) {
  const [allTests, setAllTests] = useState(false);
  if (error && !activity) return <div role="status" className="study-alert pm-section">
    <span>Your learning history could not be loaded.</span>
    <button type="button" className="editorial-btn editorial-btn-secondary" onClick={retry}>Try again</button>
  </div>;
  if (!activity) return null;
  return <>
    <HistoryList id="home-watched" title="Recently watched" items={activity.lectures} cards all={allLectures} setAll={setAllLectures}
      empty={<Empty icon={Play} title="No lectures watched yet" note="Lectures you play will be listed here." />}>
      {(item, index) => <PictureCard key={`${item.chapter_id}-${item.lecture_id}`} to={lectureLink(item)} img={banners[item.chapter_id]} index={index}
        title={item.title} note={item.chapter_title} meta={dateLabel(item.last_watched_at)} action="Watch" />}
    </HistoryList>
    <HistoryList id="home-results" title="Your test results" items={activity.tests} all={allTests} setAll={setAllTests}
      empty={<Empty icon={GraduationCap} title="No tests finished yet" note="Your scores will be listed here after your first test." />}>
      {(item, index) => <Row key={item.id} to={`/exam/result?attempt=${encodeURIComponent(item.id)}`} icon={GraduationCap} tone="test" index={index}
        title={item.title} note={`${item.accuracy}% accuracy · ${dateLabel(item.completedAt)}`} end={`${item.score}/${item.totalMarks}`} />}
    </HistoryList>
  </>;
}
