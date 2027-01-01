import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { BackLink, Empty, PageHead, PictureCard, SectionHead } from '../components/study/StudyKit';
import { subjectImageSource } from '../services/subjectArtwork';

export default function SubjectModulesPage() {
  const { id } = useParams();
  const [subjects, setSubjects] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    setLoading(true);
    setSubjects([]);
    setCourse(null);
    const read = url => fetch(url).then(r => r.json()).catch(() => ({ status: false }));
    const own = read(`/api/student/mySubjects/course/${id}`), general = read(`/api/course/${id}`);
    // Whichever answer comes first is shown; the student's own subject list has the last word.
    own.then(result => {
      if (!mounted || !result.status || !result.data?.length) return;
      setSubjects(result.data);
      setLoading(false);
    });
    general.then(async result => {
      if (!mounted) return;
      if (result.status && result.data) setCourse(result.data);
      const mine = await own;
      if (!mounted) return;
      if (!(mine.status && mine.data?.length) && result.status && result.data?.subjects) setSubjects(result.data.subjects);
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [id]);

  const linkedSeries = course?.linkedTestSeries || [];

  return (
    <StudentAppShell>
      <PageContainer>
        <BackLink to="/courses">Courses</BackLink>
        <PageHead title={course?.name || 'Subjects'} note={loading ? '' : subjects.length > 0 ? 'Choose a subject to open its chapters.' : ''} />

        {loading ? (
          <CardSkeleton count={6} label="Loading subjects" />
        ) : subjects.length === 0 && linkedSeries.length === 0 ? (
          <Empty icon={BookOpen} title="No subjects in this course yet" note="It may be a test series only, or its subjects are still being added.">
            <Link to="/tests" className="editorial-btn editorial-btn-primary">Open test series</Link>
          </Empty>
        ) : (
          <div className="pc-grid">{subjects.map((subject, index) => {
            const subjectId = subject._id || subject.id;
            const chapters = subject.chapterCount || subject.chaptersCount || 0;
            return <PictureCard key={subjectId} index={index} to={`/chapters/${subjectId}`} img={subjectImageSource(subject.img)} fallback={course?.img}
              title={subject.name} note={subject.desc || subject.detail} meta={chapters > 0 ? `${chapters} chapters` : ''} action="Open" />;
          })}</div>
        )}

        {!loading && linkedSeries.length > 0 && <section className="pm-section" aria-labelledby="course-tests">
          <SectionHead id="course-tests" title={`Included test series (${linkedSeries.length})`} />
          <div className="pc-grid">{linkedSeries.map((series, index) => <PictureCard key={series._id} index={index} to={`/tests/series/${series._id}`}
            img={series.img} title={series.name} note={series.detail} meta={`${series.paperCount} papers`} action="View papers" />)}</div>
        </section>}
      </PageContainer>
    </StudentAppShell>
  );
}
