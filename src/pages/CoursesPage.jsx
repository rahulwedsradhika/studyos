import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import StudentCourseCard from '../components/StudentCourseCard';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { Empty, PageHead, SearchBox } from '../components/study/StudyKit';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadCourses = () => {
    setLoading(true);
    setLoadError('');
    // The courses never wait for the category buttons.
    fetch('/api/category/active').then(r => r.json()).then(catRes => { if (catRes.status && Array.isArray(catRes.data)) setCategories(catRes.data); }).catch(() => {});
    fetch('/api/course').then(r => r.json()).catch(() => ({ status: false })).then(courseRes => {
      if (courseRes.status && Array.isArray(courseRes.data)) setCourses(courseRes.data);
      else setLoadError('Courses could not be loaded right now.');
    }).finally(() => setLoading(false));
  };
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: categoryParamId } = useParams();

  const selectedCategory = categoryParamId || searchParams.get('category') || '';
  const searchFilter = searchParams.get('search') || '';
  const [localSearch, setLocalSearch] = useState(searchFilter);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    setLocalSearch(searchFilter);
  }, [searchFilter]);

  const handleCategorySelect = (catId) => {
    const params = new URLSearchParams(searchParams);
    if (catId) params.set('category', catId);
    else params.delete('category');
    setSearchParams(params);
  };

  const filteredCourses = courses.filter(c => {
    const matchesCategory = !selectedCategory || c.categoryID?._id === selectedCategory || c.categoryID === selectedCategory;
    const query = localSearch.trim().toLowerCase();
    const matchesSearch = !query || 
      (c.name && c.name.toLowerCase().includes(query)) || 
      (c.detail && c.detail.toLowerCase().includes(query)) ||
      (c.categoryID?.name && c.categoryID.name.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });

  return (
    <StudentAppShell>
      <PageContainer>
        <PageHead title="Courses" note="Choose a course to open its subjects, lectures and notes." />
        <SearchBox value={localSearch} onChange={setLocalSearch} placeholder="Search courses" />

        {categories.length > 0 && <div className="pm-chips" role="group" aria-label="Course categories">
          <button type="button" aria-pressed={!selectedCategory} onClick={() => handleCategorySelect('')}>All{courses.length > 0 && ` (${courses.length})`}</button>
          {categories.map(cat => <button key={cat._id} type="button" aria-pressed={selectedCategory === cat._id}
            onClick={() => handleCategorySelect(cat._id)}>{cat.name}</button>)}
        </div>}

        {loading ? (
          <CardSkeleton count={6} label="Loading courses" />
        ) : loadError && courses.length === 0 ? (
          <Empty icon={BookOpen} title={loadError}>
            <button type="button" onClick={loadCourses} className="editorial-btn editorial-btn-primary">Try again</button>
          </Empty>
        ) : filteredCourses.length === 0 ? (
          <Empty icon={BookOpen} title="No courses found" note={localSearch ? `Nothing matches “${localSearch}”.` : 'There are no courses in this category yet.'}>
            <button type="button" className="editorial-btn editorial-btn-secondary" onClick={() => { setLocalSearch(''); setSearchParams({}); }}>Show all courses</button>
          </Empty>
        ) : (
          <div className="pc-grid">{filteredCourses.map((course, index) => <StudentCourseCard key={course._id} course={course} index={index} />)}</div>
        )}
      </PageContainer>
    </StudentAppShell>
  );
}
