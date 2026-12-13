import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, FileText, RefreshCw, Search, Sparkles, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate } from '@/content/sample-cvs';
import {
  getTemplateMeta,
  ROLE_SUGGESTIONS,
  TEMPLATES_META,
} from '@/cv-templates/themes';
import { normalizeSearch } from '@/lib/vietnamese';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import type { CvLanguage, TemplateId } from '@/types/cv';

export const StartCvPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const createCv = useCvStore((s) => s.createCv);

  const initialSlug = (searchParams.get('mau') as TemplateId) || 'hanh-trinh';
  const validInitial = TEMPLATES_META.some((m) => m.id === initialSlug)
    ? initialSlug
    : 'hanh-trinh';

  const [targetRole, setTargetRole] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cvLanguage, setCvLanguage] = useState<CvLanguage>('vi');
  const [mode, setMode] = useState<'template' | 'blank'>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(validInitial);
  const [shuffleOffset, setShuffleOffset] = useState(0);

  const selectedMeta = getTemplateMeta(selectedTemplate);

  // 4 visible cards in right 2x2 grid (shuffles through all 6 templates on "Đổi mẫu")
  const visibleTemplates = useMemo(() => {
    const list = [...TEMPLATES_META];
    const rotated = [
      ...list.slice(shuffleOffset % list.length),
      ...list.slice(0, shuffleOffset % list.length),
    ];
    return rotated.slice(0, 4);
  }, [shuffleOffset]);

  const roleMatches = useMemo(() => {
    const q = normalizeSearch(targetRole);
    if (!q) return ROLE_SUGGESTIONS.slice(0, 8);
    return ROLE_SUGGESTIONS.filter((r) => normalizeSearch(r.role).includes(q)).slice(0, 8);
  }, [targetRole]);

  const handleSelectRole = (role: string, recommendedTemplate: TemplateId) => {
    setTargetRole(role);
    setSelectedTemplate(recommendedTemplate);
    setMode('template');
    setShowSuggestions(false);
  };

  const handleContinue = () => {
    const chosenId: TemplateId = mode === 'blank' ? 'trang-trang' : selectedTemplate;
    const chosenMeta = getTemplateMeta(chosenId);
    const created = createCv({
      ownerId: user?.id ?? null,
      templateId: chosenId,
      colorTheme: mode === 'blank' ? 'emerald' : chosenMeta.defaultTheme,
      displayStyle: mode === 'blank' ? 'doanh-nghiep' : 'hanh-trinh',
      language: cvLanguage,
      targetRole: targetRole.trim() || chosenMeta.featuredRole,
      title: targetRole.trim() ? `CV ${targetRole.trim()}` : `CV ${chosenMeta.name}`,
    });
    navigate(`/cv/${created.id}/chinh-sua`);
  };

  return (
    <>
      <PageMeta
        title="Bắt đầu CV của bạn – CareerID"
        description="Chọn mẫu CV, nhập vị trí ứng tuyển và ngôn ngữ CV để bắt đầu tạo hồ sơ chuyên nghiệp."
      />

      <div className="relative min-h-[70vh] pb-14">
        <HeroBand variant="tall" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-[56px] pc:px-[60px]">

          {/* Header & Stepper matching PC/04 */}
          <div className="relative z-10 pt-8 text-center">
            <h1 className="text-[36px] sm:text-[48px] pc:text-[62px] font-extrabold leading-tight tracking-[-1.2px] text-ink-deep">
              {t('wizard.title')}
            </h1>

            {/* 3-Step Indicator */}
            <div className="mt-5 grid grid-cols-3 sm:flex items-start sm:items-center justify-center gap-1 sm:gap-3 text-[13px] sm:text-[17px]">
              <div className="inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 sm:rounded-full sm:border-[1.5px] border-brand-border sm:bg-white sm:px-4 sm:py-1.5 font-bold text-brand-orange sm:shadow-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-orange text-[15px] font-bold text-white">
                  1
                </span>
                <span>{t('wizard.step1')}</span>
              </div>
              <span className="hidden sm:inline-block h-[1.5px] w-12 bg-ink/35" />
              <div className="inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-muted/60 bg-white/80 text-[15px] font-semibold">
                  2
                </span>
                <span>{t('wizard.step2')}</span>
              </div>
              <span className="hidden sm:inline-block h-[1.5px] w-12 bg-ink/35" />
              <div className="inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-muted/60 bg-white/80 text-[15px] font-semibold">
                  3
                </span>
                <span>{t('wizard.step3')}</span>
              </div>
            </div>
          </div>

          {/* 2-Column Main Content */}
          <div className="relative z-10 mt-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-7 items-start">
            {/* Left Setup Card */}
            <div className="relative">
              <div className="career-card relative z-10 p-6 sm:p-9">
                {/* 3-Path Shortcut Bar (Spec PC-04) */}
                <div className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Link
                    to="/theo-vi-tri"
                    className="flex items-center gap-2.5 rounded-[12px] border border-mint-line bg-[#EFFBF6] px-3.5 py-2.5 text-[14px] font-bold text-ink-forest hover:bg-mint-active transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-brand-orange shrink-0" />
                    <span>Tổng hợp từ Hồ sơ số theo JD</span>
                  </Link>
                  <Link
                    to="/nhap-cv"
                    className="flex items-center gap-2.5 rounded-[12px] border border-lilac-divider bg-[#F5EEFD] px-3.5 py-2.5 text-[14px] font-bold text-lilac-deep hover:bg-lilac-pill transition-colors"
                  >
                    <Upload className="h-4 w-4 shrink-0" />
                    <span>Nhập từ CV có sẵn (PDF/DOCX)</span>
                  </Link>
                </div>

                {/* Target Role Autocomplete */}
                <div className="relative">
                  <label
                    htmlFor="target-role-input"
                    className="block text-[22px] sm:text-[26px] font-extrabold text-ink"
                  >
                    {t('wizard.targetRole')}
                  </label>
                  <div className="relative mt-2.5">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-body" />
                    <input
                      id="target-role-input"
                      type="text"
                      value={targetRole}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                      onChange={(e) => {
                        setTargetRole(e.target.value);
                        setShowSuggestions(true);
                      }}
                      placeholder="VD: Nhân viên kinh doanh"
                      className="career-input h-[52px] pl-12 text-[16px]"
                      autoComplete="off"
                    />
                  </div>
                  {showSuggestions && roleMatches.length > 0 && (
                    <ul
                      role="listbox"
                      className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-[14px] border border-paper-border bg-white p-1.5 shadow-card-lg"
                    >
                      {roleMatches.map((item) => {
                        const recMeta = getTemplateMeta(item.recommendedTemplate);
                        return (
                          <li key={item.role}>
                            <button
                              type="button"
                              onMouseDown={() =>
                                handleSelectRole(item.role, item.recommendedTemplate)
                              }
                              className="flex w-full items-center justify-between rounded-[10px] px-3.5 py-2 text-left text-[15px] hover:bg-brand-peachSoft"
                            >
                              <span className="font-medium text-ink">{item.role}</span>
                              <span className="rounded-full bg-mint-active px-2.5 py-0.5 text-[12px] font-semibold text-ink-forest">
                                Gợi ý: {recMeta.name}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* CV Language Select */}
                <div className="mt-6">
                  <label
                    htmlFor="cv-lang-select"
                    className="block text-[22px] sm:text-[26px] font-extrabold text-ink"
                  >
                    {t('wizard.cvLanguage')}
                  </label>
                  <div className="relative mt-2.5">
                    <select
                      id="cv-lang-select"
                      value={cvLanguage}
                      onChange={(e) => setCvLanguage(e.target.value as CvLanguage)}
                      className="career-input h-[52px] appearance-none pr-12 text-[18px] font-medium"
                    >
                      <option value="vi">Tiếng Việt</option>
                      <option value="en">English</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-body" />
                  </div>
                </div>

                {/* Radio Option A: Use Selected Template */}
                <div className="mt-6 space-y-4">
                  <button
                    type="button"
                    onClick={() => setMode('template')}
                    className={`flex w-full items-center gap-4 rounded-[16px] border-2 p-4 text-left transition-all ${
                      mode === 'template'
                        ? 'border-brand-border bg-brand-peachSoft shadow-sm'
                        : 'border-paper-border bg-paper-input hover:border-ink-inputBorder'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        mode === 'template' ? 'border-brand-orange' : 'border-ink-muted'
                      }`}
                    >
                      {mode === 'template' && (
                        <span className="h-3.5 w-3.5 rounded-full bg-brand-orange" />
                      )}
                    </span>

                    <div className="hidden sm:block w-[82px] shrink-0 overflow-hidden rounded-[8px] border border-paper-border bg-white shadow-sm">
                      <ScaledCvFrame
                        templateId={selectedTemplate}
                        colorTheme={selectedMeta.defaultTheme}
                        language={cvLanguage}
                        data={getDefaultDataForTemplate(selectedTemplate)}
                        baseWidth={794}
                        baseHeight={1123}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[18px] sm:text-[21px] font-extrabold text-ink">
                        {t('wizard.useTemplatePrefix')} {selectedMeta.name}
                      </div>
                      <p className="mt-1 text-[15.5px] leading-snug text-ink-body">
                        {selectedMeta.wizardDescription}
                      </p>
                    </div>
                  </button>

                  {/* Radio Option B: Start Blank */}
                  <button
                    type="button"
                    onClick={() => setMode('blank')}
                    className={`flex w-full items-center gap-4 rounded-[16px] border-2 p-4 text-left transition-all ${
                      mode === 'blank'
                        ? 'border-brand-border bg-brand-peachSoft shadow-sm'
                        : 'border-paper-border bg-paper-input hover:border-ink-inputBorder'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        mode === 'blank' ? 'border-brand-orange' : 'border-ink-muted'
                      }`}
                    >
                      {mode === 'blank' && (
                        <span className="h-3.5 w-3.5 rounded-full bg-brand-orange" />
                      )}
                    </span>

                    <div className="hidden sm:flex h-[116px] w-[82px] shrink-0 items-center justify-center rounded-[8px] border border-paper-border bg-white text-ink-inputBorder shadow-sm">
                      <FileText className="h-11 w-11 stroke-[1.4]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[18px] sm:text-[21px] font-extrabold text-ink">
                        {t('wizard.startBlankTitle')}
                      </div>
                      <p className="mt-1 text-[15.5px] leading-snug text-ink-body">
                        {t('wizard.startBlankDesc')}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Continue Primary Button */}
                <button
                  type="button"
                  onClick={handleContinue}
                  className="btn-primary mt-7 h-[58px] w-full rounded-[12px] text-[24px] font-bold"
                >
                  <span>{t('wizard.continue')}</span>
                  <ChevronRight className="h-6 w-6 stroke-[2.6]" />
                </button>
              </div>

              {/* Bottom map + Chợ Lớn postcard decoration matching PC/04 */}
            </div>

            {/* Right 2x2 Template Picker Grid */}
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShuffleOffset((n) => n + 2)}
                  className="inline-flex items-center gap-2 text-[22px] font-extrabold text-ink hover:text-brand-orange transition-colors"
                >
                  <span>{t('wizard.changeTemplate')}</span>
                  <RefreshCw className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {visibleTemplates.map((tpl) => {
                  const isChosen = mode === 'template' && selectedTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(tpl.id);
                        setMode('template');
                      }}
                      className={`group relative overflow-hidden rounded-[14px] bg-white text-left transition-all ${
                        isChosen
                          ? 'ring-[3px] ring-brand-border shadow-card-lg'
                          : 'border border-paper-border shadow-cv hover:-translate-y-1'
                      }`}
                      aria-pressed={isChosen}
                      title={`Chọn mẫu ${tpl.name}`}
                    >
                      <ScaledCvFrame
                        templateId={tpl.id}
                        colorTheme={tpl.defaultTheme}
                        language={cvLanguage}
                        data={getDefaultDataForTemplate(tpl.id)}
                        baseWidth={794}
                        baseHeight={1123}
                      />
                      <span className="block p-3 text-center text-base font-bold text-ink">{tpl.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
