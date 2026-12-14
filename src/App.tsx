import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { UpgradeModal } from '@/components/billing/UpgradeModal';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';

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
const ImportCvPage = lazy(() =>
  import('@/pages/ImportCvPage').then((m) => ({ default: m.ImportCvPage })),
);
const CvEditorPage = lazy(() =>
  import('@/pages/CvEditorPage').then((m) => ({ default: m.CvEditorPage })),
);
const CvPreviewPage = lazy(() =>
  import('@/pages/CvPreviewPage').then((m) => ({ default: m.CvPreviewPage })),
);
const MyCvsPage = lazy(() => import('@/pages/MyCvsPage').then((m) => ({ default: m.MyCvsPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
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
const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const PortfolioDashboardPage = lazy(() =>
  import('@/pages/PortfolioDashboardPage').then((m) => ({ default: m.PortfolioDashboardPage })),
);
const PortfolioTimelinePage = lazy(() =>
  import('@/pages/PortfolioTimelinePage').then((m) => ({ default: m.PortfolioTimelinePage })),
);
const PortfolioEntryFormPage = lazy(() =>
  import('@/pages/PortfolioEntryFormPage').then((m) => ({ default: m.PortfolioEntryFormPage })),
);
const PortfolioEntryDetailPage = lazy(() =>
  import('@/pages/PortfolioEntryDetailPage').then((m) => ({ default: m.PortfolioEntryDetailPage })),
);
const SkillMapPage = lazy(() =>
  import('@/pages/SkillMapPage').then((m) => ({ default: m.SkillMapPage })),
);
const TailoredCvPage = lazy(() =>
  import('@/pages/TailoredCvPage').then((m) => ({ default: m.TailoredCvPage })),
);
const ShareManagerPage = lazy(() =>
  import('@/pages/ShareManagerPage').then((m) => ({ default: m.ShareManagerPage })),
);
const CredentialInboxPage = lazy(() =>
  import('@/pages/CredentialInboxPage').then((m) => ({ default: m.CredentialInboxPage })),
);
const PublicProfilePage = lazy(() =>
  import('@/pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage })),
);
const VerifyInvitePage = lazy(() =>
  import('@/pages/VerifyInvitePage').then((m) => ({ default: m.VerifyInvitePage })),
);
const SampleProfilePage = lazy(() =>
  import('@/pages/PublicInfoPages').then((m) => ({ default: m.SampleProfilePage })),
);
const CredentialLookupPage = lazy(() =>
  import('@/pages/PublicInfoPages').then((m) => ({ default: m.CredentialLookupPage })),
);
const ProcessTrustPage = lazy(() =>
  import('@/pages/PublicInfoPages').then((m) => ({ default: m.ProcessTrustPage })),
);
const PlansPage = lazy(() => import('@/pages/PlansPage').then((m) => ({ default: m.PlansPage })));
const LegalPage = lazy(() =>
  import('@/pages/PublicInfoPages').then((m) => ({ default: m.LegalPage })),
);
const OperationsPortalPage = lazy(() =>
  import('@/pages/OperationsPortalPage').then((m) => ({ default: m.OperationsPortalPage })),
);
const DigitalPassportPage = lazy(() =>
  import('@/pages/DigitalPassportPage').then((m) => ({ default: m.DigitalPassportPage })),
);
const SamplePassportPage = lazy(() =>
  import('@/pages/SamplePassportPage').then((m) => ({ default: m.SamplePassportPage })),
);
const MyPlanPage = lazy(() =>
  import('@/pages/MyPlanPage').then((m) => ({ default: m.MyPlanPage })),
);
const CheckoutPage = lazy(() =>
  import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const CvReviewPage = lazy(() =>
  import('@/pages/CvReviewPage').then((m) => ({ default: m.CvReviewPage })),
);
const ProgramPage = lazy(() =>
  import('@/pages/ProgramPage').then((m) => ({ default: m.ProgramPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function ScrollToTop() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Handle Supabase password recovery redirect (?reset=1)
  useEffect(() => {
    if (search.includes('reset=1') && pathname !== '/dat-lai-mat-khau') {
      navigate('/dat-lai-mat-khau?cloud=1', { replace: true });
    }
  }, [search, pathname, navigate]);

  return null;
}

export default function App() {
  const user = useAuthStore((s) => s.user);
  const init = useAuthStore((s) => s.init);
  const logout = useAuthStore((s) => s.logout);

  const authMode = useAuthStore((s) => s.authMode);
  const loadBilling = useBillingStore((s) => s.loadForUser);
  const clearBilling = useBillingStore((s) => s.clear);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (user?.id) void loadBilling(user.id, authMode);
    else clearBilling();
  }, [user?.id, authMode, loadBilling, clearBilling]);

  return (
    <AppLayout user={user} onLogout={logout}>
      <ScrollToTop />
      <UpgradeModal />
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Public Marketing & CV Templates */}
          <Route path="/" element={<HomePage />} />
          <Route path="/mau-cv" element={<TemplatesPage />} />
          <Route path="/mau-cv/:slug" element={<TemplateDetailPage />} />
          <Route path="/quy-trinh" element={<ProcessTrustPage />} />
          <Route path="/ho-so-mau" element={<SampleProfilePage />} />
          <Route path="/tra-cuu" element={<CredentialLookupPage />} />
          <Route path="/goi-dich-vu" element={<PlansPage />} />
          <Route path="/dieu-khoan" element={<LegalPage />} />
          <Route path="/chuong-trinh-khoa" element={<ProgramPage />} />
          <Route path="/cv-so-mau" element={<SamplePassportPage />} />
          <Route path="/huong-dan" element={<GuidesPage />} />
          <Route path="/huong-dan/:slug" element={<GuideDetailPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />

          {/* Public Recruiter Share View & Verifier Invite */}
          <Route path="/p/:slug" element={<PublicProfilePage />} />
          <Route path="/xac-nhan/:token" element={<VerifyInvitePage />} />

          {/* CV Builder (Guest trial allowed, saved to account upon signup/login) */}
          <Route path="/tao-cv" element={<StartCvPage />} />
          <Route path="/nhap-cv" element={<ImportCvPage />} />
          <Route path="/cv/:id/chinh-sua" element={<CvEditorPage />} />
          <Route path="/cv/:id/xem-truoc" element={<CvPreviewPage />} />

          {/* Auth */}
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
          <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
          <Route path="/dat-lai-mat-khau" element={<ResetPasswordPage />} />

          {/* Digital Portfolio Workspace (Protected) */}
          <Route
            path="/thiet-lap"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ho-so"
            element={
              <ProtectedRoute>
                <PortfolioDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hoc-ky"
            element={
              <ProtectedRoute>
                <PortfolioTimelinePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trai-nghiem"
            element={
              <ProtectedRoute>
                <PortfolioEntryFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trai-nghiem/:id"
            element={
              <ProtectedRoute>
                <PortfolioEntryFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chi-tiet/:id"
            element={
              <ProtectedRoute>
                <PortfolioEntryDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ky-nang"
            element={
              <ProtectedRoute>
                <SkillMapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/theo-vi-tri"
            element={
              <ProtectedRoute>
                <TailoredCvPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chia-se"
            element={
              <ProtectedRoute>
                <ShareManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chung-nhan"
            element={
              <ProtectedRoute>
                <CredentialInboxPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/van-hanh"
            element={
              <ProtectedRoute>
                <OperationsPortalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ho-so-so"
            element={
              <ProtectedRoute>
                <DigitalPassportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/goi-cua-toi"
            element={
              <ProtectedRoute>
                <MyPlanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/thanh-toan"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ho-tro-cv"
            element={
              <ProtectedRoute>
                <CvReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cv-cua-toi"
            element={
              <ProtectedRoute>
                <MyCvsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tai-khoan"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}
