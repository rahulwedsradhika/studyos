import NoteActions from '../components/NoteActions';
import { notesForLecture } from '../services/lectureNotes';
import '../styles/classroom.css';
import '../styles/lecturePlayer.css';
import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { BookOpen, FileText, Play } from 'lucide-react';
import VideoPlayer from '../components/VideoPlayer';
import { saveLectureHistory } from '../services/lectureHistory';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { LessonSkeleton } from '../components/Skeleton';
import { BackLink, Banner, Empty, PictureCard, Row, SectionHead } from '../components/study/StudyKit';

export default function LessonViewPage() {
  const { subId, id } = useParams();
  const chapterId = id || subId;
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const requestedLecture = query.get('lecture');
  const sthana = query.get('sthana');

  const [chapter, setChapter] = useState(null);
  const [activeTab, setActiveTab] = useState('lessons');
  const [lessons, setLessons] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activeLessonIndex, setActiveLessonIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [historyError, setHistoryError] = useState('');


  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadError('');
    setActiveLessonIndex(null);
    setLessons([]);
    setNotes([]);

    fetch(`/api/student/chapter-details/${chapterId}`)
      .then(async r => {
        const data = await r.json();
        if (!r.ok || !data.status) throw new Error(data.code === 'CONTENT_SOURCE_AUTH_REQUIRED'
          ? 'The production lecture and notes provider has denied access. Please contact support to reconnect the content service.'
          : data.message || 'Unable to load this chapter. Please try again.');
        return data;
      })
      .then(d => {
        if (!mounted) return;
        if (d.status && d.data) {
          setChapter(d.data);
          const selected = (d.data.videos || []).findIndex(video => (video._id || video.id) === requestedLecture);
          setActiveLessonIndex(selected >= 0 ? selected : null);
          if (d.data.videos && d.data.videos.length > 0) {
            setLessons(d.data.videos.map((v, i) => {
              const bId = v.bunnyID || v.bunny_id || '';
              return {
                ...v,
                _id: v._id || v.id || `v_${i}`,
                title: v.title,
                duration: v.duration || '',
                bunnyID: bId,
                bunny_id: bId,
                directPlayUrl: v.directPlayUrl || (bId ? `https://player.mediadelivery.net/play/330113/${bId}` : ''),
                thumbnailUrl: v.thumbnailUrl || (bId ? `/api/video/thumbnail/${bId}` : ''),
                secureEmbedUrl: v.secureEmbedUrl || '',
                videoUrl: v.secureEmbedUrl || (bId ? `https://iframe.mediadelivery.net/embed/330113/${bId}?autoplay=false` : '')
              };
            }));
          }
          if (d.data.notes) {
            setNotes(d.data.notes);
          }

        }
      })
      .catch(error => { if (mounted) setLoadError(error.message); })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [chapterId, requestedLecture]);

  const activeLesson = activeLessonIndex === null ? null : lessons[activeLessonIndex];
  const activeNotes = notesForLecture(activeLesson, notes, lessons);
  const activeLectureId = activeLesson?._id;
  useEffect(() => {
    if (loading || !activeLectureId) return;
    let active = true;
    setHistoryError('');
    saveLectureHistory({ chapterId, lectureId: activeLectureId })
      .catch(error => { if (active) setHistoryError(error.message); });
    return () => { active = false; };
  }, [loading, chapterId, activeLectureId]);
  // Start at the video whenever another lecture is chosen.
  useEffect(() => { if (activeLectureId) window.scrollTo({ top: 0, behavior: 'instant' }); }, [activeLectureId]);

  const subjectId = (id && subId) || chapter?.subjectId;
  const chaptersLink = subjectId ? `/chapters/${subjectId}${sthana ? `?sthana=${encodeURIComponent(sthana)}` : ''}` : '/courses';
  const lectureName = index => lessons[index]?.title || `Lecture ${index + 1}`;
  const lectureCards = <div className="pc-grid is-small is-tall">
    {lessons.map((lesson, index) => <PictureCard key={lesson._id} index={index} img={lesson.thumbnailUrl} fallback={chapter?.img} eyebrow={`Lecture ${index + 1}`}
      title={lectureName(index)} meta={lesson.duration} action="Watch" onClick={() => setActiveLessonIndex(index)} />)}
  </div>;
  const lectureRows = <div className="fd-list is-single">
    {lessons.map((lesson, index) => <Row key={lesson._id} index={index} img={lesson.thumbnailUrl} fallback={chapter?.img} title={lectureName(index)} note={lesson.duration}
      current={index === activeLessonIndex} onClick={() => setActiveLessonIndex(index)}
      end={index === activeLessonIndex ? 'Playing' : <span className="fd-play"><Play size={15} /></span>} />)}
  </div>;
  const noteRows = list => <div className="fd-list">{list.map(note => <div className="nt" key={note._id || note.id}>
    <div className="nt-top"><span className="fd-icon is-auto is-pdf" aria-hidden="true"><FileText size={20} /></span>
      <span className="fd-text"><span className="fd-title">{note.title || 'Chapter notes'}</span>{note.description && <span className="fd-sub">{note.description}</span>}</span></div>
    <NoteActions noteId={note._id || note.id} title={note.title} />
  </div>)}</div>;


  return (
    <StudentAppShell>
      <PageContainer>
        {historyError && <p role="status" className="study-alert">{historyError}</p>}
        {activeLesson ? <BackLink onClick={() => setActiveLessonIndex(null)}>{chapter?.name || 'All lectures'}</BackLink>
          : <BackLink to={chaptersLink}>{subjectId ? 'Chapters' : 'Courses'}</BackLink>}

        {loading ? (
          <LessonSkeleton />
        ) : loadError ? (
          <div role="alert"><Empty icon={BookOpen} title="This chapter could not load" note={loadError}>
            <a className="editorial-btn editorial-btn-secondary" href="tel:+918795776006">Call support: +91 8795776006</a>
          </Empty></div>
        ) : activeLesson ? (
          <div className="study-classroom">
            <div>
              <VideoPlayer
                src={activeLesson.videoUrl || ""}
                secureEmbedUrl={activeLesson.secureEmbedUrl || ""}
                directPlayUrl={activeLesson.directPlayUrl || ""}
                bunnyId={activeLesson.bunnyID || activeLesson.bunny_id}
                title={activeLesson.title}
                faculty={chapter?.faculty || ""}
                lessonId={activeLesson._id}
                onPlayback={positionSeconds => {
                  saveLectureHistory({ chapterId, lectureId: activeLesson._id, positionSeconds })
                    .then(() => setHistoryError(''))
                    .catch(error => setHistoryError(error.message));
                }}
                durationStr={activeLesson.duration}
                position={`Lecture ${activeLessonIndex + 1} of ${lessons.length}`}
                hasNext={activeLessonIndex < lessons.length - 1}
                hasPrev={activeLessonIndex > 0}
                nextTitle={lectureName(activeLessonIndex + 1)}
                prevTitle={lectureName(activeLessonIndex - 1)}
                onNext={() => setActiveLessonIndex(prev => Math.min(prev + 1, lessons.length - 1))}
                onPrev={() => setActiveLessonIndex(prev => Math.max(prev - 1, 0))}
              />
              {activeNotes.length > 0 && <section aria-labelledby="lecture-notes">
                <SectionHead id="lecture-notes" title="Lecture notes" />
                {noteRows(activeNotes)}
              </section>}
            </div>
            {lessons.length > 1 && <aside className="study-playlist" aria-labelledby="lecture-list">
              <SectionHead id="lecture-list" title={`Lectures (${lessons.length})`} />
              {lectureRows}
            </aside>}
          </div>
        ) : <>
          <header className="ch">
            <Banner img={chapter?.img} fallback={lessons[0]?.thumbnailUrl} title={chapter?.name} />
            <div>
              <h1>{chapter?.name || 'Chapter'}</h1>
              {(chapter?.desc || chapter?.description) && <p className="devanagari-text">{chapter.desc || chapter.description}</p>}
              {chapter?.faculty && <p>{chapter.faculty}</p>}
            </div>
          </header>
          <div className="plx-seg" role="tablist" aria-label="Chapter learning sections">
            {[['lessons', 'Lectures', Play, lessons.length], ['notes', 'Notes', FileText, notes.length]].map(([key, label, Icon, count]) =>
              <button key={key} type="button" role="tab" aria-selected={activeTab === key} onClick={() => setActiveTab(key)}>
                <Icon size={16} aria-hidden="true" />{label}{count > 0 && <span className="plx-n">{count}</span>}
              </button>)}
          </div>
          {activeTab === 'lessons'
            ? lessons.length ? lectureCards : <Empty icon={Play} title="No lectures in this chapter yet" />
            : notes.length ? noteRows(notes) : <Empty icon={FileText} title="No notes in this chapter yet" />}
        </>}
      </PageContainer>
    </StudentAppShell>
  );
}
