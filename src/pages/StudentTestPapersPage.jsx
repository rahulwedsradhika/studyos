import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { BackLink, Empty, PageHead, PictureCard } from '../components/study/StudyKit';

export default function StudentTestPapersPage() {
  const { id: seriesId } = useParams();
  const [papers, setPapers] = useState([]);
  const [seriesInfo, setSeriesInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/student/myPaper/${seriesId}`).then(r => r.json()).catch(() => ({ status: false })),
      fetch('/api/student/myTestSeries').then(r => r.json()).catch(() => ({ status: false }))
    ])
      .then(([paperRes, seriesRes]) => {
        if (paperRes.status && paperRes.data) {
          setPapers(paperRes.data);
        }
        if (seriesRes.status && seriesRes.data) {
          const matched = seriesRes.data.find(s => s._id === seriesId || s.id === seriesId);
          if (matched) setSeriesInfo(matched);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [seriesId]);

  return (
    <StudentAppShell>
      <PageContainer>
        <BackLink to="/tests">Test series</BackLink>
        <PageHead title={seriesInfo?.name || 'Test papers'} note={seriesInfo?.detail || seriesInfo?.desc} />
        {loading ? (
          <CardSkeleton count={6} label="Loading test papers" />
        ) : papers.length === 0 ? (
          <Empty icon={GraduationCap} title="No papers in this series yet" note="New papers will be listed here." />
        ) : (
          <div className="pc-grid is-small">{papers.map((paper, index) => {
            const paperId = paper._id || index;
            const facts = [paper.totalQuestions > 0 && `${paper.totalQuestions} questions`, paper.durationMinutes > 0 && `${paper.durationMinutes} min`].filter(Boolean).join(' · ');
            return <PictureCard key={paperId} index={index} to={`/exam/${paperId}`} state={{ from: `/tests/series/${seriesId}` }} img={paper.img} fallback={seriesInfo?.img}
              title={paper.title} note={paper.syllabus || paper.desc} meta={facts} action="Start" />;
          })}</div>
        )}
      </PageContainer>
    </StudentAppShell>
  );
}
