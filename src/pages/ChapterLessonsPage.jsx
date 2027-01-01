import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { BackLink, Empty, PageHead, PictureCard, SearchBox } from '../components/study/StudyKit';

export default function ChapterLessonsPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSthanaId = searchParams.get('sthana');
  const sectionId = section => String(section._id || section.id);
  const [sections, setSections] = useState([]);
  const selectedSthana = sections.find(section => sectionId(section) === selectedSthanaId);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [completedChapters] = useState(() => {
    try {
      const saved = localStorage.getItem('ayur_completed_chapters');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setSections([]);
    setSearchQuery('');

    fetch(`/api/student/myChapters/subject/${id}`)
      .then(r => r.json())
      .then(d => {
        if (!mounted) return;
        if (d.status && d.data && Array.isArray(d.data)) {
          setSections(d.data);
        } else {
          fetch(`/api/sub-subject/chapter/active/${id}`)
            .then(r2 => r2.json())
            .then(d2 => {
              if (d2.status && d2.data) {
                setSections([
                  {
                    id: 'default',
                    name: 'Subject Chapters',
                    chapters: d2.data
                  }
                ]);
              }
            })
            .catch(console.error);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const query = searchQuery.trim().toLowerCase();
  const chapters = (selectedSthana?.chapters || []).filter(chapter => !query || `${chapter.name || ''} ${chapter.desc || ''}`.toLowerCase().includes(query));
  const matchingSthanas = sections.filter(section => !query || (section.name || '').toLowerCase().includes(query));

  function selectSthana(section) {
    setSearchQuery('');
    setSearchParams({ sthana: sectionId(section) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showSthanas() {
    setSearchQuery('');
    setSearchParams({});
  }

  return (
    <StudentAppShell>
      <PageContainer>
        {selectedSthana ? <BackLink onClick={showSthanas}>All sections</BackLink> : <BackLink to="/courses">Courses</BackLink>}
        <PageHead title={selectedSthana ? selectedSthana.name : 'Choose a section'}
          note={loading ? '' : selectedSthana ? `${selectedSthana.chapters?.length || 0} chapters` : 'Each Sthana or section opens its own chapters.'} />
        {(loading || sections.length > 0) && <SearchBox value={searchQuery} onChange={setSearchQuery} placeholder={selectedSthana ? 'Search chapters' : 'Search sections'} />}

        {loading ? (
          <CardSkeleton count={6} label="Loading chapters" />
        ) : !selectedSthana ? <>
          {selectedSthanaId && <p role="status">This section is no longer available. Choose another one below.</p>}
          {matchingSthanas.length ? <div className="pc-grid is-small is-tall">{matchingSthanas.map((section, index) => <PictureCard key={sectionId(section)} index={index}
            img={section.img} fallback={section.chapters?.find(chapter => chapter.img)?.img} title={section.name} meta={`${section.chapters?.length || 0} chapters`} onClick={() => selectSthana(section)} />)}</div>
            : <Empty icon={BookOpen} title={searchQuery ? 'No section matches your search' : 'No chapters in this subject yet'} />}
        </> : chapters.length === 0 ? (
          <Empty icon={BookOpen} title={searchQuery ? 'No chapter matches your search' : 'No chapters in this section yet'} />
        ) : (
          <div className="pc-grid is-small is-tall">{chapters.map((chapter, index) => {
            const chapterId = chapter._id || chapter.id;
            return <PictureCard key={chapterId} index={index} to={`/student/chapter-details/${id}/${chapterId}?sthana=${encodeURIComponent(sectionId(selectedSthana))}`}
              img={chapter.img} fallback={selectedSthana.img} title={chapter.name} note={chapter.desc} meta={completedChapters.includes(chapterId) ? 'Completed' : ''} />;
          })}</div>
        )}
      </PageContainer>
    </StudentAppShell>
  );
}
