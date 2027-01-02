import './services/backGuard'; // before the router, so a running test can hold the Back button
import { inTelegram } from './services/telegram'; // before the router, so Telegram's data is not read as a page
import TelegramBridge from './components/TelegramBridge';
import PortalStyleGate from './components/PortalStyleGate';
import PageLoader from './components/PageLoader';
import { loadPageFile, isPageFileError, mayAutoReload } from './services/pageLoading';
import { prefetchPortalStyles } from './services/portalStyles';
import React, { useEffect, lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import Toast from './components/Toast';
import StudentSoundEffects from './components/StudentSoundEffects';

// Auth pages (there is no public home page; "/" opens sign-in)
const LoginPage = lazyPage(() => import('./pages/LoginPage'));
const RegisterPage = lazyPage(() => import('./pages/RegisterPage'));
const OnboardingPage = lazyPage(() => import('./pages/OnboardingPage'));
const ForgotPasswordPage = lazyPage(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazyPage(() => import('./pages/ResetPasswordPage'));
import ProtectedRoute from './components/auth/ProtectedRoute';
const PaymentStatusPage = lazyPage(() => import('./pages/PaymentStatusPage'));
import EnrollmentGate from './components/auth/EnrollmentGate';

// Admin System Pages (V3 Premium Management)
const AdminProtectedLayout = lazyPage(() => import('./components/admin/AdminProtectedLayout'));
const AdminLoginPage = lazyPage(() => import('./pages/admin/AdminLoginPage'));
const AdminOnboardingPage = lazyPage(() => import('./pages/admin/AdminOnboardingPage'));
const AdminAccessPage = lazyPage(() => import('./pages/admin/AdminAccessPage'));
const AdminDashboardOverview = lazyPage(() => import('./pages/admin/AdminDashboardOverview'));
const AdminStudentDirectory = lazyPage(() => import('./pages/admin/AdminStudentDirectory'));
const AdminMembershipPlans = lazyPage(() => import('./pages/admin/AdminMembershipPlans'));
const AdminPaymentSettings = lazyPage(() => import('./pages/admin/AdminPaymentSettings'));
const AdminPaymentReconciliation = lazyPage(() => import('./pages/admin/AdminPaymentReconciliation'));
const AdminPaymentGateway = lazyPage(() => import('./pages/admin/AdminPaymentGateway'));
const AdminSupabaseDiagnostics = lazyPage(() => import('./pages/admin/AdminSupabaseDiagnostics'));
const AdminReportsAndExports = lazyPage(() => import('./pages/admin/AdminReportsAndExports'));
const AdminEmailCenter = lazyPage(() => import('./pages/admin/AdminEmailCenter'));
const AdminGoogleLoginSettings = lazyPage(() => import('./pages/admin/AdminGoogleLoginSettings'));
const AdminDemoLinks = lazyPage(() => import('./pages/admin/AdminDemoLinks'));
const AdminLiveClassesPage = lazyPage(() => import('./pages/admin/AdminLiveClassesPage'));
const DemoAccessPage = lazyPage(() => import('./pages/DemoAccessPage'));

// Student Educational Pages
const DashboardPage = lazyPage(() => import('./pages/DashboardPage'));
const AyurscholarPage = lazyPage(() => import('./pages/AyurscholarPage'));
const CoursesPage = lazyPage(() => import('./pages/CoursesPage'));
const CourseDetailPage = lazyPage(() => import('./pages/CourseDetailPage'));
const CourseCategoryPage = lazyPage(() => import('./pages/CourseCategoryPage'));
const SubjectModulesPage = lazyPage(() => import('./pages/SubjectModulesPage'));
const ChapterLessonsPage = lazyPage(() => import('./pages/ChapterLessonsPage'));
const LessonViewPage = lazyPage(() => import('./pages/LessonViewPage'));
const StudentTestSeriesPage = lazyPage(() => import('./pages/StudentTestSeriesPage'));
const StudentTestPapersPage = lazyPage(() => import('./pages/StudentTestPapersPage'));
const ExamEnginePage = lazyPage(() => import('./pages/ExamEnginePage'));
const TestResultPage = lazyPage(() => import('./pages/TestResultPage'));
const PerformancePage = lazyPage(() => import('./pages/PerformancePage'));
const BookmarksPage = lazyPage(() => import('./pages/BookmarksPage'));
const MorePage = lazyPage(() => import('./pages/MorePage'));
const StudentTasksPage = lazyPage(() => import('./pages/StudentTasksPage'));
const LearnLivePage = lazyPage(() => import('./pages/LearnLivePage'));
const StudentProfilePage = lazyPage(() => import('./pages/StudentProfilePage'));
const StudentMembershipPage = lazyPage(() => import('./pages/StudentMembershipPage'));
const SettingsPage = lazyPage(() => import('./pages/SettingsPage'));
import CrumpledPaperBackground from './components/canvas/CrumpledPaperBackground';

function lazyPage(load) {
  const Page = lazy(() => loadPageFile(load));
  Page.preload = load;
  return Page;
}

// Start fetching the page a returning student is about to see, without waiting
// for the account check; then quietly fetch the other main classroom pages.
const MAIN_PAGES = [DashboardPage, CoursesPage, SubjectModulesPage, ChapterLessonsPage, LessonViewPage, StudentTestSeriesPage, StudentTestPapersPage,
  LearnLivePage, BookmarksPage, PerformancePage, StudentTasksPage, StudentProfilePage, StudentMembershipPage, SettingsPage];
try {
  const route = window.location.hash.replace(/^#/, '').split('?')[0];
  if ((localStorage.getItem('ayur_auth_token') || localStorage.getItem('ayur_admin_token')) && ['', '/', '/app', '/dashboard', '/login'].includes(route)) DashboardPage.preload().catch(() => {});
} catch {}

let warmedUp = false;
function WarmUp() {
  const { pathname } = useLocation();
  useEffect(() => {
    const link = navigator.connection;
    if (warmedUp || pathname.startsWith('/admin') || link?.saveData || /2g/.test(link?.effectiveType || '')) return undefined;
    const timer = setTimeout(async () => {
      warmedUp = true;
      prefetchPortalStyles(document);
      for (const page of MAIN_PAGES) { try { await page.preload(); } catch { return; } }
    }, 1200);
    return () => clearTimeout(timer);
  }, [pathname]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function StartRoute() {
  const { user, loading, unreachable } = useAuth();
  if (loading) return <PageLoader />;
  return <Navigate to={user || unreachable ? '/app' : '/login'} replace />;
}

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    if (isPageFileError(error) && mayAutoReload(sessionStorage)) window.location.reload();
  }
  componentDidUpdate(previous) {
    if (this.state.hasError && previous.path !== this.props.path) this.setState({ hasError: false });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-primary)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Unable to load this view</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>A new update may have been published. Reload to continue.</p>
          <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageErrorBoundary({ children }) {
  return <RouteErrorBoundary path={useLocation().pathname}>{children}</RouteErrorBoundary>;
}

export default function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <AppProvider>
          <HashRouter>
          <ScrollToTop />
          <WarmUp />
          {inTelegram() && <TelegramBridge />}
          <StudentSoundEffects />
          <CrumpledPaperBackground />
          <div className="app-viewport min-vh-100 d-flex flex-column" style={{ backgroundColor: 'transparent', position: 'relative', zIndex: 1 }}>
            <main className="flex-grow-1">
              <PortalStyleGate>
              <PageErrorBoundary>
              <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* ==========================================================
                    1. SIGN-IN & ACCOUNT ACCESS
                    ========================================================== */}
                <Route path="/" element={<StartRoute />} />
                <Route path="/pricing" element={<StartRoute />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/payment-status" element={<PaymentStatusPage />} />
                <Route path="/register" element={<EnrollmentGate><RegisterPage /></EnrollmentGate>} />
                <Route path="/onboarding" element={<EnrollmentGate><OnboardingPage /></EnrollmentGate>} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/demo/:token" element={<DemoAccessPage />} />

                {/* ==========================================================
                    2. PRIMARY STUDENT LEARNING PLATFORM (GATED & PROTECTED)
                    ========================================================== */}
                <Route path="/app" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/learn" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/courses/:id" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/course/:id" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
                <Route path="/course-category" element={<ProtectedRoute><CourseCategoryPage /></ProtectedRoute>} />
                <Route path="/subjects/:id" element={<ProtectedRoute><SubjectModulesPage /></ProtectedRoute>} />
                <Route path="/chapters/:id" element={<ProtectedRoute><ChapterLessonsPage /></ProtectedRoute>} />
                <Route path="/lesson/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/tests" element={<ProtectedRoute><StudentTestSeriesPage /></ProtectedRoute>} />
                <Route path="/tests/series/:id" element={<ProtectedRoute><StudentTestPapersPage /></ProtectedRoute>} />
                <Route path="/practice/:id" element={<Navigate to="/courses" replace />} />
                <Route path="/exam/:id" element={<ProtectedRoute><ExamEnginePage /></ProtectedRoute>} />
                <Route path="/exam/result" element={<ProtectedRoute><TestResultPage /></ProtectedRoute>} />
                <Route path="/performance" element={<ProtectedRoute><PerformancePage /></ProtectedRoute>} />
                <Route path="/bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
                <Route path="/tasks" element={<ProtectedRoute><StudentTasksPage /></ProtectedRoute>} />
                <Route path="/learn-live" element={<ProtectedRoute><LearnLivePage /></ProtectedRoute>} />
                <Route path="/ayurscholar" element={<ProtectedRoute><AyurscholarPage /></ProtectedRoute>} />

                {/* Account & Membership (Accessible even when membership needs renewal) */}
                <Route path="/membership" element={<ProtectedRoute allowExpired={true}><StudentMembershipPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute allowExpired={true}><StudentProfilePage /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute allowExpired={true}><SettingsPage /></ProtectedRoute>} />
                <Route path="/more" element={<ProtectedRoute><MorePage /></ProtectedRoute>} />

                {/* Safe compatibility redirects */}
                <Route path="/practice" element={<Navigate to="/courses" replace />} />
                <Route path="/practice-mode" element={<Navigate to="/courses" replace />} />
                <Route path="/notes" element={<Navigate to="/courses" replace />} />
                <Route path="/purchase-history" element={<Navigate to="/membership" replace />} />

                {/* ==========================================================
                    3. LEGACY ROUTE COMPATIBILITY ALIASES & REDIRECTS
                    Ensures all existing student bookmarks and deep-links work
                    ========================================================== */}
                <Route path="/student" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/student/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/student/courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/student/courses/:id" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/student-courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                <Route path="/student/course-category" element={<ProtectedRoute><CourseCategoryPage /></ProtectedRoute>} />
                <Route path="/student/subject/:id" element={<ProtectedRoute><SubjectModulesPage /></ProtectedRoute>} />
                <Route path="/student/mysubject/:id" element={<ProtectedRoute><SubjectModulesPage /></ProtectedRoute>} />
                <Route path="/student/chapter/:id" element={<ProtectedRoute><ChapterLessonsPage /></ProtectedRoute>} />
                <Route path="/student/mychapter/:id" element={<ProtectedRoute><ChapterLessonsPage /></ProtectedRoute>} />
                <Route path="/student/chapter-details/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/student/chapter-details/:subId/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/student/chapter_details/:subId/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/student/chapter%20details/:subId/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/chapter-details/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/student/lesson/:id" element={<ProtectedRoute><LessonViewPage /></ProtectedRoute>} />
                <Route path="/student/student-tests" element={<ProtectedRoute><StudentTestSeriesPage /></ProtectedRoute>} />
                <Route path="/student-tests" element={<ProtectedRoute><StudentTestSeriesPage /></ProtectedRoute>} />
                <Route path="/student/my-tests" element={<ProtectedRoute><StudentTestSeriesPage /></ProtectedRoute>} />
                <Route path="/student/student-tests-testpaper/:id" element={<ProtectedRoute><StudentTestPapersPage /></ProtectedRoute>} />
                <Route path="/student-tests-testpaper/:id" element={<ProtectedRoute><StudentTestPapersPage /></ProtectedRoute>} />
                <Route path="/student/my-tests/:id" element={<ProtectedRoute><StudentTestPapersPage /></ProtectedRoute>} />
                <Route path="/student/quiz-practice/:id" element={<Navigate to="/courses" replace />} />
                <Route path="/quiz-practice/:id" element={<Navigate to="/courses" replace />} />
                <Route path="/student/practice-mode" element={<Navigate to="/courses" replace />} />
                <Route path="/student/practice" element={<Navigate to="/courses" replace />} />
                <Route path="/student/bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
                <Route path="/student/more" element={<ProtectedRoute><MorePage /></ProtectedRoute>} />
                <Route path="/student/exam-mode/:id" element={<ProtectedRoute><ExamEnginePage /></ProtectedRoute>} />
                <Route path="/exam-mode/:id" element={<ProtectedRoute><ExamEnginePage /></ProtectedRoute>} />
                <Route path="/student/quiz-result" element={<ProtectedRoute><TestResultPage /></ProtectedRoute>} />
                <Route path="/quiz-result" element={<ProtectedRoute><TestResultPage /></ProtectedRoute>} />
                <Route path="/student/my-performance" element={<ProtectedRoute><PerformancePage /></ProtectedRoute>} />
                <Route path="/my-performance" element={<ProtectedRoute><PerformancePage /></ProtectedRoute>} />
                <Route path="/student/purchaseHistory" element={<Navigate to="/membership" replace />} />
                <Route path="/student/membership" element={<Navigate to="/membership" replace />} />
                <Route path="/student/student-my-task" element={<ProtectedRoute><StudentTasksPage /></ProtectedRoute>} />
                <Route path="/student/learn-live" element={<ProtectedRoute><LearnLivePage /></ProtectedRoute>} />
                <Route path="/student/edit-student-profile" element={<ProtectedRoute allowExpired={true}><StudentProfilePage /></ProtectedRoute>} />
                <Route path="/student/settings" element={<ProtectedRoute allowExpired={true}><SettingsPage /></ProtectedRoute>} />
                <Route path="/student/notes" element={<Navigate to="/courses" replace />} />

                {/* ==========================================================
                    4. V3 PREMIUM ADMINISTRATION & FINANCIAL MANAGEMENT
                    Gated with role-based access control (Super, Admissions, Finance)
                    ========================================================== */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/onboarding" element={<AdminOnboardingPage />} />
                <Route path="/admin" element={<AdminProtectedLayout title="Executive Overview"><AdminDashboardOverview /></AdminProtectedLayout>} />
                <Route path="/admin/admins" element={<AdminProtectedLayout title="Administrator Access"><AdminAccessPage /></AdminProtectedLayout>} />
                <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
                <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
                <Route path="/admin/students" element={<AdminProtectedLayout title="Student Directory"><AdminStudentDirectory /></AdminProtectedLayout>} />
                <Route path="/admin/demo-links" element={<AdminProtectedLayout title="Student Demo Links"><AdminDemoLinks /></AdminProtectedLayout>} />
                <Route path="/admin/registered-students" element={<Navigate to="/admin/students" replace />} />
                <Route path="/admin/live-classes" element={<AdminProtectedLayout title="Live Classes & Updates"><AdminLiveClassesPage /></AdminProtectedLayout>} />
                <Route path="/admin/plans" element={<AdminProtectedLayout title="Membership Plans"><AdminMembershipPlans /></AdminProtectedLayout>} />
                <Route path="/admin/payments/gateway" element={<AdminProtectedLayout title="Razorpay Payment Gateway"><AdminPaymentGateway /></AdminProtectedLayout>} />
                <Route path="/admin/gateway" element={<Navigate to="/admin/payments/gateway" replace />} />
                <Route path="/admin/payments/reconciliation" element={<Navigate to="/admin/reports" replace />} />
                <Route path="/admin/payments/settings" element={<Navigate to="/admin/payments/gateway" replace />} />
                <Route path="/admin/integrations/bank-email" element={<Navigate to="/admin/payments/gateway" replace />} />
                <Route path="/admin/integrations/supabase" element={<Navigate to="/admin/reports" replace />} />
                <Route path="/admin/reports" element={<AdminProtectedLayout title="Institutional Reports & Ledger"><AdminReportsAndExports /></AdminProtectedLayout>} />
                <Route path="/admin/email" element={<AdminProtectedLayout title="Email Center (Hostinger SMTP)"><AdminEmailCenter /></AdminProtectedLayout>} />
                <Route path="/admin/email-center" element={<Navigate to="/admin/email" replace />} />
                <Route path="/admin/smtp" element={<Navigate to="/admin/email" replace />} />

                {/* Authentication & Google Login Settings */}
                <Route path="/admin/auth/google" element={<AdminProtectedLayout title="Google Login Settings"><AdminGoogleLoginSettings /></AdminProtectedLayout>} />
                <Route path="/admin/auth" element={<Navigate to="/admin/auth/google" replace />} />
                <Route path="/admin/settings/auth" element={<Navigate to="/admin/auth/google" replace />} />
                <Route path="/admin/google-login" element={<Navigate to="/admin/auth/google" replace />} />

                {/* Unknown addresses go to the start route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
              </PageErrorBoundary>
              </PortalStyleGate>
            </main>
            <Toast />
          </div>
        </HashRouter>
      </AppProvider>
    </AdminAuthProvider>
  </AuthProvider>
);
}
