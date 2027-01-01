import StudentActivity, { ContinueDesk, useChapterBanners, useStudentActivity } from '../components/StudentActivity';
import InstallAppButton from '../components/InstallAppButton';
import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import StudentAppShell from '../components/StudentAppShell';
import StudentCourseCard from '../components/StudentCourseCard';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { Dot, PictureCard, SectionHead } from '../components/study/StudyKit';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [testSeries, setTestSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testsLoading, setTestsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadDashboard = () => {
    setLoading(true);
    setLoadError(false);
    setTestsLoading(true);
    const read = url => fetch(url).then(r => r.json()).catch(() => ({ status: false }));
    const coursesDone = read('/api/course').then(res => {
      if (res?.status && Array.isArray(res.data)) setCourses(res.data);
      setLoading(false);
      return Boolean(res?.status);
    });
    const testsDone = read('/api/student/myTestSeries?summary=1').then(res => {
      if (res?.status && Array.isArray(res.data)) setTestSeries(res.data);
      setTestsLoading(false);
      return Boolean(res?.status);
    });
    Promise.all([coursesDone, testsDone]).then(results => setLoadError(!results.some(Boolean)));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const { activity, error, retry } = useStudentActivity();
  const [allLectures, setAllLectures] = useState(false);
  const banners = useChapterBanners(activity?.lectures, allLectures);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const studentName = (user?.fullName || user?.full_name || user?.name || '').trim();

  return (
    <StudentAppShell>
      <PageContainer>
        <header className="pm-greet">
          <div>
            <p className="pm-greet-date">{today}</p>
            <h1>Namaste{studentName ? `, ${studentName.split(/\s+/)[0]}` : ''}<Dot /></h1>
          </div>
          <InstallAppButton compact />
        </header>

        <ContinueDesk activity={activity} error={error} banners={banners} />

        {loadError && (
          <div role="alert" className="study-alert pm-section">
            <span>Your courses and tests could not be loaded.</span>
            <button type="button" className="editorial-btn editorial-btn-secondary" onClick={loadDashboard}>Try again</button>
          </div>
        )}

        {(loading || courses.length > 0) && <section className="pm-section" aria-labelledby="home-courses">
          <SectionHead id="home-courses" title="Your courses" link={{ to: '/courses', label: 'See all' }} />
          {loading ? <CardSkeleton count={3} label="Loading courses" />
            : <div className="pc-rail">{courses.slice(0, 6).map((course, index) => <StudentCourseCard key={course._id} course={course} index={index} />)}</div>}
        </section>}

        <StudentActivity activity={activity} error={error} retry={retry} banners={banners} allLectures={allLectures} setAllLectures={setAllLectures} />

        {(testsLoading || testSeries.length > 0) && <section className="pm-section" aria-labelledby="home-tests">
          <SectionHead id="home-tests" title="Test series" link={{ to: '/tests', label: 'See all' }} />
          {testsLoading ? <CardSkeleton count={3} label="Loading test series" />
            : <div className="pc-rail">{testSeries.slice(0, 6).map((series, index) => <PictureCard key={series._id} index={index}
              to={`/tests/series/${series._id}`} img={series.img} title={series.name} note={series.detail || series.desc} action="View papers" />)}</div>}
        </section>}
      </PageContainer>
    </StudentAppShell>
  );
}
