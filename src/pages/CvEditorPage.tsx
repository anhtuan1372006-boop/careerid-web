import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Folder,
  GraduationCap,
  GripVertical,
  PanelLeft,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { CvRenderer } from '@/components/cv/CvRenderer';
import { refImg } from '@/assets/ref';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { CameraProp, LeavesTopLeft, RibbonSlogan } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { AvatarCropModal } from '@/components/ui/AvatarCropModal';
import { BookIcon } from '@/components/ui/BookIcon';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { HOME_CARDS_DATA } from '@/content/sample-cvs';
import { COLOR_THEMES, STUDIO_THEME_IDS, TEMPLATES_META } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import {
  checkCvQuality,
  suggestBulletRewrite,
  suggestSummaryRewrite,
  type AiRewriteSuggestion,
} from '@/services/aiAssistant';
import { storageService } from '@/services/storage';
import { exportVectorCvPdf } from '@/services/vectorPdf';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { CV, CvData, CvLanguage, DisplayStyle, TemplateId } from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';
import { useEntitlements } from '@/hooks/useEntitlements';
import { PlusBadge } from '@/components/billing/UpgradeModal';

type EditorSection = 'personal' | 'experience' | 'education' | 'skills' | 'projects' | 'extras' | 'template';

const YEAR_OPTIONS = [
  '2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015', '2014', '2013', '2012',
];

const QUICK_TEMPLATES: TemplateId[] = ['hanh-trinh', 'toi-gian', 'sang-tao', 'phan-tich'];

interface SortableWrapperProps {
  id: string;
  children: (dragHandleProps: React.HTMLAttributes<HTMLButtonElement>) => React.ReactNode;
}

const SortableItem: React.FC<SortableWrapperProps> = ({ id, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <div ref={setNodeRef} style={style}>
      {children({ ...attributes, ...listeners })}
    </div>
  );
};

export const CvEditorPage: React.FC = () => {
  const ent = useEntitlements();
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const getCv = useCvStore((s) => s.getCv);
  const updateCv = useCvStore((s) => s.updateCv);
  const createCv = useCvStore((s) => s.createCv);

  const initialCv = useMemo(() => {
    if (!id) return null;
    const existing = getCv(id);
    if (existing) return existing;
    if (id === 'demo') {
      return getCv('demo-cv-hanh-trinh') || createCv({ ownerId: user?.id ?? null, templateId: 'hanh-trinh', title: 'CV Hành trình' });
    }
    return null;
  }, [id, getCv, createCv, user?.id]);

  const [cv, setCv] = useState<CV | null>(initialCv);
  const [activeSection, setActiveSection] = useState<EditorSection>('experience');
  const [mobileTab, setMobileTab] = useState<'content' | 'preview'>('content');
  const [mobileOpenAccordion, setMobileOpenAccordion] = useState<EditorSection | null>('experience');
  const [editingTitle, setEditingTitle] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [exporting, setExporting] = useState(false);

  // Undo / Redo history
  const historyRef = useRef<CV[]>(initialCv ? [structuredClone(initialCv)] : []);
  const historyIdxRef = useRef<number>(0);
  const saveTimerRef = useRef<number | null>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);

  // Modals & local UI state
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'experience' | 'education' | 'project';
    itemId: string;
    label: string;
  } | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [newSkill, setNewSkill] = useState('');
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropTarget, setCropTarget] = useState<'avatar' | 'gallery0' | 'gallery1'>('avatar');
  const consents = usePortfolioStore((s) => s.consents);
  const updateConsents = usePortfolioStore((s) => s.updateConsents);
  const [aiSuggestion, setAiSuggestion] = useState<{
    target: 'summary' | { expId: string; bulletIdx: number };
    suggestion: AiRewriteSuggestion;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Sync if URL id changes
  useEffect(() => {
    if (!id) return;
    const found = getCv(id) || (id === 'demo' ? getCv('demo-cv-hanh-trinh') : null);
    if (found) {
      setCv(found);
      historyRef.current = [structuredClone(found)];
      historyIdxRef.current = 0;
    }
  }, [id, getCv]);

  const scheduleSave = useCallback(
    (nextCv: CV, pushHistory = true) => {
      setCv(nextCv);
      setSaveState('saving');

      if (pushHistory) {
        const sliced = historyRef.current.slice(0, historyIdxRef.current + 1);
        sliced.push(structuredClone(nextCv));
        if (sliced.length > 50) sliced.shift();
        historyRef.current = sliced;
        historyIdxRef.current = sliced.length - 1;
      }

      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        updateCv(nextCv.id, {
          title: nextCv.title,
          templateId: nextCv.templateId,
          colorTheme: nextCv.colorTheme,
          displayStyle: nextCv.displayStyle,
          fontPairing: nextCv.fontPairing,
          density: nextCv.density,
          showMonogram: nextCv.showMonogram,
          language: nextCv.language,
          targetRole: nextCv.data.personal.jobTitle,
          data: nextCv.data,
        });
        setSaveState('saved');
      }, 800);
    },
    [updateCv],
  );

  // Flush pending save on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Keyboard Ctrl+Z / Ctrl+Y undo & redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        if (historyIdxRef.current > 0) {
          e.preventDefault();
          historyIdxRef.current -= 1;
          const prev = structuredClone(historyRef.current[historyIdxRef.current]);
          scheduleSave(prev, false);
          toast.info('Đã hoàn tác thay đổi');
        }
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        if (historyIdxRef.current < historyRef.current.length - 1) {
          e.preventDefault();
          historyIdxRef.current += 1;
          const next = structuredClone(historyRef.current[historyIdxRef.current]);
          scheduleSave(next, false);
          toast.info('Đã khôi phục thay đổi');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scheduleSave]);

  if (!cv) {
    return <NotFoundPage />;
  }

  const updateData = (updater: (prev: CvData) => CvData) => {
    scheduleSave({ ...cv, data: updater(cv.data) });
  };

  const handleImagePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'gallery0' | 'gallery1',
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ảnh vượt quá giới hạn 5MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const result = String(reader.result || '');
      if (target === 'avatar') {
        setCropTarget('avatar');
        setCropSrc(result);
      } else {
        await storageService.saveImage(`${cv.id}_${target}`, result);
        updateData((d) => {
          const nextGallery: [string?, string?] = [d.gallery[0], d.gallery[1]];
          nextGallery[target === 'gallery0' ? 0 : 1] = result;
          return { ...d, gallery: nextGallery };
        });
        toast.success('Đã cập nhật ảnh hành trình');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCroppedAvatar = async (dataUrl: string) => {
    await storageService.saveImage(`${cv.id}_avatar`, dataUrl);
    if (cropTarget === 'avatar') {
      updateData((d) => ({ ...d, personal: { ...d.personal, avatar: dataUrl } }));
      toast.success('Đã cập nhật ảnh đại diện');
    }
  };

  const handleQuickDownload = async () => {
    setExporting(true);
    try {
      const file = await exportVectorCvPdf({
        title: cv.title,
        templateId: cv.templateId,
        colorTheme: cv.colorTheme,
        displayStyle: cv.displayStyle,
        language: cv.language,
        fontPairing: cv.fontPairing,
        density: cv.density,
        showMonogram: cv.showMonogram,
        paperSize: 'a4',
        qrUrl: cv.showQr ? cv.qrUrl || buildPublicRouteUrl('/ho-so-mau') : undefined,
        qrLabel: cv.qrLabel,
        showTrustBadges: Boolean(cv.showTrustBadges),
        data: cv.data,
      });
      toast.success(`Đã xuất PDF Vector sắc nét (${file}) — bôi đen chữ & bấm link được!`);
    } catch {
      toast.error('Không thể tạo tệp PDF. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  // Experience helpers
  const addExperience = () => {
    updateData((d) => ({
      ...d,
      experiences: [
        ...d.experiences,
        {
          id: generateId('exp'),
          position: '',
          company: '',
          startYear: '2024',
          endYear: '2025',
          current: false,
          bullets: [''],
        },
      ],
    }));
  };

  const moveExperience = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= cv.data.experiences.length) return;
    updateData((d) => ({
      ...d,
      experiences: arrayMove(d.experiences, index, target),
    }));
  };

  const onExperienceDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = cv.data.experiences.findIndex((x) => x.id === active.id);
    const newIndex = cv.data.experiences.findIndex((x) => x.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      updateData((d) => ({ ...d, experiences: arrayMove(d.experiences, oldIndex, newIndex) }));
    }
  };

  const onSkillsDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = cv.data.skills.findIndex((x) => x.id === active.id);
    const newIndex = cv.data.skills.findIndex((x) => x.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      updateData((d) => ({ ...d, skills: arrayMove(d.skills, oldIndex, newIndex) }));
    }
  };

  const confirmDeleteItem = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'experience') {
      updateData((d) => ({
        ...d,
        experiences: d.experiences.filter((x) => x.id !== deleteConfirm.itemId),
      }));
    } else if (deleteConfirm.type === 'education') {
      updateData((d) => ({
        ...d,
        education: d.education.filter((x) => x.id !== deleteConfirm.itemId),
      }));
    } else if (deleteConfirm.type === 'project') {
      updateData((d) => ({
        ...d,
        projects: d.projects.filter((x) => x.id !== deleteConfirm.itemId),
      }));
    }
    toast.success('Đã xóa mục khỏi CV');
    setDeleteConfirm(null);
  };

  const navItems: Array<{ key: EditorSection; label: string; icon: React.ReactNode }> = [
    { key: 'personal', label: t('editor.sections.personal'), icon: <User className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'experience', label: t('editor.sections.experience'), icon: <Briefcase className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'education', label: t('editor.sections.education'), icon: <GraduationCap className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'skills', label: t('editor.sections.skills'), icon: <Layers className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'projects', label: t('editor.sections.projects'), icon: <Folder className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'extras', label: 'Hoạt động & Khác', icon: <Award className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
    { key: 'template', label: t('editor.sections.template'), icon: <PanelLeft className="h-5 w-5 pc:h-[25px] pc:w-[25px]" strokeWidth={1.7} /> },
  ];

  const qualityWarnings = checkCvQuality({
    fullName: cv.data.personal.fullName,
    email: cv.data.personal.email,
    phone: cv.data.personal.phone,
    jobTitle: cv.data.personal.jobTitle,
    summary: cv.data.personal.summary,
    experienceCount: cv.data.experiences.length,
    bullets: cv.data.experiences.flatMap((e) => e.bullets),
    skillCount: cv.data.skills.length,
  });

  const handleRequestAiBullet = (expId: string, bulletIdx: number, raw: string, role: string) => {
    if (!consents.aiAssist && user) {
      toast.info('Đang bật tính năng AI gợi ý (theo Luật AI 134/2025 — bạn có thể tắt bất cứ lúc nào trong Tài khoản).');
      void updateConsents({ aiAssist: true });
    }
    setAiSuggestion({
      target: { expId, bulletIdx },
      suggestion: suggestBulletRewrite(raw, role),
    });
  };

  const handleRequestAiSummary = () => {
    if (!consents.aiAssist && user) {
      void updateConsents({ aiAssist: true });
    }
    setAiSuggestion({
      target: 'summary',
      suggestion: suggestSummaryRewrite(
        cv.data.personal.summary,
        cv.data.personal.jobTitle,
        cv.data.skills.map((s) => s.name),
      ),
    });
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;
    if (aiSuggestion.target === 'summary') {
      updateData((d) => ({
        ...d,
        personal: { ...d.personal, summary: aiSuggestion.suggestion.suggested },
      }));
    } else {
      const { expId, bulletIdx } = aiSuggestion.target;
      updateData((d) => ({
        ...d,
        experiences: d.experiences.map((x) =>
          x.id === expId
            ? {
                ...x,
                bullets: x.bullets.map((line, idx) =>
                  idx === bulletIdx ? aiSuggestion.suggestion.suggested : line,
                ),
              }
            : x,
        ),
      }));
    }
    setAiSuggestion(null);
    toast.success('Đã áp dụng câu diễn đạt bạn duyệt!');
  };

  // Shared section form body renderer (used on Desktop center card AND Mobile accordions)
  const renderSectionFields = (section: EditorSection, isMobile = false) => {
    const bulletDotClass = isMobile ? 'bg-leaf-mobile' : 'bg-brand-orange';

    if (section === 'experience') {
      return (
        <div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onExperienceDragEnd}
          >
            <SortableContext
              items={cv.data.experiences.map((x) => x.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {cv.data.experiences.map((exp, idx) => {
                  const collapsed = Boolean(collapsedIds[exp.id]) && cv.data.experiences.length > 1;
                  const missingPos = !exp.position.trim();
                  const missingComp = !exp.company.trim();
                  return (
                    <SortableItem key={exp.id} id={exp.id}>
                      {(dragProps) => (
                        <div
                          className={
                            cv.data.experiences.length > 1
                              ? 'rounded-[16px] border border-paper-border bg-paper-input/60 p-4'
                              : ''
                          }
                        >
                          {cv.data.experiences.length > 1 && (
                            <div className="mb-3 flex items-center justify-between border-b border-paper-border/70 pb-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  {...dragProps}
                                  className="cursor-grab text-ink-muted hover:text-ink"
                                  aria-label="Kéo thả sắp xếp"
                                >
                                  <GripVertical className="h-4 w-4" />
                                </button>
                                <span className="text-[15px] font-bold text-ink">
                                  {exp.position || `Kinh nghiệm #${idx + 1}`}{' '}
                                  {exp.company ? `· ${exp.company}` : ''}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setCollapsedIds((prev) => ({ ...prev, [exp.id]: !collapsed }))
                                }
                                className="rounded-lg p-1 text-ink-muted hover:bg-paper-deep"
                                aria-label={collapsed ? 'Mở rộng' : 'Thu gọn'}
                              >
                                {collapsed ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronUp className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          )}

                          {!collapsed && (
                            <div className="space-y-3.5">
                              {/* Vị trí * */}
                              <div>
                                <label className="mb-1.5 block text-[15px] font-semibold text-ink">
                                  Vị trí <span className="text-brand-orange">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={exp.position}
                                  onChange={(e) =>
                                    updateData((d) => ({
                                      ...d,
                                      experiences: d.experiences.map((x) =>
                                        x.id === exp.id ? { ...x, position: e.target.value } : x,
                                      ),
                                    }))
                                  }
                                  placeholder="Ví dụ: Travel Experience Designer"
                                  className={`career-input h-[44px] ${missingPos ? 'border-feedback-badText' : ''}`}
                                />
                                {missingPos && (
                                  <p className="mt-1 text-[12.5px] text-feedback-badText">
                                    Vui lòng nhập vị trí công việc.
                                  </p>
                                )}
                              </div>

                              {/* Nơi làm việc * (+ Thời gian side-by-side on mobile matching Dien-thoai/02!) */}
                              <div className={isMobile ? 'grid grid-cols-[1.25fr_0.9fr] gap-2.5' : 'space-y-3.5'}>
                                <div>
                                  <label className="mb-1.5 block text-[15px] font-semibold text-ink">
                                    Nơi làm việc <span className="text-brand-orange">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={exp.company}
                                    onChange={(e) =>
                                      updateData((d) => ({
                                        ...d,
                                        experiences: d.experiences.map((x) =>
                                          x.id === exp.id ? { ...x, company: e.target.value } : x,
                                        ),
                                      }))
                                    }
                                    placeholder="Ví dụ: Harbor Atlas"
                                    className={`career-input h-[44px] ${missingComp ? 'border-feedback-badText' : ''}`}
                                  />
                                  {missingComp && (
                                    <p className="mt-1 text-[12.5px] text-feedback-badText">
                                      Vui lòng nhập nơi làm việc.
                                    </p>
                                  )}
                                </div>

                                {/* Thời gian * */}
                                <div>
                                  <label className="mb-1.5 block text-[15px] font-semibold text-ink">
                                    Thời gian <span className="text-brand-orange">*</span>
                                  </label>
                                  {isMobile ? (
                                    <input
                                      type="text"
                                      value={`${exp.startYear} – ${exp.current ? (cv.language === 'en' ? 'Present' : 'Hiện tại') : exp.endYear || ''}`}
                                      onChange={(e) => {
                                        const parts = e.target.value.split(/[–-]/).map((s) => s.trim());
                                        updateData((d) => ({
                                          ...d,
                                          experiences: d.experiences.map((x) =>
                                            x.id === exp.id
                                              ? {
                                                  ...x,
                                                  startYear: parts[0] || x.startYear,
                                                  endYear: parts[1] || x.endYear,
                                                  current:
                                                    parts[1]?.toLowerCase() === 'hiện tại' ||
                                                    parts[1]?.toLowerCase() === 'present',
                                                }
                                              : x,
                                          ),
                                        }));
                                      }}
                                      className="career-input h-[44px] text-[14.5px]"
                                    />
                                  ) : (
                                    <div className="flex flex-wrap items-center gap-2.5">
                                      <select
                                        aria-label="Năm bắt đầu"
                                        value={exp.startYear}
                                        onChange={(e) =>
                                          updateData((d) => ({
                                            ...d,
                                            experiences: d.experiences.map((x) =>
                                              x.id === exp.id ? { ...x, startYear: e.target.value } : x,
                                            ),
                                          }))
                                        }
                                        className="career-input h-[44px] w-[124px]"
                                      >
                                        {YEAR_OPTIONS.map((y) => (
                                          <option key={y} value={y}>
                                            {y}
                                          </option>
                                        ))}
                                      </select>
                                      <span className="text-ink-muted">–</span>
                                      <select
                                        aria-label="Năm kết thúc"
                                        disabled={exp.current}
                                        value={exp.current ? 'current' : exp.endYear || '2025'}
                                        onChange={(e) =>
                                          updateData((d) => ({
                                            ...d,
                                            experiences: d.experiences.map((x) =>
                                              x.id === exp.id ? { ...x, endYear: e.target.value } : x,
                                            ),
                                          }))
                                        }
                                        className="career-input h-[44px] w-[128px] disabled:opacity-60"
                                      >
                                        {exp.current ? (
                                          <option value="current">
                                            {cv.language === 'en' ? 'Present' : 'Hiện tại'}
                                          </option>
                                        ) : (
                                          YEAR_OPTIONS.map((y) => (
                                            <option key={y} value={y}>
                                              {y}
                                            </option>
                                          ))
                                        )}
                                      </select>

                                      <label className="ml-1 inline-flex cursor-pointer items-center gap-2 text-[15px] font-medium text-ink">
                                        <input
                                          type="checkbox"
                                          checked={exp.current}
                                          onChange={(e) =>
                                            updateData((d) => ({
                                              ...d,
                                              experiences: d.experiences.map((x) =>
                                                x.id === exp.id
                                                  ? {
                                                      ...x,
                                                      current: e.target.checked,
                                                      endYear: e.target.checked ? null : x.endYear || '2025',
                                                    }
                                                  : x,
                                              ),
                                            }))
                                          }
                                          className="h-4 w-4 rounded accent-brand-orange"
                                        />
                                        <span>Đang làm việc</span>
                                      </label>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Mô tả công việc * (interactive bullet list!) */}
                              <div>
                                <label className="mb-1.5 block text-[15px] font-semibold text-ink">
                                  Mô tả công việc {!isMobile && <span className="text-brand-orange">*</span>}
                                </label>
                                <div className={`rounded-[12px] border-[1.5px] border-ink-inputBorder bg-paper-input ${isMobile ? 'p-2.5 space-y-1' : 'p-3 space-y-2 pc:space-y-[1px] pc:px-[14px] pc:py-[10px]'}`}>
                                  {exp.bullets.map((b, bIdx) => (
                                    <div key={bIdx} className="group/bul relative flex items-start gap-2">
                                      <span
                                        className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${bulletDotClass}`}
                                      />
                                      <textarea
                                        rows={Math.max(1, Math.ceil(b.length / (isMobile ? 58 : 60)))}
                                        value={b}
                                        aria-label={`Mô tả dòng ${bIdx + 1}`}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          updateData((d) => ({
                                            ...d,
                                            experiences: d.experiences.map((x) =>
                                              x.id === exp.id
                                                ? {
                                                    ...x,
                                                    bullets: x.bullets.map((line, li) =>
                                                      li === bIdx ? val : line,
                                                    ),
                                                  }
                                                : x,
                                            ),
                                          }));
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            updateData((d) => ({
                                              ...d,
                                              experiences: d.experiences.map((x) => {
                                                if (x.id !== exp.id) return x;
                                                const copy = [...x.bullets];
                                                copy.splice(bIdx + 1, 0, '');
                                                return { ...x, bullets: copy };
                                              }),
                                            }));
                                          } else if (
                                            e.key === 'Backspace' &&
                                            b === '' &&
                                            exp.bullets.length > 1
                                          ) {
                                            e.preventDefault();
                                            updateData((d) => ({
                                              ...d,
                                              experiences: d.experiences.map((x) =>
                                                x.id === exp.id
                                                  ? {
                                                      ...x,
                                                      bullets: x.bullets.filter(
                                                        (_, li) => li !== bIdx,
                                                      ),
                                                    }
                                                  : x,
                                              ),
                                            }));
                                          }
                                        }}
                                        placeholder="Nhập kết quả hoặc thành tựu (Enter để thêm dòng)..."
                                        className={`w-full resize-none bg-transparent leading-[1.38] text-ink outline-none placeholder:text-ink-placeholder ${isMobile ? 'text-[13px]' : 'text-[15px] pc:text-[14.3px] pc:leading-[1.27]'}`}
                                      />
                                      <button
                                        type="button"
                                        title="AI gợi ý viết lại câu theo cấu trúc Hành động + Kết quả"
                                        onClick={() =>
                                          handleRequestAiBullet(exp.id, bIdx, b, exp.position)
                                        }
                                        className="mt-0.5 shrink-0 rounded-lg border border-lilac-divider bg-[#F5EEFD] px-2 py-1 text-[11px] font-bold text-lilac-deep hover:bg-lilac-pill transition-all inline-flex items-center gap-1 absolute right-0 top-0 z-10 shadow-sm opacity-0 group-hover/bul:opacity-100 group-focus-within/bul:opacity-100 focus:opacity-100"
                                      >
                                        <Sparkles className="h-3 w-3" />
                                        <span className="hidden sm:inline">AI gợi ý</span>
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Bottom controls row matching PC/05 (+ Thêm kinh nghiệm | ↑ ↓ | 🗑) */}
                              {!isMobile && (
                                <div className="flex items-center justify-between pt-2">
                                  {idx === cv.data.experiences.length - 1 ? (
                                    <button
                                      type="button"
                                      onClick={addExperience}
                                      className="btn-outline-orange h-[44px] rounded-[11px] px-5 text-[16px] font-bold"
                                    >
                                      <Plus className="h-4 w-4 stroke-[2.6]" />
                                      <span>{t('editor.addExperience')}</span>
                                    </button>
                                  ) : (
                                    <span />
                                  )}

                                  <div className="flex items-center gap-2">
                                    <div className="inline-flex overflow-hidden rounded-[10px] border border-ink-inputBorder bg-white">
                                      <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => moveExperience(idx, -1)}
                                        aria-label="Di chuyển lên"
                                        className="p-2 text-ink hover:bg-paper-deep disabled:opacity-35"
                                      >
                                        <ArrowUp className="h-4 w-4" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === cv.data.experiences.length - 1}
                                        onClick={() => moveExperience(idx, 1)}
                                        aria-label="Di chuyển xuống"
                                        className="border-l border-ink-inputBorder p-2 text-ink hover:bg-paper-deep disabled:opacity-35"
                                      >
                                        <ArrowDown className="h-4 w-4" />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteConfirm({
                                          type: 'experience',
                                          itemId: exp.id,
                                          label: exp.company || exp.position || 'kinh nghiệm này',
                                        })
                                      }
                                      aria-label="Xóa kinh nghiệm"
                                      className="rounded-[10px] border border-ink-inputBorder bg-white p-2 text-ink hover:border-feedback-badText hover:text-feedback-badText"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </SortableItem>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

          {cv.data.experiences.length === 0 && (
            <button
              type="button"
              onClick={addExperience}
              className="btn-outline-orange mt-2 h-[46px] w-full rounded-[12px] text-[16px] font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>{t('editor.addExperience')}</span>
            </button>
          )}
        </div>
      );
    }

    if (section === 'personal') {
      const p = cv.data.personal;
      return (
        <div className="space-y-4">
          {/* Avatar upload + crop */}
          <div className="flex flex-wrap items-center gap-4 rounded-[14px] border border-paper-border bg-paper-input p-3.5">
            {p.avatar ? (
              <img
                src={p.avatar}
                alt={p.fullName}
                className="h-16 w-16 rounded-[12px] object-cover ring-2 ring-mint-line"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-[12px] bg-mint-active text-ink-forest">
                <User className="h-7 w-7" />
              </div>
            )}
            <div className="flex-1">
              <div className="text-[14.5px] font-bold text-ink">Ảnh đại diện</div>
              <p className="text-[12.5px] text-ink-muted">JPG/PNG/WebP tối đa 5MB, tự cắt vuông.</p>
            </div>
            <label className="btn-outline-orange cursor-pointer px-3.5 py-2 text-[14px]">
              <Upload className="h-4 w-4" />
              <span>Tải ảnh lên</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImagePick(e, 'avatar')}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">
                Họ và tên <span className="text-brand-orange">*</span>
              </label>
              <input
                type="text"
                value={p.fullName}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, fullName: e.target.value } }))
                }
                className={`career-input h-[42px] ${!p.fullName.trim() ? 'border-feedback-badText' : ''}`}
              />
            </div>
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">
                Chức danh <span className="text-brand-orange">*</span>
              </label>
              <input
                type="text"
                value={p.jobTitle}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, jobTitle: e.target.value } }))
                }
                className={`career-input h-[42px] ${!p.jobTitle.trim() ? 'border-feedback-badText' : ''}`}
              />
            </div>
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">Email</label>
              <input
                type="email"
                value={p.email}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, email: e.target.value } }))
                }
                className="career-input h-[42px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">Số điện thoại</label>
              <input
                type="text"
                value={p.phone || ''}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, phone: e.target.value } }))
                }
                placeholder="0908 123 456"
                className="career-input h-[42px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">Website / Portfolio</label>
              <input
                type="text"
                value={p.website}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, website: e.target.value } }))
                }
                className="career-input h-[42px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[14.5px] font-semibold text-ink">Địa chỉ</label>
              <input
                type="text"
                value={p.location}
                onChange={(e) =>
                  updateData((d) => ({ ...d, personal: { ...d.personal, location: e.target.value } }))
                }
                className="career-input h-[42px]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[14.5px] font-semibold text-ink">Giới thiệu ngắn</label>
            <textarea
              rows={3}
              value={p.summary}
              onChange={(e) =>
                updateData((d) => ({ ...d, personal: { ...d.personal, summary: e.target.value } }))
              }
              className="career-input"
            />
          </div>

          {/* 2 Gallery Photos */}
          <div>
            <div className="mb-1.5 text-[14.5px] font-semibold text-ink">Ảnh hành trình / Minh họa (2 ảnh)</div>
            <div className="grid grid-cols-2 gap-3">
              {([0, 1] as const).map((idx) => (
                <label
                  key={idx}
                  className="group relative flex h-[86px] cursor-pointer items-center justify-center overflow-hidden rounded-[12px] border border-dashed border-ink-inputBorder bg-paper-input hover:border-brand-orange"
                >
                  {cv.data.gallery[idx] ? (
                    <img
                      src={cv.data.gallery[idx]}
                      alt={`Ảnh hành trình ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[13px] text-ink-muted">+ Chọn ảnh {idx + 1}</span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImagePick(e, idx === 0 ? 'gallery0' : 'gallery1')}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (section === 'education') {
      return (
        <div className="space-y-4">
          {cv.data.education.map((ed) => (
            <div key={ed.id} className="rounded-[14px] border border-paper-border bg-paper-input p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-3">
                  <div>
                    <label className="mb-1 block text-[14.5px] font-semibold text-ink">
                      Bằng cấp / Chuyên ngành <span className="text-brand-orange">*</span>
                    </label>
                    <input
                      type="text"
                      value={ed.degree}
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          education: d.education.map((x) =>
                            x.id === ed.id ? { ...x, degree: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input h-[42px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[14.5px] font-semibold text-ink">
                      Trường <span className="text-brand-orange">*</span>
                    </label>
                    <input
                      type="text"
                      value={ed.school}
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          education: d.education.map((x) =>
                            x.id === ed.id ? { ...x, school: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input h-[42px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[14px] font-semibold text-ink">Năm bắt đầu</label>
                      <input
                        type="text"
                        value={ed.startYear}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.map((x) =>
                              x.id === ed.id ? { ...x, startYear: e.target.value } : x,
                            ),
                          }))
                        }
                        className="career-input h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[14px] font-semibold text-ink">Năm tốt nghiệp</label>
                      <input
                        type="text"
                        value={ed.endYear}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.map((x) =>
                              x.id === ed.id ? { ...x, endYear: e.target.value } : x,
                            ),
                          }))
                        }
                        className="career-input h-[40px]"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      type: 'education',
                      itemId: ed.id,
                      label: ed.degree || 'học vấn này',
                    })
                  }
                  aria-label="Xóa học vấn"
                  className="rounded-lg p-2 text-ink-muted hover:bg-feedback-badBg hover:text-feedback-badText"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateData((d) => ({
                ...d,
                education: [
                  ...d.education,
                  { id: generateId('edu'), degree: '', school: '', startYear: '2020', endYear: '2024', bullets: [] },
                ],
              }))
            }
            className="btn-outline-orange h-[44px] px-5 text-[15.5px]"
          >
            <Plus className="h-4 w-4" />
            <span>{t('editor.addEducation')}</span>
          </button>
        </div>
      );
    }

    if (section === 'skills') {
      const addSkillChip = () => {
        const trimmed = newSkill.trim();
        if (!trimmed) return;
        updateData((d) => ({
          ...d,
          skills: [...d.skills, { id: generateId('sk'), name: trimmed }],
        }));
        setNewSkill('');
      };

      return (
        <div className="space-y-5">
          {/* Skills chips with drag-sort */}
          <div>
            <label className="mb-1.5 block text-[15px] font-semibold text-ink">
              Thêm kỹ năng (nhấn Enter để thêm)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkillChip();
                  }
                }}
                placeholder="Ví dụ: Thiết kế hành trình, Figma, SQL..."
                className="career-input h-[42px] flex-1"
              />
              <button
                type="button"
                onClick={addSkillChip}
                className="btn-primary h-[42px] px-4 text-[15px]"
              >
                Thêm
              </button>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onSkillsDragEnd}>
              <SortableContext items={cv.data.skills.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cv.data.skills.map((sk) => (
                    <SortableItem key={sk.id} id={sk.id}>
                      {(dragProps) => (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-line bg-mint-active/70 px-3 py-1.5 text-[14px] font-medium text-ink">
                          <button type="button" {...dragProps} className="cursor-grab text-ink-muted" aria-label="Kéo sắp xếp">
                            <GripVertical className="h-3.5 w-3.5" />
                          </button>
                          <span>{sk.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateData((d) => ({
                                ...d,
                                skills: d.skills.filter((x) => x.id !== sk.id),
                              }))
                            }
                            aria-label={`Xóa ${sk.name}`}
                            className="rounded-full p-0.5 hover:bg-white/70"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      )}
                    </SortableItem>
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>

          {/* Certificates */}
          <div className="border-t border-paper-border pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-ink">Chứng chỉ</h3>
              <button
                type="button"
                onClick={() =>
                  updateData((d) => ({
                    ...d,
                    certificates: [
                      ...d.certificates,
                      { id: generateId('cert'), name: '', issuer: '', year: '2025' },
                    ],
                  }))
                }
                className="text-[14px] font-semibold text-brand-orange hover:underline"
              >
                + {t('editor.addCertificate')}
              </button>
            </div>
            <div className="space-y-2.5">
              {cv.data.certificates.map((c) => (
                <div key={c.id} className="grid grid-cols-[1.2fr_1fr_78px_34px] gap-2 items-center">
                  <input
                    type="text"
                    value={c.name}
                    placeholder="Tên chứng chỉ"
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        certificates: d.certificates.map((x) =>
                          x.id === c.id ? { ...x, name: e.target.value } : x,
                        ),
                      }))
                    }
                    className="career-input h-[38px] px-3 text-[14px]"
                  />
                  <input
                    type="text"
                    value={c.issuer}
                    placeholder="Đơn vị cấp"
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        certificates: d.certificates.map((x) =>
                          x.id === c.id ? { ...x, issuer: e.target.value } : x,
                        ),
                      }))
                    }
                    className="career-input h-[38px] px-3 text-[14px]"
                  />
                  <input
                    type="text"
                    value={c.year}
                    placeholder="Năm"
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        certificates: d.certificates.map((x) =>
                          x.id === c.id ? { ...x, year: e.target.value } : x,
                        ),
                      }))
                    }
                    className="career-input h-[38px] px-2.5 text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        certificates: d.certificates.filter((x) => x.id !== c.id),
                      }))
                    }
                    className="rounded-lg p-1.5 text-ink-muted hover:text-feedback-badText"
                    aria-label="Xóa chứng chỉ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Hobbies */}
          <div className="border-t border-paper-border pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-ink">Sở thích</h3>
              <button
                type="button"
                onClick={() =>
                  updateData((d) => ({
                    ...d,
                    hobbies: [...d.hobbies, { id: generateId('hob'), name: '', icon: 'sprout' }],
                  }))
                }
                className="text-[14px] font-semibold text-brand-orange hover:underline"
              >
                + {t('editor.addHobby')}
              </button>
            </div>
            <div className="space-y-2.5">
              {cv.data.hobbies.map((h) => (
                <div key={h.id} className="grid grid-cols-[1fr_130px_34px] gap-2 items-center">
                  <input
                    type="text"
                    value={h.name}
                    placeholder="Tên sở thích"
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        hobbies: d.hobbies.map((x) =>
                          x.id === h.id ? { ...x, name: e.target.value } : x,
                        ),
                      }))
                    }
                    className="career-input h-[38px] px-3 text-[14px]"
                  />
                  <select
                    value={h.icon}
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        hobbies: d.hobbies.map((x) =>
                          x.id === h.id ? { ...x, icon: e.target.value } : x,
                        ),
                      }))
                    }
                    className="career-input h-[38px] px-2.5 text-[14px]"
                  >
                    <option value="camera">Nhiếp ảnh</option>
                    <option value="map">Bản đồ / Du lịch</option>
                    <option value="sprout">Thiên nhiên</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        hobbies: d.hobbies.filter((x) => x.id !== h.id),
                      }))
                    }
                    className="rounded-lg p-1.5 text-ink-muted hover:text-feedback-badText"
                    aria-label="Xóa sở thích"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (section === 'projects') {
      return (
        <div className="space-y-4">
          {cv.data.projects.map((p) => (
            <div key={p.id} className="rounded-[14px] border border-paper-border bg-paper-input p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[14px] font-semibold text-ink">
                      Tên dự án <span className="text-brand-orange">*</span>
                    </label>
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          projects: d.projects.map((x) =>
                            x.id === p.id ? { ...x, name: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input h-[40px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[14px] font-semibold text-ink">Mô tả</label>
                    <textarea
                      rows={2}
                      value={p.description}
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          projects: d.projects.map((x) =>
                            x.id === p.id ? { ...x, description: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={p.role || ''}
                      placeholder="Vai trò của bạn"
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          projects: d.projects.map((x) =>
                            x.id === p.id ? { ...x, role: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input h-[38px] text-[14px]"
                    />
                    <input
                      type="text"
                      value={p.result || ''}
                      placeholder="Kết quả đạt được"
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          projects: d.projects.map((x) =>
                            x.id === p.id ? { ...x, result: e.target.value } : x,
                          ),
                        }))
                      }
                      className="career-input h-[38px] text-[14px]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({ type: 'project', itemId: p.id, label: p.name || 'dự án này' })
                  }
                  className="rounded-lg p-2 text-ink-muted hover:text-feedback-badText"
                  aria-label="Xóa dự án"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateData((d) => ({
                ...d,
                projects: [
                  ...d.projects,
                  { id: generateId('prj'), name: '', description: '', role: '', result: '' },
                ],
              }))
            }
            className="btn-outline-orange h-[44px] px-5 text-[15.5px]"
          >
            <Plus className="h-4 w-4" />
            <span>{t('editor.addProject')}</span>
          </button>
        </div>
      );
    }

    if (section === 'extras') {
      const activities = cv.data.activities || [];
      const awards = cv.data.awards || [];
      return (
        <div className="space-y-6">
          {/* Hoạt động & CLB */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[16.5px] font-extrabold text-ink">Hoạt động & CLB</h3>
              <button
                type="button"
                onClick={() =>
                  updateData((d) => ({
                    ...d,
                    activities: [
                      ...(d.activities || []),
                      { id: generateId('act'), title: '', organization: '', period: '', description: '' },
                    ],
                  }))
                }
                className="btn-outline-orange h-[36px] px-3 text-[13.5px]"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm hoạt động
              </button>
            </div>
            {activities.length === 0 && (
              <p className="text-[13.5px] text-ink-muted">
                Chưa có hoạt động ngoại khóa, công tác Đoàn – Hội hoặc tình nguyện.
              </p>
            )}
            {activities.map((act) => (
              <div key={act.id} className="rounded-[14px] border border-paper-border bg-paper-input p-3.5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={act.title}
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        activities: (d.activities || []).map((x) =>
                          x.id === act.id ? { ...x, title: e.target.value } : x,
                        ),
                      }))
                    }
                    placeholder="Tên hoạt động / Vai trò (VD: Bí thư Liên chi đoàn)"
                    className="career-input h-[40px] text-[14.5px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        activities: (d.activities || []).filter((x) => x.id !== act.id),
                      }))
                    }
                    className="rounded-lg p-2 text-ink-muted hover:text-feedback-badText"
                    aria-label="Xóa hoạt động"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={act.organization || ''}
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        activities: (d.activities || []).map((x) =>
                          x.id === act.id ? { ...x, organization: e.target.value } : x,
                        ),
                      }))
                    }
                    placeholder="Đơn vị / CLB"
                    className="career-input h-[38px] text-[13.5px]"
                  />
                  <input
                    type="text"
                    value={act.period || ''}
                    onChange={(e) =>
                      updateData((d) => ({
                        ...d,
                        activities: (d.activities || []).map((x) =>
                          x.id === act.id ? { ...x, period: e.target.value } : x,
                        ),
                      }))
                    }
                    placeholder="Thời gian (VD: 2023–2025)"
                    className="career-input h-[38px] text-[13.5px]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={act.description || ''}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      activities: (d.activities || []).map((x) =>
                        x.id === act.id ? { ...x, description: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Mô tả công việc và kết quả đạt được..."
                  className="career-input text-[13.5px]"
                />
              </div>
            ))}
          </div>

          {/* Chứng chỉ */}
          <div className="space-y-3 border-t border-paper-border pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16.5px] font-extrabold text-ink">Chứng chỉ & Giấy khen</h3>
              <button
                type="button"
                onClick={() =>
                  updateData((d) => ({
                    ...d,
                    certificates: [
                      ...d.certificates,
                      { id: generateId('cert'), name: '', issuer: '', year: '2026' },
                    ],
                  }))
                }
                className="btn-outline-orange h-[36px] px-3 text-[13.5px]"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm chứng chỉ
              </button>
            </div>
            {cv.data.certificates.map((cert) => (
              <div key={cert.id} className="grid grid-cols-[1fr_1fr_76px_auto] gap-2 items-center">
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      certificates: d.certificates.map((x) =>
                        x.id === cert.id ? { ...x, name: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Tên chứng chỉ / Giấy khen"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      certificates: d.certificates.map((x) =>
                        x.id === cert.id ? { ...x, issuer: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Đơn vị cấp"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <input
                  type="text"
                  value={cert.year}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      certificates: d.certificates.map((x) =>
                        x.id === cert.id ? { ...x, year: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Năm"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateData((d) => ({
                      ...d,
                      certificates: d.certificates.filter((x) => x.id !== cert.id),
                    }))
                  }
                  className="rounded-lg p-2 text-ink-muted hover:text-feedback-badText"
                  aria-label="Xóa chứng chỉ"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Giải thưởng */}
          <div className="space-y-3 border-t border-paper-border pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16.5px] font-extrabold text-ink">Giải thưởng & Thành tích</h3>
              <button
                type="button"
                onClick={() =>
                  updateData((d) => ({
                    ...d,
                    awards: [
                      ...(d.awards || []),
                      { id: generateId('aw'), title: '', issuer: '', year: '2026', description: '' },
                    ],
                  }))
                }
                className="btn-outline-orange h-[36px] px-3 text-[13.5px]"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm giải thưởng
              </button>
            </div>
            {awards.map((aw) => (
              <div key={aw.id} className="grid grid-cols-[1fr_1fr_76px_auto] gap-2 items-center">
                <input
                  type="text"
                  value={aw.title}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      awards: (d.awards || []).map((x) =>
                        x.id === aw.id ? { ...x, title: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Tên giải thưởng"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <input
                  type="text"
                  value={aw.issuer || ''}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      awards: (d.awards || []).map((x) =>
                        x.id === aw.id ? { ...x, issuer: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Đơn vị trao"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <input
                  type="text"
                  value={aw.year || ''}
                  onChange={(e) =>
                    updateData((d) => ({
                      ...d,
                      awards: (d.awards || []).map((x) =>
                        x.id === aw.id ? { ...x, year: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Năm"
                  className="career-input h-[40px] text-[13.5px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateData((d) => ({
                      ...d,
                      awards: (d.awards || []).filter((x) => x.id !== aw.id),
                    }))
                  }
                  className="rounded-lg p-2 text-ink-muted hover:text-feedback-badText"
                  aria-label="Xóa giải thưởng"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // section === 'template'
    return (
      <div className="space-y-5">
        <div>
          <h3 className="mb-2.5 text-[16px] font-bold text-ink">3 Phong cách thiết kế cao cấp</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'doanh-nghiep', label: 'Doanh nghiệp', sub: 'Thanh bên đậm sang trọng' },
                { id: 'sang-tao', label: 'Sáng tạo', sub: 'Tạp chí Portfolio' },
                { id: 'quoc-te', label: 'Quốc tế ATS', sub: 'Chuẩn Harvard · Tech' },
              ] as Array<{ id: DisplayStyle; label: string; sub: string }>
            ).map((st) => {
              const active = cv.displayStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    scheduleSave({
                      ...cv,
                      displayStyle: st.id,
                      fontPairing:
                        st.id === 'sang-tao' ? 'editorial' : st.id === 'quoc-te' ? 'classic' : 'modern',
                    })
                  }
                  className={`rounded-[12px] border-2 p-3 text-left transition ${
                    active
                      ? 'border-brand-border bg-brand-peachSoft'
                      : 'border-paper-border bg-white hover:border-ink-inputBorder'
                  }`}
                >
                  <div className="font-extrabold text-ink text-[14.5px]">{st.label}</div>
                  <div className="mt-0.5 text-[12px] text-ink-muted">{st.sub}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-[16px] font-bold text-ink">6 Bảng màu thương mại cao cấp</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {STUDIO_THEME_IDS.map((ck) => {
              const pal = COLOR_THEMES[ck];
              const active = cv.colorTheme === ck;
              return (
                <button
                  key={ck}
                  type="button"
                  onClick={() => scheduleSave({ ...cv, colorTheme: ck })}
                  className={`flex items-center gap-2.5 rounded-[12px] border-2 px-3 py-2 text-[13.5px] font-bold ${
                    active ? 'border-brand-border bg-brand-peachSoft text-ink' : 'border-paper-border bg-white text-ink-body'
                  }`}
                >
                  <span className="flex h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/15">
                    <span className="h-full w-1/2" style={{ backgroundColor: pal.sidebarBg }} />
                    <span className="h-full w-1/2" style={{ backgroundColor: pal.secondary }} />
                  </span>
                  <span className="truncate">{pal.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-[16px] font-bold text-ink">Ngôn ngữ CV</h3>
          <div className="flex gap-3">
            {([
              { id: 'vi', label: 'Tiếng Việt' },
              { id: 'en', label: 'English' },
            ] as Array<{ id: CvLanguage; label: string }>).map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => (lang.id === 'en' && cv.language !== 'en' && !ent.canUseEnglish ? ent.requirePlus('english') : scheduleSave({ ...cv, language: lang.id }))}
                className={`rounded-[12px] border-2 px-5 py-2 text-[15px] font-semibold ${
                  cv.language === lang.id
                    ? 'border-brand-border bg-brand-peachSoft text-brand-orange'
                    : 'border-paper-border bg-white text-ink'
                }`}
              >
                {lang.label}
                {lang.id === 'en' && !ent.canUseEnglish && <PlusBadge className="ml-1.5" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-[16px] font-bold text-ink">Đổi mẫu thiết kế</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TEMPLATES_META.map((tpl) => {
              const active = cv.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => (ent.canUseTemplate(tpl.id) || cv.templateId === tpl.id ? scheduleSave({ ...cv, templateId: tpl.id }) : ent.requirePlus('template'))}
                  className={`rounded-[12px] border-2 p-3 text-left transition ${
                    active
                      ? 'border-brand-border bg-brand-peachSoft'
                      : 'border-paper-border bg-white hover:border-ink-inputBorder'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-ink">
                    {tpl.name}
                    {!ent.canUseTemplate(tpl.id) && <PlusBadge />}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-ink-muted">{tpl.description}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const sectionMeta: Record<EditorSection, { title: string; subtitle: string }> = {
    personal: {
      title: 'Thông tin cá nhân',
      subtitle: 'Cập nhật ảnh đại diện, chức danh, liên hệ và đoạn giới thiệu ngắn gọn.',
    },
    experience: {
      title: 'Kinh nghiệm',
      subtitle: 'Thêm, chỉnh sửa hoặc sắp xếp các kinh nghiệm làm việc của bạn.',
    },
    education: {
      title: 'Học vấn',
      subtitle: 'Liệt kê bằng cấp, chuyên ngành và cơ sở đào tạo nổi bật.',
    },
    skills: {
      title: 'Kỹ năng',
      subtitle: 'Thêm kỹ năng chuyên môn, chứng chỉ và sở thích cá nhân.',
    },
    projects: {
      title: 'Dự án',
      subtitle: 'Trình bày dự án tiêu biểu kèm vai trò và kết quả cụ thể.',
    },
    extras: {
      title: 'Hoạt động, Chứng chỉ & Giải thưởng',
      subtitle: 'Bổ sung công tác Đoàn – Hội, chứng chỉ chuyên môn và thành tích nổi bật.',
    },
    template: {
      title: 'Mẫu CV',
      subtitle: 'Chuyển đổi mẫu thiết kế, bảng màu và ngôn ngữ CV bất cứ lúc nào.',
    },
  };

  const resolvedQrUrl = cv.showQr ? cv.qrUrl || buildPublicRouteUrl('/ho-so-mau') : undefined;

  return (
    <>
      <PageMeta title={`${cv.title} – Chỉnh sửa CV – CareerID`} />

      {/* Hidden full-resolution A4 node for instant PDF export */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]"
        aria-hidden="true"
      >
        <div ref={exportNodeRef}>
          <CvRenderer
            templateId={cv.templateId}
            colorTheme={cv.colorTheme}
            displayStyle={cv.displayStyle}
            language={cv.language}
            data={cv.data}
            qrUrl={resolvedQrUrl}
            qrLabel={cv.qrLabel}
            showTrustBadges={Boolean(cv.showTrustBadges)}
          />
        </div>
      </div>

      {/* ==================== DESKTOP / TABLET EDITOR (md+) ==================== */}
      <div className="relative hidden md:block min-h-[968px] pb-12">
        <HeroBand variant="thin" className="h-[128px]" />

        <div className="relative mx-auto max-w-[1536px] px-4 lg:px-[36px] pc:pl-[35px] pc:pr-[41px]">
          <LeavesTopLeft className="absolute left-0 top-0 z-10 w-[135px]" />
          <CameraProp
            variant={2}
            className="hidden xl:block absolute left-0 bottom-[26px] z-10 w-[205px] drop-shadow-lg"
          />

          {/* Top Bar matching PC/05 */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-[16px] pc:pt-[30px] pl-6 lg:pl-[90px] pc:pl-[102px] pc:pr-[19px]">
            <div className="flex items-center gap-3.5">
              <BookIcon size={50} />
              {editingTitle ? (
                <input
                  type="text"
                  value={cv.title}
                  onChange={(e) => scheduleSave({ ...cv, title: e.target.value })}
                  onBlur={() => setEditingTitle(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setEditingTitle(false)}
                  autoFocus
                  className="rounded-[10px] border-2 border-brand-border bg-white px-3 py-1 text-[32px] font-extrabold text-ink-deep outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  title="Bấm để đổi tên CV"
                  className="group inline-flex items-center gap-2 text-left text-[32px] lg:text-[36px] font-extrabold leading-none tracking-tight text-[#062E24] hover:text-brand-orange transition-colors"
                >
                  <span>{cv.title}</span>
                  <Pencil className="h-5 w-5 opacity-0 group-hover:opacity-70 transition-opacity" />
                </button>
              )}

              <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-[#B9F2DF] px-3.5 py-1.5 text-[15px] font-semibold text-ink-forest">
                <Check className="h-[18px] w-[18px] stroke-[3] text-[#0E7A4F]" />
                <span>{saveState === 'saving' ? t('editor.saving') : t('editor.saved')}</span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={`/cv/${cv.id}/xem-truoc`}
                className="btn-outline-ink h-[46px] rounded-[11px] bg-white/95 px-5 pc:w-[162px] text-[18px] font-medium"
              >
                <Eye className="h-5 w-5" />
                <span>{t('editor.preview')}</span>
              </Link>
              <button
                type="button"
                disabled={exporting}
                onClick={handleQuickDownload}
                className="btn-primary h-[46px] min-w-[162px] rounded-[11px] px-5 text-[20px] font-semibold"
              >
                <Download className="h-5 w-5" />
                <span>{exporting ? t('preview.exporting') : t('editor.downloadCv')}</span>
              </button>
            </div>
          </div>

          {/* 3-Column Editor Workspace */}
          <div className="relative z-10 mt-4 pc:mt-[22px] grid grid-cols-1 lg:grid-cols-[216px_552px_minmax(0,1fr)] pc:grid-cols-[193px_550px_minmax(0,1fr)] gap-5 pc:gap-x-[13px] items-start">
            {/* Column 1: Section Navigation Sidebar */}
            <nav
              aria-label="Các mục trong CV"
              className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pt-2"
            >
              {navItems.map((item) => {
                const active = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveSection(item.key)}
                    className={`relative flex shrink-0 items-center gap-3.5 rounded-[12px] px-4 py-3 pc:h-[48px] pc:mb-[6px] text-[17.5px] transition-all text-left ${
                      active
                        ? 'bg-mint-active font-bold text-ink shadow-sm'
                        : 'font-medium text-ink/90 hover:bg-paper-deep/70'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[4px] rounded-r-full bg-brand-orange"
                        aria-hidden="true"
                      />
                    )}
                    <span className={active ? 'text-brand-orange' : 'text-ink-body'}>
                      {item.icon}
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Column 2: Active Form Card + "Mẫu CV khác" */}
            <div className="editor-compact min-w-0 space-y-4 pc:rounded-[18px] pc:border pc:border-paper-border pc:bg-paper-card/70 pc:px-[25px] pc:pt-[16px] pc:pb-[22px] pc:shadow-card-sm">
              <div>
                <h1 className="text-[32px] pc:text-[36px] font-extrabold leading-tight text-[#062E24]">
                  {sectionMeta[activeSection].title}
                </h1>
                <p className="mt-0.5 text-[15.5px] pc:text-[14.5px] text-ink-body">
                  {sectionMeta[activeSection].subtitle}
                </p>

                <div className="mt-3.5 pc:mt-[16px] pc:rounded-[14px] pc:border pc:border-paper-border pc:bg-paper-card pc:px-[25px] pc:py-[16px]">{renderSectionFields(activeSection, false)}</div>

                {activeSection === 'personal' && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleRequestAiSummary}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-lilac-divider bg-[#F5EEFD] px-3.5 py-2 text-[13.5px] font-bold text-lilac-deep hover:bg-lilac-pill"
                    >
                      <Sparkles className="h-4 w-4" />
                      AI gợi ý viết lại đoạn Giới thiệu
                    </button>
                  </div>
                )}

                {aiSuggestion && (
                  <div className="mt-4 rounded-[16px] border-2 border-lilac-divider bg-[#F6EEFE] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-lilac-deep px-3 py-0.5 text-[11.5px] font-bold text-white">
                        <Sparkles className="h-3 w-3" /> {aiSuggestion.suggestion.aiLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAiSuggestion(null)}
                        className="text-ink-muted hover:text-ink"
                        aria-label="Đóng gợi ý AI"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="rounded-[10px] bg-white p-3 text-[14.5px] font-medium text-ink border border-lilac-divider/60">
                      {aiSuggestion.suggestion.suggested}
                    </p>
                    <p className="text-[12.5px] text-lilac-deep">{aiSuggestion.suggestion.note}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={applyAiSuggestion}
                        className="btn-primary h-[36px] px-4 text-[13.5px]"
                      >
                        Dùng gợi ý này
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiSuggestion(null)}
                        className="btn-outline-ink h-[36px] px-3.5 text-[13.5px] bg-white"
                      >
                        Giữ bản gốc
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Other CV Templates Strip matching PC/05 */}
              <div>
                <h2 className="text-[20px] font-extrabold text-ink-deep">
                  {t('editor.otherTemplates')}
                </h2>
                <div className="mt-2.5 grid grid-cols-4 gap-3">
                  {QUICK_TEMPLATES.map((tplId) => {
                    const active = cv.templateId === tplId;
                    return (
                      <button
                        key={tplId}
                        type="button"
                        onClick={() => (ent.canUseTemplate(tplId) || cv.templateId === tplId ? scheduleSave({ ...cv, templateId: tplId }) : ent.requirePlus('template'))}
                        className={`relative overflow-hidden rounded-[12px] bg-white transition-all ${
                          active
                            ? 'ring-[2.5px] ring-brand-border shadow-card-sm'
                            : 'border border-paper-border shadow-sm hover:-translate-y-0.5'
                        }`}
                        title={`Chuyển sang mẫu ${tplId}`}
                      >
                        {active && (
                          <span className="absolute right-1.5 top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-white shadow">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                        <ScaledCvFrame
                          templateId={tplId}
                          colorTheme={tplId === 'toi-gian' ? 'lilac' : 'mint'}
                          language={cv.language}
                          data={HOME_CARDS_DATA[tplId as 'hanh-trinh' | 'toi-gian' | 'sang-tao' | 'phan-tich']}
                          variant={tplId === 'hanh-trinh' ? 'standard' : 'home-card'}
                          baseWidth={794}
                          baseHeight={1031}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 3: Live A4 Preview inside Mint Rounded Frame */}
            <div className="min-w-0 space-y-3">
              {qualityWarnings.length > 0 && (
                <div className="rounded-[16px] border border-[#E5C185] bg-[#FFF9ED] px-4 py-3 text-[13px] text-[#7A4A00] space-y-1">
                  <div className="flex items-center gap-1.5 font-extrabold">
                    <AlertCircle className="h-4 w-4 text-[#B26A00]" />
                    <span>Gợi ý cải thiện trước khi xuất PDF ({qualityWarnings.length})</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {qualityWarnings.slice(0, 3).map((w, i) => (
                      <li key={i}>{w.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-[24px] bg-mint-frameSoft p-4 shadow-inner border border-mint-line/25">
                <div className="overflow-hidden rounded-[10px] bg-white shadow-cv">
                  <ScaledCvFrame
                    templateId={cv.templateId}
                    colorTheme={cv.colorTheme}
                    displayStyle={cv.displayStyle}
                    language={cv.language}
                    data={cv.data}
                    variant="standard"
                    fontPairing={cv.fontPairing}
                    density={cv.density}
                    showMonogram={cv.showMonogram}
                    qrUrl={resolvedQrUrl}
                    qrLabel={cv.qrLabel}
                    showTrustBadges={Boolean(cv.showTrustBadges)}
                    baseWidth={794}
                    baseHeight={1095}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE EDITOR (≤ 767px, Dien-thoai/02) ==================== */}
      <div className="relative block md:hidden pb-24">
        <HeroBand variant="thin" className="h-[64px]" />
        <RibbonSlogan className="pointer-events-none absolute left-0 top-[2px] z-10 w-[150px]" />

        <div className="relative z-10 px-[16px] pt-[40px]">
          {/* Back button + Title + Green Saved status */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Quay lại"
                className="flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border border-paper-border bg-white text-ink shadow-sm"
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
              <h1 className="text-[21px] font-extrabold tracking-[-0.4px] text-ink-deep">{t('editor.pageTitle')}</h1>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-leaf-mobile">
              <span className="flex h-[13px] w-[13px] items-center justify-center rounded-full bg-leaf-mobile text-white">
                <Check className="h-2 w-2 stroke-[3]" />
              </span>
              <span>{saveState === 'saving' ? t('editor.saving') : t('editor.saved')}</span>
            </span>
          </div>

          {/* 2-Tab Switcher: Nội dung / Xem trước */}
          <div className="mt-[10px] grid grid-cols-2 rounded-[8px] border border-paper-border bg-white p-[3px] shadow-sm">
            <button
              type="button"
              onClick={() => setMobileTab('content')}
              className={`flex items-center justify-center gap-1.5 rounded-[6px] py-[4px] text-[12px] font-semibold transition ${
                mobileTab === 'content'
                  ? 'bg-[#A6F3DC] text-ink-deep'
                  : 'text-ink-body'
              }`}
            >
              <Pencil className="h-3 w-3" />
              <span>{t('editor.contentTab')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex items-center justify-center gap-1.5 rounded-[6px] py-[4px] text-[12px] font-semibold transition ${
                mobileTab === 'preview'
                  ? 'bg-[#A6F3DC] text-ink-deep'
                  : 'text-ink-body'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>{t('editor.previewTab')}</span>
            </button>
          </div>

          {mobileTab === 'content' ? (
            <div className="mt-[10px] space-y-[9px]">
              {/* Primary Experience Accordion Card matching Dien-thoai/02 */}
              <div className="rounded-[10px] border border-paper-border bg-paper-card px-[13px] pb-[12px] pt-[8px] shadow-card-sm">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenAccordion((cur) => (cur === 'experience' ? null : 'experience'))
                    }
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span className="flex h-[21px] w-[21px] items-center justify-center rounded-full bg-[#C6F6E2] text-ink-deep">
                      <Briefcase className="h-[12px] w-[12px]" strokeWidth={1.8} />
                    </span>
                    <span className="text-[13.5px] font-bold text-ink-deep">Kinh nghiệm</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileOpenAccordion((cur) => (cur === 'experience' ? null : 'experience'))
                      }
                      className="p-1.5 text-ink"
                      aria-label="Thu gọn hoặc mở rộng"
                    >
                      {mobileOpenAccordion === 'experience' ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </button>
                    {cv.data.experiences[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirm({
                            type: 'experience',
                            itemId: cv.data.experiences[0].id,
                            label: cv.data.experiences[0].company || 'kinh nghiệm này',
                          })
                        }
                        className="border-l border-paper-border pl-2.5 p-1.5 text-ink-body"
                        aria-label="Xóa kinh nghiệm"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>

                {mobileOpenAccordion === 'experience' && (
                  <div className="editor-mobile mt-[8px]">{renderSectionFields('experience', true)}</div>
                )}
              </div>

              {/* "+ Thêm kinh nghiệm" button card matching Dien-thoai/02 */}
              <button
                type="button"
                onClick={() => {
                  addExperience();
                  setMobileOpenAccordion('experience');
                }}
                className="flex w-full items-center justify-center gap-[7px] rounded-[8px] border border-paper-border bg-paper-card py-[6px] text-[10.5px] font-medium text-ink shadow-sm"
              >
                <span className="flex h-[13px] w-[13px] items-center justify-center rounded-full bg-[#C6F6E2] text-ink-deep">
                  <Plus className="h-[9px] w-[9px] stroke-[2.6]" />
                </span>
                <span>{t('editor.addExperience')}</span>
              </button>

              {/* Mẫu CV horizontal thumbnails (active has GREEN border + GREEN check per Section 9!) */}
              <div className="pt-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-bold text-ink-deep">Mẫu CV</h2>
                  <Link
                    to="/mau-cv"
                    className="inline-flex items-center gap-1 text-[9.5px] font-medium text-brand-orange"
                  >
                    <span>Xem tất cả</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="no-scrollbar mt-[8px] flex gap-[7px] overflow-x-auto pb-2">
                  {(['hanh-trinh', 'toi-gian', 'sang-tao'] as TemplateId[]).map((tplId) => {
                    const active = cv.templateId === tplId;
                    return (
                      <button
                        key={tplId}
                        type="button"
                        onClick={() => (ent.canUseTemplate(tplId) || cv.templateId === tplId ? scheduleSave({ ...cv, templateId: tplId }) : ent.requirePlus('template'))}
                        className={`relative w-[116px] shrink-0 overflow-hidden rounded-[6px] bg-white ${
                          active
                            ? 'ring-[2.5px] ring-leaf-mobile shadow-md'
                            : 'border border-paper-border shadow-sm'
                        }`}
                      >
                        {active && (
                          <span className="absolute right-[2px] top-[2px] z-10 flex h-[12px] w-[12px] items-center justify-center rounded-full bg-leaf-mobile text-white shadow">
                            <Check className="h-2 w-2 stroke-[3]" />
                          </span>
                        )}
                        {refImg(`m-pick-${tplId}`) ? (
                          <img src={refImg(`m-pick-${tplId}`)} alt="" className="block w-full" />
                        ) : (
                          <ScaledCvFrame
                            templateId={tplId}
                            colorTheme={tplId === 'toi-gian' ? 'lilac' : 'mint'}
                            language={cv.language}
                            data={HOME_CARDS_DATA[tplId as 'hanh-trinh' | 'toi-gian' | 'sang-tao']}
                            variant={tplId === 'hanh-trinh' ? 'preview-rich' : 'home-card'}
                            baseWidth={794}
                            baseHeight={940}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Other sections quick collapsible pills */}
              <div className="space-y-2">
                {(['personal', 'education', 'skills', 'projects', 'extras'] as EditorSection[]).map((sec) => {
                  const isOpen = mobileOpenAccordion === sec;
                  return (
                    <div
                      key={sec}
                      className="rounded-[10px] border border-paper-border bg-paper-card px-[13px] py-[8px] shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setMobileOpenAccordion(isOpen ? null : sec)}
                        className="flex w-full items-center justify-between text-left"
                      >
                        <span className="text-[13px] font-semibold text-ink">
                          {sectionMeta[sec].title}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-ink-muted" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-ink-muted" />
                        )}
                      </button>
                      {isOpen && <div className="editor-mobile mt-3.5">{renderSectionFields(sec, true)}</div>}
                    </div>
                  );
                })}
              </div>

            </div>
          ) : (
            <div className="mt-4 rounded-[18px] bg-mint-frameSoft p-3 shadow-inner">
              <div className="overflow-hidden rounded-[10px] bg-white shadow-cv">
                <ScaledCvFrame
                  templateId={cv.templateId}
                  colorTheme={cv.colorTheme}
                  displayStyle={cv.displayStyle}
                  language={cv.language}
                  data={cv.data}
                  variant="standard"
                  fontPairing={cv.fontPairing}
                  density={cv.density}
                  showMonogram={cv.showMonogram}
                  qrUrl={resolvedQrUrl}
                  qrLabel={cv.qrLabel}
                  showTrustBadges={Boolean(cv.showTrustBadges)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Orange CTA matching Dien-thoai/02 */}
        <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-paper via-paper/95 to-transparent px-4 pb-3 pt-2">
          <Link
            to={`/cv/${cv.id}/xem-truoc`}
            className="btn-primary flex h-[28px] w-full gap-2 rounded-[7px] text-[13.5px] font-medium"
          >
            <Eye className="h-[13px] w-[13px]" />
            <span>{t('editor.previewCv')}</span>
          </Link>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDeleteItem}
        title="Xóa mục khỏi CV?"
        description={`Bạn có chắc muốn xóa "${deleteConfirm?.label || ''}" không? Bạn vẫn có thể nhấn Ctrl+Z để hoàn tác.`}
        confirmLabel="Xóa"
      />

      {/* Avatar Crop Modal */}
      <AvatarCropModal
        open={cropSrc !== null}
        imageSrc={cropSrc}
        onClose={() => setCropSrc(null)}
        onCropped={handleCroppedAvatar}
      />
    </>
  );
};
