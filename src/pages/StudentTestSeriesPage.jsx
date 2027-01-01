import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { Empty, PageHead, PictureCard } from '../components/study/StudyKit';

export default function StudentTestSeriesPage() {
  const [seriesList, setSeriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadSeries = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const r = await fetch('/api/student/myTestSeries?summary=1');
      const d = await r.json().catch(() => null);
      if (r.ok && d?.status && Array.isArray(d.data)) {
        setSeriesList(d.data);
        return;
      }
      const r2 = await fetch('/api/test-series?summary=1');
      const d2 = await r2.json().catch(() => null);
      if (r2.ok && d2?.status && Array.isArray(d2.data)) {
        setSeriesList(d2.data);
        return;
      }
      setLoadError(d?.message || d2?.message || `Test series could not be loaded right now (HTTP ${r.status}).`);
    } catch {
      setLoadError('Test series could not be loaded right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSeries();
  }, []);

  return (
    <StudentAppShell>
      <PageContainer>
        <PageHead title="Test series" note="Timed papers with your score and answer review at the end." />
        {loading ? (
          <CardSkeleton count={6} label="Loading test series" />
        ) : loadError && seriesList.length === 0 ? (
          <Empty icon={GraduationCap} title={loadError}>
            <button type="button" onClick={loadSeries} className="editorial-btn editorial-btn-primary">Try again</button>
          </Empty>
        ) : seriesList.length === 0 ? (
          <Empty icon={GraduationCap} title="No test series yet" note="New test series will be listed here." />
        ) : (
          <div className="pc-grid">{seriesList.map((series, index) => <PictureCard key={series._id} index={index}
            to={`/tests/series/${series._id}`} img={series.img} title={series.name} note={series.detail || series.desc} action="View papers" />)}</div>
        )}
      </PageContainer>
    </StudentAppShell>
  );
}
