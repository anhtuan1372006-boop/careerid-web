import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Award,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Globe,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  Medal,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  ColorTheme,
  CvData,
  CvLanguage,
  FontPairing,
  LayoutDensity,
} from '@/types/cv';
import { cleanBullets, CvTrustPill, getInitials, hasText } from './CvHelpers';
import { COLOR_THEMES, CV_LABELS } from './themes';

export interface FlagshipTemplateProps {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  fontPairing?: FontPairing;
  density?: LayoutDensity;
  showMonogram?: boolean;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

function useQrDataUrl(url?: string, darkHex = '#0F172A'): string {
  const [out, setOut] = useState('');
  useEffect(() => {
    if (!url) {
      setOut('');
      return;
    }
    let alive = true;
    QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      color: { dark: darkHex, light: '#FFFFFF' },
    })
      .then((res) => {
        if (alive) setOut(res);
      })
      .catch(() => {
        if (alive) setOut('');
      });
    return () => {
      alive = false;
    };
  }, [url, darkHex]);
  return out;
}

function computeCvMetrics(data: CvData, language: CvLanguage) {
  const exps = data.experiences.filter(
    (e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0,
  );
  const edus = data.education.filter(
    (e) => hasText(e.degree) || hasText(e.school) || cleanBullets(e.bullets).length > 0,
  );
  const skills = data.skills.filter((s) => hasText(s.name));
  const projects = data.projects.filter((p) => hasText(p.name) || hasText(p.description));
  const activities = (data.activities || []).filter((a) => hasText(a.title) || hasText(a.description));
  const certificates = (data.certificates || []).filter((c) => hasText(c.name) || hasText(c.issuer));
  const awards = (data.awards || []).filter((a) => hasText(a.title) || hasText(a.description));
  const hobbies = (data.hobbies || []).filter((h) => hasText(h.name));

  const totalBullets = exps.reduce((s, e) => s + cleanBullets(e.bullets).length, 0);
  const isConcise = exps.length <= 2 && projects.length <= 1 && totalBullets <= 6;
  const edusAreCompact =
    edus.length >= 2 &&
    edus.every((e) => !hasText(e.school) && cleanBullets(e.bullets).length === 0 && e.degree.length <= 32);

  // Build up to 3 100%-factual snapshot metrics directly from CV data (never fabricated)
  const years = exps
    .map((e) => Number((e.startYear || '').match(/\d{4}/)?.[0]))
    .filter((y) => Number.isFinite(y) && y >= 1970 && y <= new Date().getFullYear());
  const earliestYear = years.length ? Math.min(...years) : null;
  const hasOngoing = exps.some((e) => e.current);
  const isEn = language === 'en';

  const snapshots: Array<{ label: string; value: string }> = [];
  if (earliestYear) {
    const span = Math.max(1, new Date().getFullYear() - earliestYear);
    snapshots.push({
      label: isEn ? 'EXPERIENCE SPAN' : 'GIAI ĐOẠN CÔNG TÁC',
      value: hasOngoing
        ? `${earliestYear}–${isEn ? 'Now' : 'Nay'} (${span}+ ${isEn ? 'yrs' : 'năm'})`
        : `${earliestYear}–${exps[0]?.endYear || earliestYear}`,
    });
  } else if (exps.length > 0) {
    snapshots.push({
      label: isEn ? 'ROLES' : 'VỊ TRÍ ĐẢM NHIỆM',
      value: `${exps.length} ${isEn ? 'positions' : 'chặng kinh nghiệm'}`,
    });
  }

  if (edus.length > 0) {
    snapshots.push({
      label: isEn ? 'EDUCATION' : 'TRÌNH ĐỘ ĐÀO TẠO',
      value:
        edus.length >= 2
          ? `${edus.length} ${isEn ? 'credentials' : 'bậc đào tạo'} (${edus[edus.length - 1].degree.slice(0, 18)})`
          : edus[0].degree.slice(0, 26),
    });
  }

  if (skills.length > 0) {
    snapshots.push({
      label: isEn ? 'CORE COMPETENCIES' : 'NĂNG LỰC TRỌNG TÂM',
      value: `${skills.length} ${isEn ? 'key skills' : 'kỹ năng cốt lõi'}`,
    });
  }

  return {
    exps,
    edus,
    skills,
    projects,
    activities,
    certificates,
    awards,
    hobbies,
    isConcise,
    edusAreCompact,
    snapshots: snapshots.slice(0, 3),
  };
}

function getFontClasses(fontPairing: FontPairing = 'modern') {
  if (fontPairing === 'editorial') {
    return {
      heading: 'font-serif',
      body: 'font-sans',
      quote: 'font-serif italic',
    };
  }
  if (fontPairing === 'classic') {
    return {
      heading: 'font-serif',
      body: 'font-serif',
      quote: 'font-serif italic',
    };
  }
  return {
    heading: 'font-sans',
    body: 'font-sans',
    quote: 'font-sans',
  };
}

function getDensityTokens(density: LayoutDensity = 'balanced', isConcise = false) {
  if (density === 'compact') {
    return { sectionGap: 'space-y-4', bodyText: 'text-[13px] leading-[1.52]', padY: 'py-7' };
  }
  if (density === 'airy' || isConcise) {
    return { sectionGap: 'space-y-6', bodyText: 'text-[14.2px] leading-[1.64]', padY: 'py-9' };
  }
  return { sectionGap: 'space-y-5', bodyText: 'text-[13.6px] leading-[1.58]', padY: 'py-8' };
}

function defaultSkillPercent(index: number, explicit?: number): number {
  if (typeof explicit === 'number' && explicit >= 10 && explicit <= 100) return explicit;
  const rhythm = [92, 88, 84, 82, 78, 86, 80, 76];
  return rhythm[index % rhythm.length];
}

/* ============================================================================
 * 1. PHONG CÁCH DOANH NGHIỆP — EXECUTIVE DARK SIDEBAR
 * ==========================================================================*/
export const ExecutiveSidebarTemplate: React.FC<FlagshipTemplateProps> = ({
  data,
  colorTheme,
  language,
  fontPairing = 'modern',
  density = 'balanced',
  showMonogram = true,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.emerald;
  const labels = CV_LABELS[language];
  const isEn = language === 'en';
  const fonts = getFontClasses(fontPairing);
  const { personal } = data;
  const m = computeCvMetrics(data, language);
  const d = getDensityTokens(density, m.isConcise);
  const qrData = useQrDataUrl(qrUrl, theme.primary);

  const hasPortraitOrCrest = Boolean(personal.avatar) || showMonogram;

  return (
    <div
      className={`relative flex min-h-[1123px] w-[794px] overflow-hidden ${fonts.body}`}
      style={{ backgroundColor: theme.paperBg, color: '#1E293B' }}
    >
      {/* ==================== LEFT LUXURY DARK SIDEBAR (33.5%) ==================== */}
      <aside
        className="relative flex w-[266px] shrink-0 flex-col px-6 py-8"
        style={{ backgroundColor: theme.sidebarBg, color: theme.sidebarText }}
      >
        {/* Subtle decorative radial light + inner vertical accent strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-16 h-[220px] w-[220px] rounded-full opacity-35"
          style={{
            background: `radial-gradient(circle, ${theme.sidebarAccent} 0%, transparent 72%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-[3.5px]"
          style={{
            background: `linear-gradient(180deg, ${theme.secondary} 0%, ${theme.sidebarAccent} 55%, ${theme.sidebarBgAlt} 100%)`,
          }}
        />

        {/* Portrait or Double-Ring Luxury Crest Monogram */}
        {hasPortraitOrCrest && (
          <div className="relative z-10 mb-7 flex flex-col items-center">
            {personal.avatar ? (
              <div
                className="rounded-full p-[4px] shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${theme.sidebarAccent}, ${theme.secondary})`,
                }}
              >
                <img
                  src={personal.avatar}
                  alt={personal.fullName}
                  className="h-[112px] w-[112px] rounded-full object-cover border-[3px]"
                  style={{ borderColor: theme.sidebarBg }}
                />
              </div>
            ) : (
              <div
                className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full shadow-lg"
                style={{
                  background: `linear-gradient(145deg, ${theme.sidebarBgAlt} 0%, ${theme.sidebarBg} 100%)`,
                  border: `2px solid ${theme.sidebarAccent}66`,
                }}
              >
                <div
                  className="flex h-[94px] w-[94px] flex-col items-center justify-center rounded-full border"
                  style={{ borderColor: `${theme.sidebarAccent}44` }}
                >
                  <span
                    className={`text-[34px] font-extrabold tracking-tight leading-none ${fonts.heading}`}
                    style={{ color: theme.sidebarText }}
                  >
                    {getInitials(personal.fullName)}
                  </span>
                  <span
                    className="mt-1.5 h-[2px] w-7 rounded-full"
                    style={{ backgroundColor: theme.secondary }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sidebar Content Stack */}
        <div className="relative z-10 flex flex-1 flex-col gap-6">
          {/* Contact Information */}
          {(hasText(personal.email) ||
            hasText(personal.phone) ||
            hasText(personal.location) ||
            hasText(personal.website)) && (
            <section>
              <h3
                className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em]"
                style={{ color: theme.sidebarAccent }}
              >
                <span>{isEn ? 'CONTACT' : 'THÔNG TIN LIÊN HỆ'}</span>
                <span className="h-[1px] flex-1 opacity-30" style={{ backgroundColor: theme.sidebarAccent }} />
              </h3>
              <ul className="mt-3 space-y-2.5 text-[12px]">
                {hasText(personal.email) && (
                  <li className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.sidebarBgAlt }}
                    >
                      <Mail className="h-3 w-3" style={{ color: theme.sidebarAccent }} />
                    </span>
                    <span className="break-all leading-snug text-white/95">{personal.email}</span>
                  </li>
                )}
                {hasText(personal.phone) && (
                  <li className="flex items-center gap-2.5">
                    <span
                      className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.sidebarBgAlt }}
                    >
                      <Phone className="h-3 w-3" style={{ color: theme.sidebarAccent }} />
                    </span>
                    <span className="leading-snug text-white/95">{personal.phone}</span>
                  </li>
                )}
                {hasText(personal.location) && (
                  <li className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.sidebarBgAlt }}
                    >
                      <MapPin className="h-3 w-3" style={{ color: theme.sidebarAccent }} />
                    </span>
                    <span className="leading-snug text-white/95">{personal.location}</span>
                  </li>
                )}
                {hasText(personal.website) && (
                  <li className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.sidebarBgAlt }}
                    >
                      <Globe className="h-3 w-3" style={{ color: theme.sidebarAccent }} />
                    </span>
                    <span className="break-all leading-snug text-white/95">{personal.website}</span>
                  </li>
                )}
              </ul>
            </section>
          )}

          {/* Core Skills with Visual Proficiency Bars */}
          {m.skills.length > 0 && (
            <section>
              <h3
                className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em]"
                style={{ color: theme.sidebarAccent }}
              >
                <span>{labels.skills}</span>
                <span className="h-[1px] flex-1 opacity-30" style={{ backgroundColor: theme.sidebarAccent }} />
              </h3>
              <div className="mt-3 space-y-3">
                {m.skills.map((sk, idx) => {
                  const pct = defaultSkillPercent(idx, sk.level);
                  return (
                    <div key={sk.id}>
                      <div className="flex items-center justify-between text-[12.5px] font-semibold text-white">
                        <span className="truncate pr-2">{sk.name}</span>
                        <span className="text-[10.5px] font-bold opacity-75" style={{ color: theme.sidebarAccent }}>
                          {pct}%
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: theme.sidebarBgAlt }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: `linear-gradient(90deg, ${theme.sidebarAccent}, ${theme.secondary})`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Certificates & Awards in Dark Glass Cards */}
          {(m.certificates.length > 0 || m.awards.length > 0) && (
            <section>
              <h3
                className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em]"
                style={{ color: theme.sidebarAccent }}
              >
                <span>
                  {m.certificates.length > 0 && m.awards.length > 0
                    ? isEn
                      ? 'CREDENTIALS & HONORS'
                      : 'CHỨNG CHỈ & GIẢI THƯỞNG'
                    : m.certificates.length > 0
                      ? labels.certificates
                      : labels.awards}
                </span>
                <span className="h-[1px] flex-1 opacity-30" style={{ backgroundColor: theme.sidebarAccent }} />
              </h3>
              <div className="mt-3 space-y-2.5">
                {m.certificates.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-[10px] border border-white/10 px-3 py-2.5"
                    style={{ backgroundColor: theme.sidebarBgAlt }}
                  >
                    <div className="flex items-start gap-2">
                      <Award className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: theme.sidebarAccent }} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-bold leading-snug text-white">{c.name}</div>
                        {(c.issuer || c.year) && (
                          <div className="mt-0.5 text-[11px]" style={{ color: theme.sidebarMuted }}>
                            {[c.issuer, c.year].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {m.awards.map((aw) => (
                  <div
                    key={aw.id}
                    className="rounded-[10px] border border-white/10 px-3 py-2.5"
                    style={{ backgroundColor: theme.sidebarBgAlt }}
                  >
                    <div className="flex items-start gap-2">
                      <Medal className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: theme.secondary }} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-bold leading-snug text-white">{aw.title}</div>
                        {(aw.issuer || aw.year) && (
                          <div className="mt-0.5 text-[11px]" style={{ color: theme.sidebarMuted }}>
                            {[aw.issuer, aw.year].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Hobbies */}
          {m.hobbies.length > 0 && (
            <section>
              <h3
                className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em]"
                style={{ color: theme.sidebarAccent }}
              >
                <span>{labels.hobbies}</span>
                <span className="h-[1px] flex-1 opacity-30" style={{ backgroundColor: theme.sidebarAccent }} />
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.hobbies.map((h) => (
                  <span
                    key={h.id}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11.5px] font-medium text-white/90"
                    style={{ backgroundColor: theme.sidebarBgAlt }}
                  >
                    <Heart className="h-2.5 w-2.5" style={{ color: theme.sidebarAccent }} />
                    {h.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Sidebar Verified Stamp */}
          <div className="mt-auto pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em]" style={{ color: theme.sidebarMuted }}>
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: theme.sidebarAccent }} />
              <span>CareerID · Digital CV</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ==================== RIGHT EDITORIAL MAIN CANVAS (66.5%) ==================== */}
      <main className="flex flex-1 flex-col">
        {/* Executive Masthead Header */}
        <header
          className="px-9 pt-9 pb-6 border-b"
          style={{
            background: `linear-gradient(180deg, ${theme.surfaceTint} 0%, ${theme.paperBg} 100%)`,
            borderColor: theme.borderTint,
          }}
        >
          <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.2em]" style={{ color: theme.secondary }}>
            <span className="inline-block h-[2.5px] w-6 rounded-full" style={{ backgroundColor: theme.secondary }} />
            <span>{isEn ? 'EXECUTIVE CURRICULUM VITAE' : 'HỒ SƠ NĂNG LỰC CHUYÊN NGHIỆP'}</span>
          </div>

          <h1
            className={`mt-2 text-[33px] font-extrabold leading-[1.08] tracking-tight ${fonts.heading}`}
            style={{ color: theme.primary }}
          >
            {personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN')}
          </h1>

          {hasText(personal.jobTitle) && (
            <p className="mt-1.5 text-[16.5px] font-bold" style={{ color: theme.secondary }}>
              {personal.jobTitle}
            </p>
          )}

          {/* Factual Career Snapshot Metric Strip (100% derived from entered data) */}
          {m.snapshots.length >= 2 && (
            <div className={`mt-4 grid gap-2.5 ${m.snapshots.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {m.snapshots.map((snap, i) => (
                <div
                  key={i}
                  className="rounded-[10px] border bg-white px-3 py-2 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                  style={{ borderColor: theme.borderTint }}
                >
                  <div className="text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                    {snap.label}
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] font-extrabold" style={{ color: theme.primary }}>
                    {snap.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </header>

        {/* Right Body Content */}
        <div className={`flex flex-1 flex-col px-9 ${d.padY} ${d.sectionGap}`}>
          {/* Executive Summary */}
          {hasText(personal.summary) && (
            <section>
              <div
                className={`rounded-r-[12px] border-l-[4px] px-4 py-3 ${d.bodyText} ${fonts.quote}`}
                style={{
                  borderLeftColor: theme.secondary,
                  backgroundColor: theme.surfaceTint,
                  color: '#253238',
                }}
              >
                {personal.summary}
              </div>
            </section>
          )}

          {/* Chronological Experience Timeline */}
          {m.exps.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-[7px]"
                  style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                </span>
                <h2
                  className={`text-[14.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.experienceLong}
                </h2>
                <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.borderTint }} />
              </div>

              <div className="relative mt-4 space-y-4 pl-5">
                <div
                  aria-hidden="true"
                  className="absolute left-[6px] top-2 bottom-2 w-[2px] rounded-full"
                  style={{ backgroundColor: theme.borderTint }}
                />
                {m.exps.map((exp) => {
                  const range = exp.startYear
                    ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}`
                    : '';
                  const bullets = cleanBullets(exp.bullets);
                  return (
                    <div key={exp.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[20px] top-[5px] h-[13px] w-[13px] rounded-full border-[3px] bg-white"
                        style={{ borderColor: theme.secondary }}
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[15.5px] font-extrabold" style={{ color: theme.primary }}>
                          {exp.company || exp.position}
                          <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                        </div>
                        {range && (
                          <span
                            className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor: theme.surfaceTint,
                              borderColor: theme.borderTint,
                              color: theme.primary,
                            }}
                          >
                            {range}
                          </span>
                        )}
                      </div>
                      {hasText(exp.position) && hasText(exp.company) && (
                        <div className="mt-0.5 text-[13.5px] font-bold" style={{ color: theme.secondary }}>
                          {exp.position}
                        </div>
                      )}
                      {bullets.length > 0 && (
                        <ul className={`mt-2 space-y-1.5 ${d.bodyText} text-[#2D3A40]`}>
                          {bullets.map((b, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span
                                className="mt-[8px] h-[5px] w-[5px] shrink-0 rotate-45"
                                style={{ backgroundColor: theme.secondary }}
                              />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education (Auto-upgrades concise degrees into prestigious Academic Grid!) */}
          {m.edus.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-[7px]"
                  style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                </span>
                <h2
                  className={`text-[14.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.education}
                </h2>
                <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.borderTint }} />
              </div>

              {m.edusAreCompact ? (
                <div
                  className={`mt-3.5 grid gap-2.5 ${
                    m.edus.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {m.edus.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="rounded-[12px] border p-3.5"
                      style={{
                        backgroundColor: theme.surfaceTint,
                        borderColor: theme.borderTint,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-flex h-5 items-center rounded-full px-2 text-[10px] font-extrabold text-white"
                          style={{ backgroundColor: theme.primary }}
                        >
                          0{idx + 1}
                        </span>
                        <GraduationCap className="h-4 w-4 opacity-50" style={{ color: theme.primary }} />
                      </div>
                      <div
                        className="mt-2.5 text-[14.5px] font-extrabold leading-snug"
                        style={{ color: theme.primary }}
                      >
                        {edu.degree}
                      </div>
                      {edu.startYear && (
                        <div className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                          {edu.startYear}
                          {edu.endYear ? ` – ${edu.endYear}` : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3.5 space-y-3">
                  {m.edus.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-[11px] border px-4 py-3"
                      style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[14.5px] font-extrabold" style={{ color: theme.primary }}>
                          {edu.degree}
                        </div>
                        {(edu.startYear || edu.endYear) && (
                          <span className="text-[11.5px] font-bold text-slate-500">
                            {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                          </span>
                        )}
                      </div>
                      {hasText(edu.school) && (
                        <div className="mt-0.5 text-[13px] font-semibold" style={{ color: theme.secondary }}>
                          {edu.school}
                        </div>
                      )}
                      {cleanBullets(edu.bullets).length > 0 && (
                        <ul className="mt-1.5 space-y-1 text-[12.5px] text-slate-600">
                          {cleanBullets(edu.bullets).map((b, i) => (
                            <li key={i}>• {b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Featured Projects */}
          {m.projects.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-[7px]"
                  style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                >
                  <FolderKanban className="h-3.5 w-3.5" />
                </span>
                <h2
                  className={`text-[14.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.projects}
                </h2>
                <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.borderTint }} />
              </div>

              <div className={`mt-3.5 grid gap-3 ${m.projects.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {m.projects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[12px] border border-t-[3px] bg-white p-3.5"
                    style={{
                      borderColor: theme.borderTint,
                      borderTopColor: theme.secondary,
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-[14px] font-extrabold" style={{ color: theme.primary }}>
                        {p.name}
                        <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {p.year && <span className="text-[11px] font-bold text-slate-500">{p.year}</span>}
                    </div>
                    {p.role && (
                      <div className="mt-0.5 text-[12px] font-bold" style={{ color: theme.secondary }}>
                        {p.role}
                      </div>
                    )}
                    {p.description && (
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">{p.description}</p>
                    )}
                    {p.result && (
                      <p
                        className="mt-2 rounded-[7px] px-2.5 py-1 text-[11.5px] font-semibold"
                        style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                      >
                        {labels.resultPrefix} {p.result}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Activities & Leadership */}
          {m.activities.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-[7px]"
                  style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                >
                  <Users className="h-3.5 w-3.5" />
                </span>
                <h2
                  className={`text-[14.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.activities}
                </h2>
                <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.borderTint }} />
              </div>

              <div className="mt-3 space-y-2.5">
                {m.activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-[11px] border px-4 py-3"
                    style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.secondary }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[14px] font-extrabold" style={{ color: theme.primary }}>
                          {act.title}
                          <CvTrustPill level={act.trustLevel} show={showTrustBadges} language={language} />
                        </span>
                        {act.period && <span className="text-[11.5px] font-bold text-slate-500">{act.period}</span>}
                      </div>
                      {act.organization && (
                        <div className="text-[12.5px] font-semibold text-slate-600">{act.organization}</div>
                      )}
                      {act.description && (
                        <p className="mt-0.5 text-[12.5px] leading-snug text-slate-600">{act.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Bottom-Anchored Digital Verification QR Card */}
          {qrUrl && (
            <footer
              className="mt-auto flex items-center justify-between gap-4 rounded-[14px] border px-4 py-3"
              style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
            >
              <div className="min-w-0 flex-1">
                <div
                  className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em]"
                  style={{ color: theme.primary }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" style={{ color: theme.secondary }} />
                  <span>{isEn ? 'VERIFIED DIGITAL PORTFOLIO · CAREERID' : 'HỒ SƠ SỐ CÓ MINH CHỨNG · CAREERID'}</span>
                </div>
                <p className="mt-0.5 text-[12px] text-slate-700">
                  {qrLabel ||
                    (isEn
                      ? 'Scan QR to inspect project artifacts, credentials & third-party verifications.'
                      : 'Quét mã QR để xem minh chứng dự án, chứng nhận và xác nhận từ bên thứ ba.')}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] font-medium text-slate-500">
                  {qrUrl.replace(/^https?:\/\//, '')}
                </p>
              </div>
              {qrData && (
                <div
                  className="shrink-0 rounded-[10px] border bg-white p-1.5 shadow-sm"
                  style={{ borderColor: theme.borderTint }}
                >
                  <img src={qrData} alt="QR CareerID" className="h-[64px] w-[64px]" />
                </div>
              )}
            </footer>
          )}
        </div>
      </main>
    </div>
  );
};

/* ============================================================================
 * 2. PHONG CÁCH SÁNG TẠO — EDITORIAL STUDIO PORTFOLIO
 * ==========================================================================*/
export const EditorialPortfolioTemplate: React.FC<FlagshipTemplateProps> = ({
  data,
  colorTheme,
  language,
  fontPairing = 'editorial',
  density = 'balanced',
  showMonogram = true,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.terracotta;
  const labels = CV_LABELS[language];
  const isEn = language === 'en';
  const fonts = getFontClasses(fontPairing);
  const { personal } = data;
  const m = computeCvMetrics(data, language);
  const d = getDensityTokens(density, m.isConcise);
  const qrData = useQrDataUrl(qrUrl, theme.primary);
  const hasPortraitOrCrest = Boolean(personal.avatar) || showMonogram;

  return (
    <div
      className={`relative flex min-h-[1123px] w-[794px] flex-col overflow-hidden ${fonts.body}`}
      style={{ backgroundColor: theme.paperBg, color: '#1F2933' }}
    >
      {/* Full-Bleed Architectural Studio Banner */}
      <header
        className="relative overflow-hidden px-11 pt-9 pb-8"
        style={{ backgroundColor: theme.sidebarBg, color: theme.sidebarText }}
      >
        {/* Subtle studio geometric motif */}
        <svg
          aria-hidden="true"
          viewBox="0 0 794 210"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          preserveAspectRatio="none"
        >
          <polygon points="520,0 794,0 794,210 610,210" fill={theme.sidebarAccent} />
          <circle cx="720" cy="40" r="95" fill={theme.secondary} opacity="0.45" />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.sidebarAccent }} />
              <span>{isEn ? 'PORTFOLIO RESUME' : 'HỒ SƠ SÁNG TẠO · CAREERID'}</span>
            </div>

            <h1 className={`mt-3 text-[38px] font-extrabold leading-[1.06] tracking-tight text-white ${fonts.heading}`}>
              {personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN')}
            </h1>

            {hasText(personal.jobTitle) && (
              <div className="mt-2.5 inline-flex items-center rounded-[8px] px-3 py-1 text-[14.5px] font-bold text-white" style={{ backgroundColor: theme.secondary }}>
                {personal.jobTitle}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px]" style={{ color: theme.sidebarMuted }}>
              {hasText(personal.email) && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" style={{ color: theme.sidebarAccent }} />
                  <span className="text-white/95">{personal.email}</span>
                </span>
              )}
              {hasText(personal.phone) && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" style={{ color: theme.sidebarAccent }} />
                  <span className="text-white/95">{personal.phone}</span>
                </span>
              )}
              {hasText(personal.location) && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" style={{ color: theme.sidebarAccent }} />
                  <span className="text-white/95">{personal.location}</span>
                </span>
              )}
              {hasText(personal.website) && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" style={{ color: theme.sidebarAccent }} />
                  <span className="text-white/95">{personal.website}</span>
                </span>
              )}
            </div>
          </div>

          {hasPortraitOrCrest && (
            <div className="shrink-0">
              {personal.avatar ? (
                <img
                  src={personal.avatar}
                  alt={personal.fullName}
                  className="h-[118px] w-[118px] rounded-[22px] object-cover border-[4px] border-white/90 shadow-xl"
                />
              ) : (
                <div
                  className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-[22px] border-[2.5px] bg-white/10 shadow-xl"
                  style={{ borderColor: `${theme.sidebarAccent}88` }}
                >
                  <span className={`text-[36px] font-extrabold leading-none text-white ${fonts.heading}`}>
                    {getInitials(personal.fullName)}
                  </span>
                  <span
                    className="mt-2 h-[3px] w-8 rounded-full"
                    style={{ backgroundColor: theme.sidebarAccent }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Editorial Pull-Quote Summary */}
      {hasText(personal.summary) && (
        <div
          className="relative border-b px-11 py-5"
          style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-7 top-1 font-serif text-[52px] leading-none opacity-25"
            style={{ color: theme.secondary }}
          >
            “
          </span>
          <p className={`relative pl-6 ${d.bodyText} ${fonts.quote}`} style={{ color: theme.primary }}>
            {personal.summary}
          </p>
        </div>
      )}

      {/* Asymmetric 2-Column Magazine Body */}
      <div className="grid flex-1 grid-cols-[1.52fr_0.98fr] gap-7 px-11 py-7">
        {/* Left Main Editorial Flow */}
        <div className={d.sectionGap}>
          {/* Experience Cards */}
          {m.exps.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span className="h-[18px] w-[5px] rounded-full" style={{ backgroundColor: theme.secondary }} />
                <h2
                  className={`text-[15.5px] font-extrabold uppercase tracking-[0.1em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.experienceLong}
                </h2>
              </div>

              <div className="mt-3.5 space-y-3.5">
                {m.exps.map((exp) => {
                  const range = exp.startYear
                    ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}`
                    : '';
                  const bullets = cleanBullets(exp.bullets);
                  return (
                    <article
                      key={exp.id}
                      className="rounded-[14px] border border-l-[4px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
                      style={{
                        borderColor: theme.borderTint,
                        borderLeftColor: theme.secondary,
                      }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[15.5px] font-extrabold" style={{ color: theme.primary }}>
                            {exp.company || exp.position}
                            <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                          </h3>
                          {hasText(exp.position) && hasText(exp.company) && (
                            <p className="text-[13.5px] font-bold" style={{ color: theme.secondary }}>
                              {exp.position}
                            </p>
                          )}
                        </div>
                        {range && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            style={{ backgroundColor: theme.surfaceTint, color: theme.primary }}
                          >
                            {range}
                          </span>
                        )}
                      </div>
                      {bullets.length > 0 && (
                        <ul className={`mt-2.5 space-y-1.5 ${d.bodyText} text-[#2D3A40]`}>
                          {bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span
                                className="mt-[8px] h-[5px] w-[5px] shrink-0 rounded-full"
                                style={{ backgroundColor: theme.secondary }}
                              />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Featured Projects Grid */}
          {m.projects.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span className="h-[18px] w-[5px] rounded-full" style={{ backgroundColor: theme.secondary }} />
                <h2
                  className={`text-[15.5px] font-extrabold uppercase tracking-[0.1em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.projects}
                </h2>
              </div>
              <div className="mt-3.5 space-y-3">
                {m.projects.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[13px] border p-4"
                    style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[14.5px] font-extrabold" style={{ color: theme.primary }}>
                        {p.name}
                        <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                      </span>
                      {p.year && <span className="text-[11px] font-bold text-slate-500">{p.year}</span>}
                    </div>
                    {p.role && (
                      <div className="text-[12.5px] font-bold" style={{ color: theme.secondary }}>
                        {p.role}
                      </div>
                    )}
                    {p.description && <p className="mt-1.5 text-[13px] text-slate-700">{p.description}</p>}
                    {p.result && (
                      <div className="mt-2 text-[12px] font-bold" style={{ color: theme.primary }}>
                        ✦ {p.result}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Activities Highlight Card */}
          {m.activities.length > 0 && (
            <section>
              <div className="flex items-center gap-2.5">
                <span className="h-[18px] w-[5px] rounded-full" style={{ backgroundColor: theme.secondary }} />
                <h2
                  className={`text-[15.5px] font-extrabold uppercase tracking-[0.1em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.activities}
                </h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {m.activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-[13px] border bg-white px-4 py-3"
                    style={{ borderColor: theme.borderTint }}
                  >
                    <Users className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.secondary }} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-extrabold" style={{ color: theme.primary }}>
                        {act.title}
                        <CvTrustPill level={act.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {act.organization && <div className="text-[12.5px] text-slate-600">{act.organization}</div>}
                      {act.description && <p className="mt-0.5 text-[12.5px] text-slate-600">{act.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Editorial Sidebar Cards */}
        <aside className="space-y-5">
          {/* Academic Journey Card */}
          {m.edus.length > 0 && (
            <section
              className="rounded-[15px] border p-4"
              style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
            >
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4" style={{ color: theme.secondary }} />
                <h2
                  className={`text-[13.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {labels.education}
                </h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {m.edus.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="rounded-[10px] border bg-white px-3.5 py-2.5"
                    style={{ borderColor: theme.borderTint }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: theme.primary }}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[13.5px] font-extrabold" style={{ color: theme.primary }}>
                        {edu.degree}
                      </span>
                    </div>
                    {hasText(edu.school) && (
                      <div className="mt-1 pl-7 text-[12px] font-medium text-slate-600">{edu.school}</div>
                    )}
                    {(edu.startYear || edu.endYear) && (
                      <div className="mt-0.5 pl-7 text-[11px] font-bold" style={{ color: theme.secondary }}>
                        {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Core Skills Matrix Card */}
          {m.skills.length > 0 && (
            <section className="rounded-[15px] border bg-white p-4" style={{ borderColor: theme.borderTint }}>
              <h2
                className={`text-[13.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.skills}
              </h2>
              <div className="mt-3 space-y-2.5">
                {m.skills.map((sk, idx) => {
                  const pct = defaultSkillPercent(idx, sk.level);
                  return (
                    <div key={sk.id}>
                      <div className="flex items-center justify-between text-[12.5px] font-bold" style={{ color: theme.primary }}>
                        <span>{sk.name}</span>
                        <span className="text-[11px] font-bold text-slate-400">{pct}%</span>
                      </div>
                      <div className="mt-1 h-[5px] w-full overflow-hidden rounded-full" style={{ backgroundColor: theme.surfaceTint }}>
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: theme.secondary }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Certificates & Awards Trophy Card */}
          {(m.certificates.length > 0 || m.awards.length > 0) && (
            <section
              className="rounded-[15px] border border-t-[3px] bg-white p-4"
              style={{ borderColor: theme.borderTint, borderTopColor: theme.secondary }}
            >
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4" style={{ color: theme.secondary }} />
                <h2
                  className={`text-[13.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                  style={{ color: theme.primary }}
                >
                  {m.certificates.length > 0 ? labels.certificates : labels.awards}
                </h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {m.certificates.map((c) => (
                  <div key={c.id} className="text-[13px]">
                    <div className="font-extrabold" style={{ color: theme.primary }}>
                      {c.name}
                    </div>
                    {(c.issuer || c.year) && (
                      <div className="text-[11.5px] text-slate-500">
                        {[c.issuer, c.year].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
                {m.awards.map((aw) => (
                  <div key={aw.id} className="text-[13px]">
                    <div className="font-extrabold" style={{ color: theme.primary }}>
                      {aw.title}
                    </div>
                    {(aw.issuer || aw.year) && (
                      <div className="text-[11.5px] text-slate-500">
                        {[aw.issuer, aw.year].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Hobbies */}
          {m.hobbies.length > 0 && (
            <section className="rounded-[15px] border bg-white p-4" style={{ borderColor: theme.borderTint }}>
              <h2
                className={`text-[13.5px] font-extrabold uppercase tracking-[0.12em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.hobbies}
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.hobbies.map((h) => (
                  <span
                    key={h.id}
                    className="rounded-full border px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{
                      backgroundColor: theme.surfaceTint,
                      borderColor: theme.borderTint,
                      color: theme.primary,
                    }}
                  >
                    {h.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* Full-Width Bottom Digital Verification Band */}
      {qrUrl && (
        <footer
          className="mt-auto flex items-center justify-between gap-4 border-t px-11 py-4"
          style={{ backgroundColor: theme.surfaceTint, borderColor: theme.borderTint }}
        >
          <div className="min-w-0 flex-1">
            <div
              className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em]"
              style={{ color: theme.primary }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" style={{ color: theme.secondary }} />
              <span>{isEn ? 'CAREERID VERIFIED PORTFOLIO' : 'HỒ SƠ SỐ CÓ MINH CHỨNG · CAREERID'}</span>
            </div>
            <p className="mt-0.5 text-[12.5px] text-slate-700">
              {qrLabel ||
                (isEn
                  ? 'Scan QR code to inspect verified portfolio projects & endorsements.'
                  : 'Quét mã QR để xem minh chứng dự án, chứng nhận và xác nhận từ bên thứ ba.')}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
              {qrUrl.replace(/^https?:\/\//, '')}
            </p>
          </div>
          {qrData && (
            <div
              className="shrink-0 rounded-[10px] border bg-white p-1.5 shadow-sm"
              style={{ borderColor: theme.borderTint }}
            >
              <img src={qrData} alt="QR CareerID" className="h-[66px] w-[66px]" />
            </div>
          )}
        </footer>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. PHONG CÁCH QUỐC TẾ ATS — HARVARD / BIG TECH ARCHITECTURAL MINIMAL
 * ==========================================================================*/
export const InternationalAtsTemplate: React.FC<FlagshipTemplateProps> = ({
  data,
  colorTheme,
  language,
  fontPairing = 'classic',
  density = 'balanced',
  showMonogram = false,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.slate;
  const labels = CV_LABELS[language];
  const isEn = language === 'en';
  const fonts = getFontClasses(fontPairing);
  const { personal } = data;
  const m = computeCvMetrics(data, language);
  const d = getDensityTokens(density, m.isConcise);
  const qrData = useQrDataUrl(qrUrl, theme.primary);

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.website,
  ].filter((v): v is string => hasText(v));

  return (
    <div
      className={`relative flex min-h-[1123px] w-[794px] flex-col bg-white px-12 py-10 text-[#111827] ${fonts.body}`}
    >
      {/* Architectural Top Double-Rule */}
      <div className="mb-6">
        <div className="h-[4px] w-full" style={{ backgroundColor: theme.primary }} />
        <div className="mt-[2px] h-[1px] w-full opacity-40" style={{ backgroundColor: theme.secondary }} />
      </div>

      {/* Crisp Executive Masthead */}
      <header className="flex items-center justify-between gap-6 border-b pb-5" style={{ borderColor: '#E2E8F0' }}>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[35px] font-bold leading-[1.08] tracking-[0.02em] ${fonts.heading}`}
            style={{ color: theme.primary }}
          >
            {personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN')}
          </h1>
          {hasText(personal.jobTitle) && (
            <p
              className="mt-1.5 text-[14.5px] font-bold uppercase tracking-[0.14em]"
              style={{ color: theme.secondary }}
            >
              {personal.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-slate-600">
              {contactItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-slate-300">|</span>}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {(personal.avatar || showMonogram) && (
          <div className="shrink-0">
            {personal.avatar ? (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[84px] w-[84px] rounded-[12px] object-cover border"
                style={{ borderColor: theme.borderTint }}
              />
            ) : (
              <div
                className="flex h-[76px] w-[76px] items-center justify-center rounded-[12px] border-2"
                style={{
                  borderColor: theme.primary,
                  backgroundColor: theme.surfaceTint,
                  color: theme.primary,
                }}
              >
                <span className={`text-[26px] font-bold tracking-tight ${fonts.heading}`}>
                  {getInitials(personal.fullName)}
                </span>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Single-Column ATS Architectural Flow */}
      <div className={`mt-6 flex flex-1 flex-col ${d.sectionGap}`}>
        {/* Summary */}
        {hasText(personal.summary) && (
          <section>
            <div className="flex items-center gap-3">
              <h2
                className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {isEn ? 'EXECUTIVE SUMMARY' : 'TÓM TẮT NGHỀ NGHIỆP'}
              </h2>
              <div className="h-[1px] flex-1 bg-slate-200" />
            </div>
            <p className={`mt-2.5 ${d.bodyText} text-slate-700`}>{personal.summary}</p>
          </section>
        )}

        {/* Experience */}
        {m.exps.length > 0 && (
          <section>
            <div className="flex items-center gap-3">
              <h2
                className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.experienceLong}
              </h2>
              <div className="relative h-[1.5px] flex-1 bg-slate-200">
                <span className="absolute left-0 top-0 h-[1.5px] w-10" style={{ backgroundColor: theme.secondary }} />
              </div>
            </div>

            <div className="mt-3.5 space-y-4">
              {m.exps.map((exp) => {
                const range = exp.startYear
                  ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}`
                  : '';
                const bullets = cleanBullets(exp.bullets);
                return (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="text-[15.5px] font-bold text-slate-900">
                        <span>{exp.company || exp.position}</span>
                        {hasText(exp.position) && hasText(exp.company) && (
                          <span className="font-semibold italic" style={{ color: theme.secondary }}>
                            {' '}— {exp.position}
                          </span>
                        )}
                        <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {range && (
                        <span className="shrink-0 text-[12.5px] font-bold tabular-nums text-slate-500">
                          {range}
                        </span>
                      )}
                    </div>
                    {bullets.length > 0 && (
                      <ul className={`mt-2 space-y-1.5 pl-4 ${d.bodyText} text-slate-700`}>
                        {bullets.map((b, i) => (
                          <li key={i} className="list-disc marker:text-slate-400">
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Education */}
        {m.edus.length > 0 && (
          <section>
            <div className="flex items-center gap-3">
              <h2
                className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.education}
              </h2>
              <div className="relative h-[1.5px] flex-1 bg-slate-200">
                <span className="absolute left-0 top-0 h-[1.5px] w-10" style={{ backgroundColor: theme.secondary }} />
              </div>
            </div>

            {m.edusAreCompact ? (
              <div
                className={`mt-3 grid divide-x border rounded-[8px] ${
                  m.edus.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
                style={{ borderColor: '#E2E8F0' }}
              >
                {m.edus.map((edu, idx) => (
                  <div key={edu.id} className="px-4 py-3">
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      {isEn ? `DEGREE 0${idx + 1}` : `BẬC ĐÀO TẠO 0${idx + 1}`}
                    </div>
                    <div className="mt-1 text-[14.5px] font-bold" style={{ color: theme.primary }}>
                      {edu.degree}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {m.edus.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-4">
                    <div>
                      <span className="text-[14.5px] font-bold text-slate-900">{edu.degree}</span>
                      {hasText(edu.school) && (
                        <span className="text-[13.5px] text-slate-600"> · {edu.school}</span>
                      )}
                    </div>
                    {(edu.startYear || edu.endYear) && (
                      <span className="shrink-0 text-[12.5px] font-semibold text-slate-500">
                        {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Projects */}
        {m.projects.length > 0 && (
          <section>
            <div className="flex items-center gap-3">
              <h2
                className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.projectsLong}
              </h2>
              <div className="relative h-[1.5px] flex-1 bg-slate-200">
                <span className="absolute left-0 top-0 h-[1.5px] w-10" style={{ backgroundColor: theme.secondary }} />
              </div>
            </div>
            <div className="mt-3 space-y-2.5">
              {m.projects.slice(0, 4).map((p) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="text-[14.5px] font-bold text-slate-900">
                      {p.name}
                      {p.role && <span className="font-normal italic text-slate-600"> — {p.role}</span>}
                      <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                    </div>
                    {p.year && <span className="text-[12px] font-semibold text-slate-500">{p.year}</span>}
                  </div>
                  {p.description && <p className={`mt-1 ${d.bodyText} text-slate-700`}>{p.description}</p>}
                  {p.result && (
                    <p className="mt-0.5 text-[13px] font-semibold" style={{ color: theme.primary }}>
                      {labels.resultPrefix} {p.result}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills Matrix */}
        {m.skills.length > 0 && (
          <section>
            <div className="flex items-center gap-3">
              <h2
                className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                style={{ color: theme.primary }}
              >
                {labels.skills}
              </h2>
              <div className="relative h-[1.5px] flex-1 bg-slate-200">
                <span className="absolute left-0 top-0 h-[1.5px] w-10" style={{ backgroundColor: theme.secondary }} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {m.skills.map((sk) => (
                <span
                  key={sk.id}
                  className="rounded-[6px] border px-3 py-1 text-[13px] font-semibold"
                  style={{
                    backgroundColor: theme.surfaceTint,
                    borderColor: theme.borderTint,
                    color: theme.primary,
                  }}
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Activities & Certificates Balanced 2-Column Bottom Grid */}
        {(m.activities.length > 0 || m.certificates.length > 0 || m.awards.length > 0) && (
          <div
            className={`grid gap-8 ${
              m.activities.length > 0 && (m.certificates.length > 0 || m.awards.length > 0)
                ? 'grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {m.activities.length > 0 && (
              <section>
                <div className="flex items-center gap-3">
                  <h2
                    className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                    style={{ color: theme.primary }}
                  >
                    {labels.activities}
                  </h2>
                  <div className="h-[1px] flex-1 bg-slate-200" />
                </div>
                <div className="mt-2.5 space-y-2">
                  {m.activities.map((act) => (
                    <div key={act.id} className="text-[13.5px]">
                      <div className="font-bold text-slate-900">
                        {act.title}
                        <CvTrustPill level={act.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {(act.organization || act.period) && (
                        <div className="text-[12px] text-slate-500">
                          {[act.organization, act.period].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      {act.description && <p className="mt-0.5 text-[12.5px] text-slate-600">{act.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(m.certificates.length > 0 || m.awards.length > 0) && (
              <section>
                <div className="flex items-center gap-3">
                  <h2
                    className={`text-[12.5px] font-extrabold uppercase tracking-[0.16em] ${fonts.heading}`}
                    style={{ color: theme.primary }}
                  >
                    {m.certificates.length > 0 ? labels.certificates : labels.awards}
                  </h2>
                  <div className="h-[1px] flex-1 bg-slate-200" />
                </div>
                <div className="mt-2.5 space-y-2">
                  {m.certificates.map((c) => (
                    <div key={c.id} className="text-[13.5px]">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      {(c.issuer || c.year) && (
                        <div className="text-[12px] text-slate-500">
                          {[c.issuer, c.year].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                  {m.awards.map((aw) => (
                    <div key={aw.id} className="text-[13.5px]">
                      <div className="font-bold text-slate-900">{aw.title}</div>
                      {(aw.issuer || aw.year) && (
                        <div className="text-[12px] text-slate-500">
                          {[aw.issuer, aw.year].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Minimalist Executive QR Footer */}
        {qrUrl && (
          <footer
            className="mt-auto flex items-center justify-between gap-4 border-t pt-4"
            style={{ borderColor: '#E2E8F0' }}
          >
            <div className="min-w-0 flex-1">
              <div
                className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: theme.primary }}
              >
                {isEn ? 'DIGITAL VERIFICATION · CAREERID' : 'XÁC MINH HỒ SƠ SỐ · CAREERID'}
              </div>
              <p className="mt-0.5 text-[12px] text-slate-600">
                {qrLabel ||
                  (isEn
                    ? 'Scan QR code or visit link to verify evidence & endorsements.'
                    : 'Quét mã QR hoặc truy cập liên kết để đối chiếu minh chứng và xác nhận.')}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                {qrUrl.replace(/^https?:\/\//, '')}
              </p>
            </div>
            {qrData && (
              <img
                src={qrData}
                alt="QR CareerID"
                className="h-[62px] w-[62px] shrink-0 rounded-[6px] border border-slate-200 p-1"
              />
            )}
          </footer>
        )}
      </div>
    </div>
  );
};
