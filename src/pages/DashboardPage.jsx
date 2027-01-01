import StudentActivity from '../components/StudentActivity';
import InstallAppButton from '../components/InstallAppButton';
import { studentFetch as fetch } from '../services/studentFetch';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Play, 
  GraduationCap, 
  ChevronRight, 
  BookOpen, 
  FileText
} from 'lucide-react';
import StudentAppShell from '../components/StudentAppShell';
import PageContainer from '../components/shell/PageContainer';
import { CardSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../services/apiBase';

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

  const studentName = (user?.fullName || user?.full_name || user?.name || '').trim();

  return (
    <StudentAppShell>
      <PageContainer>
        {/* 1. Minimal Welcome Area (Claude Warmth & Clean Clarity) */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="editorial-badge editorial-badge-terracotta">
              Pratyaksh Ayurveda Learning
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 2.2vw, 1.85rem)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
            {studentName ? `Welcome back, ${studentName}` : 'Welcome back'}
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
            Discover your next lecture, explore courses, and prepare with real test papers.
          </p>
        </div>

        <InstallAppButton compact />
        <StudentActivity />

        {loadError && (
          <div role="alert" className="editorial-card p-4 mb-4 d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <span>Your courses and tests could not be loaded.</span>
            <button type="button" className="editorial-btn editorial-btn-secondary" onClick={loadDashboard}>Try again</button>
          </div>
        )}

        {/* 3. My Academic Courses (Compact, Proportional Cards) */}
        <div style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                Explore Academic Courses
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                Browse the available curricula, Samhita modules and study resources.
              </p>
            </div>
            <Link 
              to="/courses" 
              className="editorial-btn editorial-btn-outline" 
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            >
              <span>View All Courses</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={3} label="Loading courses" />
          ) : (
            <div className="row g-3 g-md-4">
              {courses.slice(0, 3).map((c) => {
                const imgSrc = resolveAssetUrl(c.img || 'upload/1777645147681_28.png');
                return (
                  <div key={c._id} className="col-12 col-md-6 col-lg-4">
                    <div className="editorial-card h-100 d-flex flex-column justify-content-between">
                      {/* Course Image Thumbnail (16:9) */}
                      <div style={{ width: '100%', aspectRatio: '16/9', overflow: 'hidden', backgroundColor: 'var(--bg-subtle)' }}>
                        <img
                          src={imgSrc}
                          alt={c.name}
                          loading="lazy"
                          decoding="async"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                        />
                      </div>

                      {/* Course Body */}
                      <div className="p-3 d-flex flex-column justify-content-between flex-grow-1">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                            <span className="editorial-badge" style={{ fontSize: '0.7rem' }}>
                              {c.categoryID?.name || 'AIAPGET'}
                            </span>
                          </div>

                          <h3 style={{ fontSize: '1.02rem', fontWeight: 650, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                            {c.name}
                          </h3>
                          <p 
                            style={{ 
                              fontSize: '0.82rem', 
                              color: 'var(--text-secondary)', 
                              marginBottom: '1rem',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              lineHeight: 1.45
                            }}
                          >
                            {c.detail || 'Authentic curriculum with high-yield recorded lectures and structured tests.'}
                          </p>
                        </div>

                        <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                          <Link
                            to={`/subjects/${c._id}`}
                            className="editorial-btn editorial-btn-secondary w-100"
                            style={{ fontSize: '0.82rem', padding: '0.45rem 0.75rem' }}
                          >
                            <span>Explore Subjects</span>
                            <ChevronRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Available Test Series */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                Test Series &amp; Mock Exams
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                NTA AIAPGET format papers with timed simulations and Samhita commentary reviews.
              </p>
            </div>
            <Link 
              to="/tests" 
              className="editorial-btn editorial-btn-outline" 
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            >
              <span>View All Series</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          {testsLoading && <CardSkeleton count={3} label="Loading test series" />}
          <div className="row g-3 g-md-4">
            {testSeries.slice(0, 3).map((ts) => {
              const tsImg = resolveAssetUrl(ts.img || 'upload/1777645990779_29.png');
              return (
                <div key={ts._id} className="col-12 col-md-6 col-lg-4">
                  <div className="editorial-card h-100 d-flex flex-column justify-content-between">
                    {/* Test Banner Thumbnail */}
                    <div style={{ width: '100%', aspectRatio: '16/9', overflow: 'hidden', backgroundColor: 'var(--bg-subtle)' }}>
                      <img
                        src={tsImg}
                        alt={ts.name}
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                      />
                    </div>

                    {/* Series Details */}
                    <div className="p-3 d-flex flex-column justify-content-between flex-grow-1">
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 650, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                          {ts.name}
                        </h3>
                        <p 
                          style={{ 
                            fontSize: '0.82rem', 
                            color: 'var(--text-secondary)', 
                            marginBottom: '1rem',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            lineHeight: 1.45
                          }}
                        >
                          {ts.detail || ts.desc || 'Comprehensive Samhita and Subject-wise Test Series'}
                        </p>
                      </div>

                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                        <Link
                          to={`/tests/series/${ts._id}`}
                          className="editorial-btn editorial-btn-secondary w-100"
                          style={{ fontSize: '0.82rem', padding: '0.45rem 0.75rem' }}
                        >
                          <span>Open Test Papers</span>
                          <ChevronRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </PageContainer>
    </StudentAppShell>
  );
}
