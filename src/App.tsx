import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { useAuthStore } from '@/store/useAuthStore';

const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const TemplatesPage = lazy(() =>
  import('@/pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage })),
);
const TemplateDetailPage = lazy(() =>
  import('@/pages/TemplateDetailPage').then((m) => ({ default: m.TemplateDetailPage })),
);
const StartCvPage = lazy(() =>
  import('@/pages/StartCvPage').then((m) => ({ default: m.StartCvPage })),
);
const CvEditorPage = lazy(() =>
  import('@/pages/CvEditorPage').then((m) => ({ default: m.CvEditorPage })),
);
const CvPreviewPage = lazy(() =>
  import('@/pages/CvPreviewPage').then((m) => ({ default: m.CvPreviewPage })),
);
const MyCvsPage = lazy(() =>
  import('@/pages/MyCvsPage').then((m) => ({ default: m.MyCvsPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const AccountPage = lazy(() =>
  import('@/pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const GuidesPage = lazy(() =>
  import('@/pages/GuidesPage').then((m) => ({ default: m.GuidesPage })),
);
const GuideDetailPage = lazy(() =>
  import('@/pages/GuideDetailPage').then((m) => ({ default: m.GuideDetailPage })),
);
const BlogPage = lazy(() => import('@/pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() =>
  import('@/pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const user = useAuthStore((s) => s.user);
  const init = useAuthStore((s) => s.init);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    void init();
  }, [init]);

  return (
    <AppLayout user={user} onLogout={logout}>
      <ScrollToTop />
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/mau-cv" element={<TemplatesPage />} />
          <Route path="/mau-cv/:slug" element={<TemplateDetailPage />} />
          <Route path="/tao-cv" element={<StartCvPage />} />
          <Route path="/cv/:id/chinh-sua" element={<CvEditorPage />} />
          <Route path="/cv/:id/xem-truoc" element={<CvPreviewPage />} />
          <Route
            path="/cv-cua-toi"
            element={
              <ProtectedRoute>
                <MyCvsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
          <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
          <Route path="/dat-lai-mat-khau" element={<ResetPasswordPage />} />
          <Route
            path="/tai-khoan"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route path="/huong-dan" element={<GuidesPage />} />
          <Route path="/huong-dan/:slug" element={<GuideDetailPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}
