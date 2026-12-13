import React from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Camera,
  Globe,
  GraduationCap,
  Languages,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Phone,
  Sprout,
  Users,
  Award,
} from 'lucide-react';
import { ASSETS } from '@/assets';
import type { ColorTheme, CvData, CvLanguage } from '@/types/cv';
import {
  cleanBullets,
  CvAvatar,
  CvExtraSections,
  CvQrFooter,
  CvTrustPill,
  hasText,
} from './CvHelpers';
import { COLOR_THEMES, CV_LABELS } from './themes';

export type HanhTrinhVariant =
  | 'standard'
  | 'preview-rich'
  | 'home-book'
  | 'detail-page'
  | 'preview-sheet'
  | 'home-card'
  | 'draft-lilac'
  | 'mobile-book'
  | 'blog-sample';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  variant?: HanhTrinhVariant;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

function SkillIcon({ name }: { name?: string }) {
  const cls = 'h-[13px] w-[13px] shrink-0 text-[#0F6E57]';
  switch (name) {
    case 'map-pin':
      return <MapPin className={cls} />;
    case 'book-open':
      return <BookOpen className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'message':
      return <MessageCircle className={cls} />;
    case 'bar-chart':
      return <BarChart3 className={cls} />;
    case 'languages':
      return <Languages className={cls} />;
    default:
      return null;
  }
}

function HobbyIcon({ name }: { name: string }) {
  const cls = 'h-[22px] w-[22px] text-[#0A640D]';
  switch (name) {
    case 'camera':
      return <Camera className={cls} strokeWidth={1.7} />;
    case 'map':
      return <Map className={cls} strokeWidth={1.7} />;
    case 'sprout':
      return <Sprout className={cls} strokeWidth={1.7} />;
    default:
      return <Sprout className={cls} strokeWidth={1.7} />;
  }
}

function renderBulletText(text: string, highlight?: string) {
  if (!highlight || !text.includes(highlight)) return text;
  const idx = text.indexOf(highlight);
  return (
    <>
      {text.slice(0, idx)}
      <span className="rounded bg-[#FFF176] px-1 font-semibold text-ink">{highlight}</span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

export const HanhTrinhTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  variant = 'standard',
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.mint;
  const labels = CV_LABELS[language];
  const {
    personal,
    experiences,
    education,
    skills,
    projects,
    activities,
    certificates,
    awards,
    hobbies,
    gallery,
  } = data;

  // PREVIEW SHEET (PC/06) — trang CV trong khung xem trước, đo từ ảnh mẫu, khung gốc 610×705px
  if (variant === 'preview-sheet') {
    const exp = experiences[0];
    const ed = education[0];
    const projs = projects.filter((p) => hasText(p.name)).slice(0, 2);
    const sk = skills.filter((s) => hasText(s.name)).slice(0, 5);
    const cert = certificates.find((c) => hasText(c.name));
    const hob = hobbies.filter((h) => hasText(h.name)).slice(0, 3);
    const mintFamily = colorTheme === 'mint' || colorTheme === 'emerald';
    const green = mintFamily ? '#0B6E14' : theme.heading;
    const topTint = mintFamily ? '#BFEBC0' : theme.waveBottom;
    const Heading = ({ children, className, lineWidth }: { children: React.ReactNode; className: string; lineWidth?: string }) => (
      <div className={`absolute ${className}`}>
        <h3 className="text-[18.5px] font-extrabold uppercase leading-[24px] tracking-[-0.2px]" style={{ color: green }}>{children}</h3>
        <div className="mt-[2px] h-[1.5px]" style={{ backgroundColor: mintFamily ? '#9FCFA3' : theme.line, width: lineWidth ?? '100%' }} />
      </div>
    );
    return (
      <div className="relative h-[705px] w-full overflow-hidden bg-white font-sans text-[#1F2A28]">
        <svg className="absolute right-0 top-0 h-[125px] w-[420px]" viewBox="0 0 420 125" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H420 V122 C360 112 300 70 230 50 C160 30 60 22 0 0 Z" fill={topTint} opacity="0.55" />
          <path d="M120 0 H420 V96 C370 70 330 40 260 26 C200 14 160 8 120 0 Z" fill={topTint} opacity="0.55" />
        </svg>
        <svg className="absolute bottom-0 right-0 h-[40px] w-[110px]" viewBox="0 0 110 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 C30 20 70 6 110 0 V40 Z" fill="#D9BFF7" opacity="0.8" />
        </svg>

        {personal.avatar && (
          <img src={personal.avatar} alt={personal.fullName} className="absolute left-[15px] top-[15px] h-[187px] w-[172px] rounded-[22px] object-cover" />
        )}
        <h2 className="absolute left-[203px] top-[38px] text-[45px] font-extrabold uppercase leading-[1.1] tracking-[-0.5px]" style={{ color: green }}>
          {personal.fullName}
        </h2>
        <p className="absolute left-[204px] top-[92px] text-[20px] font-semibold leading-[26px]" style={{ color: theme.roleColor }}>
          {personal.jobTitle}
        </p>
        <div className="absolute left-[211px] top-[136px] space-y-[11px] text-[14.2px] leading-[19px] text-[#1F2A28]">
          {personal.email && (
            <div className="flex items-center gap-[15px]"><Mail className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} /><span>{personal.email}</span></div>
          )}
          {personal.website && (
            <div className="flex items-center gap-[15px]"><Globe className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} /><span>{personal.website}</span></div>
          )}
        </div>

        {exp && (
          <>
            <Heading className="left-[30px] top-[220px] w-[310px]">{language === 'vi' ? 'Kinh nghiệm làm việc' : labels.experience}</Heading>
            <div className="absolute left-[38.5px] top-[270px] h-[100px] w-[1.5px]" style={{ backgroundColor: '#1F2A28', opacity: 0.55 }} />
            <span className="absolute left-[35px] top-[264px] h-[8px] w-[8px] rounded-full" style={{ backgroundColor: theme.dot }} />
            <div className="absolute left-[67px] top-[257px] w-[290px]">
              <div className="text-[14.2px] font-bold leading-[19px] text-[#14201E]">
                {exp.company} <span className="mx-[3px]">·</span> {exp.startYear}–{exp.current ? labels.present : exp.endYear}
              </div>
              <div className="mt-[1px] text-[12.6px] leading-[17px] text-[#1F2A28]">{exp.position}</div>
              <ul className="mt-[4px] text-[11px] leading-[16px] tracking-[-0.1px] text-[#1F2A28]">
                {cleanBullets(exp.bullets).slice(0, 3).map((b, i) => (
                  <li key={i} className="relative pl-[21px]">
                    <span className="absolute left-[6px] top-[5.5px] h-[5.5px] w-[5.5px] rounded-full" style={{ backgroundColor: theme.dot }} />
                    <span className="line-clamp-2">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {ed && (
          <>
            <Heading className="left-[30px] top-[399px] w-[310px]">{labels.education}</Heading>
            <div className="absolute left-[38.5px] top-[440px] h-[42px] w-[1.5px]" style={{ backgroundColor: '#1F2A28', opacity: 0.55 }} />
            <span className="absolute left-[35px] top-[440px] h-[8px] w-[8px] rounded-full" style={{ backgroundColor: '#1F2A28' }} />
            <div className="absolute left-[67px] top-[434px] w-[300px]">
              <div className="text-[13.4px] font-bold leading-[19px] text-[#14201E]">{ed.degree}</div>
              <div className="mt-[1px] text-[11.2px] leading-[17px] text-[#1F2A28]">
                {ed.school} <span className="mx-[3px]">·</span> {ed.startYear}–{ed.endYear}
              </div>
            </div>
          </>
        )}
        <img src={ASSETS.lineArtBuilding} alt="" className="pointer-events-none absolute left-[262px] top-[468px] w-[100px] opacity-90" />

        {gallery?.[0] && (
          <div className="absolute left-[12px] top-[516px] h-[172px] w-[350px] bg-white p-[5px] shadow-[0_4px_14px_rgba(0,0,0,0.18)]">
            <img src={gallery[0]} alt="" className="h-full w-full object-cover" />
          </div>
        )}
        {projs[0]?.image && (
          <div className="absolute left-[190px] top-[536px] h-[150px] w-[172px] -rotate-[3deg] bg-white p-[4px] shadow-[0_6px_16px_rgba(0,0,0,0.22)]">
            <img src={projs[0].image} alt="" className="h-full w-full object-cover" />
          </div>
        )}

        {sk.length > 0 && (
          <>
            <Heading className="left-[374px] top-[216px] w-[210px]">{labels.skills}</Heading>
            <div className="absolute left-[374px] top-[251px] flex max-h-[78px] w-[228px] flex-wrap gap-x-[7px] gap-y-[6px] overflow-hidden">
              {sk.map((s) => (
                <span key={s.id} className="flex h-[22px] items-center rounded-[11px] border px-[9px] text-[10px] leading-none text-[#1F2A28]" style={{ borderColor: '#E3E0D8', backgroundColor: '#F7F5F0' }}>
                  {s.name}
                </span>
              ))}
            </div>
          </>
        )}

        {projs.length > 0 && (
          <>
            <Heading className="left-[374px] top-[347px] w-[220px]">{language === 'vi' ? 'Dự án tiêu biểu' : labels.projects}</Heading>
            {projs.map((p, i) => (
              <div key={p.id} className="absolute left-[375px] w-[232px]" style={{ top: 382 + i * 70 }}>
                {p.image && <img src={p.image} alt={p.name} className="absolute left-0 top-0 h-[60px] w-[90px] object-cover" />}
                <div className="ml-[101px]">
                  <div className="text-[11px] font-bold leading-[15px] text-[#14201E]">{p.name}</div>
                  <p className="line-clamp-3 text-[10px] leading-[14px] text-[#1F2A28]">{p.description}</p>
                </div>
              </div>
            ))}
          </>
        )}

        {cert && (
          <>
            <Heading className="left-[375px] top-[524px] w-[220px]">{labels.certificates}</Heading>
            <Award className="absolute left-[382px] top-[557px] h-[22px] w-[22px] text-[#1F2A28]" strokeWidth={1.4} />
            <div className="absolute left-[418px] top-[554px] w-[185px]">
              <div className="text-[11px] font-bold leading-[15px] text-[#14201E]">{cert.name}</div>
              <div className="text-[10px] leading-[15px] text-[#1F2A28]">{[cert.issuer, cert.year].filter(Boolean).join(' · ')}</div>
            </div>
          </>
        )}

        {hob.length > 0 && (
          <>
            <Heading className="left-[375px] top-[592px] w-[220px]">{labels.hobbies}</Heading>
            <div className="absolute left-[372px] top-[622px] grid w-[228px] grid-cols-3 text-center">
              {hob.map((h) => (
                <div key={h.id} className="flex flex-col items-center">
                  <span className="scale-[0.8]"><HobbyIcon name={h.icon} /></span>
                  <span className="mt-[1px] text-[10px] leading-[13px] text-[#1F2A28]">{h.name}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // 1. HOME CARD (PC/01 bottom card 1 — full left vertical photo!)
  if (variant === 'home-card') {
    return (
      <div className="relative flex h-full w-full overflow-hidden bg-white text-[#1E2B2A] font-sans">
        <div className="w-[34%] shrink-0 overflow-hidden bg-[#E7F5F0]">
          <img
            src={personal.avatar || ASSETS.ngaHoFullLeft}
            alt={personal.fullName}
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="relative flex-1 px-8 py-9">
          <div className="text-[40px] font-extrabold leading-tight tracking-tight text-[#0E2121]">
            {personal.fullName}
          </div>
          <div className="mt-1 text-[22px] font-semibold text-[#EB530D]">{personal.jobTitle}</div>
          <div className="mt-4 space-y-1.5 text-[16px] text-[#2F3B39]">
            {personal.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0E2121]" />
                <span>{personal.email}</span>
              </div>
            )}
            {personal.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#0E2121]" />
                <span>{personal.website}</span>
              </div>
            )}
            {personal.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0E2121]" />
                <span>{personal.location}</span>
              </div>
            )}
          </div>

          <img
            src={ASSETS.lineArtBuilding}
            alt=""
            className="pointer-events-none absolute right-2 top-[135px] w-[150px] opacity-80"
          />

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[22px] font-extrabold tracking-wide text-[#08362A]">
                {labels.experience}
              </h3>
              <div className="h-[2px] flex-1 bg-[#5FD3B8]" />
            </div>
            {experiences.slice(0, 1).map((exp) => (
              <div key={exp.id} className="mt-3.5 pl-4 border-l-2 border-[#F4C4A8]">
                <div className="relative text-[19px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#EB530D]" />
                  {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                </div>
                <ul className="mt-2 space-y-2 text-[16px] leading-snug text-[#2F3B39]">
                  {exp.bullets.slice(0, 3).map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[22px] font-extrabold tracking-wide text-[#08362A]">
                {labels.education}
              </h3>
              <div className="h-[2px] flex-1 bg-[#5FD3B8]" />
            </div>
            {education.slice(0, 1).map((ed) => (
              <div key={ed.id} className="mt-3 pl-4">
                <div className="relative text-[19px] font-bold text-[#0E2121]">
                  <span className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full bg-[#EB530D]" />
                  {ed.degree}
                </div>
                <div className="mt-1 text-[16px] text-[#2F3B39]">
                  {ed.school} · {ed.startYear}–{ed.endYear}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 1b. TRANG CHI TIẾT MẪU (PC/03) — đo trực tiếp từ ảnh mẫu, khung gốc 535×790px
  if (variant === 'detail-page') {
    const exp = experiences[0];
    const ed = education[0];
    const proj = projects[0];
    const sk = skills.slice(0, 6);
    return (
      <div
        className="relative h-[790px] w-full overflow-hidden font-sans text-[#1F2A28]"
        style={{ background: '#FDFAF4' }}
      >
        <svg className="absolute inset-x-0 top-0 h-[40px] w-full" viewBox="0 0 535 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H535 V36 C470 30 420 6 330 10 C250 14 190 22 120 14 C70 9 30 6 0 10 Z" fill={theme.waveBottom} opacity="0.75" />
        </svg>
        <svg className="absolute inset-x-0 bottom-0 h-[34px] w-full" viewBox="0 0 535 34" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 14 C90 30 200 4 320 12 C410 18 470 30 535 20 V34 H0 Z" fill={theme.waveBottom} opacity="0.8" />
        </svg>

        {personal.avatar && (
          <img src={personal.avatar} alt={personal.fullName} className="absolute left-[17px] top-[30px] h-[127px] w-[118px] rounded-[14px] object-cover" />
        )}
        <h2 className="absolute left-[150px] top-[43px] text-[34px] font-extrabold leading-[1.1] tracking-[-0.3px]" style={{ color: theme.heading }}>
          {personal.fullName}
        </h2>
        <p className="absolute left-[151px] top-[86px] text-[14.2px] font-medium leading-[1.2]" style={{ color: theme.roleColor }}>
          {personal.jobTitle}
        </p>
        <div className="absolute left-[150px] top-[110px] h-[1.5px] w-[176px]" style={{ backgroundColor: theme.line }} />
        <div className="absolute left-[363px] top-[56px] space-y-[8px] text-[11.4px] leading-[16px] text-[#1F2A28]">
          {personal.email && (
            <div className="flex items-center gap-[7px]"><Mail className="h-[14px] w-[14px] shrink-0" strokeWidth={1.8} /><span>{personal.email}</span></div>
          )}
          {personal.website && (
            <div className="flex items-center gap-[7px]"><Globe className="h-[14px] w-[14px] shrink-0" strokeWidth={1.8} /><span>{personal.website}</span></div>
          )}
          {personal.location && (
            <div className="flex items-center gap-[7px]"><MapPin className="h-[14px] w-[14px] shrink-0" strokeWidth={1.8} /><span>{personal.location}</span></div>
          )}
        </div>

        {exp && (
          <>
            <div className="absolute left-[22px] top-[172px] flex w-[491px] items-center gap-[12px]">
              <h3 className="shrink-0 text-[19px] font-extrabold leading-[22px]" style={{ color: theme.heading }}>{labels.experience}</h3>
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            <div className="absolute left-[41px] top-[200px] h-[176px] w-[2px]" style={{ backgroundColor: theme.dot, opacity: 0.85 }} />
            <span className="absolute left-[38px] top-[207px] h-[8px] w-[8px] rounded-full" style={{ backgroundColor: theme.dot }} />
            <div className="absolute left-[67px] top-[201px] w-[440px]">
              <div className="text-[15px] font-bold leading-[20px] text-[#14201E]">
                {exp.company} <span className="mx-[3px]">·</span> {exp.startYear}–{exp.current ? labels.present : exp.endYear}
              </div>
              <div className="text-[13.4px] leading-[18px] text-[#1F2A28]">{exp.position}</div>
              <ul className="mt-[3px] w-[405px] space-y-[1px] text-[12.2px] tracking-[-0.1px] leading-[18.2px] text-[#1F2A28]">
                {cleanBullets(exp.bullets).slice(0, 4).map((b, i) => (
                  <li key={i} className="relative pl-[20px]">
                    <span className="absolute left-[6px] top-[6px] h-[6.5px] w-[6.5px] rounded-full" style={{ backgroundColor: theme.dot }} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {ed && (
          <>
            <div className="absolute left-[22px] top-[384px] flex w-[360px] items-center gap-[12px]">
              <h3 className="shrink-0 text-[19px] font-extrabold leading-[22px]" style={{ color: theme.heading }}>{labels.education}</h3>
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            <div className="absolute left-[41px] top-[410px] h-[52px] w-[2px]" style={{ backgroundColor: theme.dot, opacity: 0.85 }} />
            <span className="absolute left-[38px] top-[413px] h-[8px] w-[8px] rounded-full" style={{ backgroundColor: theme.dot }} />
            <div className="absolute left-[67px] top-[410px] w-[320px]">
              <div className="text-[15.5px] font-bold leading-[20px] text-[#14201E]">{ed.degree}</div>
              <div className="text-[12.6px] leading-[20px] text-[#1F2A28]">
                {ed.school} <span className="mx-[3px]">·</span> {ed.startYear}–{ed.endYear}
              </div>
            </div>
          </>
        )}
        <img src={ASSETS.lineArtBuilding} alt="" className="pointer-events-none absolute left-[365px] top-[362px] w-[162px] opacity-90" />

        {sk.length > 0 && (
          <>
            <div className="absolute left-[22px] top-[480px] flex w-[262px] items-center gap-[10px]">
              <h3 className="shrink-0 text-[19px] font-extrabold leading-[22px]" style={{ color: theme.heading }}>{labels.skills}</h3>
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            <div className="absolute left-[17px] top-[510px] grid w-[266px] grid-cols-[123px_132px] gap-x-[10px] gap-y-[7px]">
              {sk.map((s) => (
                <div
                  key={s.id}
                  className="flex h-[23px] items-center gap-[6px] overflow-hidden whitespace-nowrap rounded-[12px] border px-[7px] text-[9.4px] font-medium tracking-[-0.1px] text-[#1F2A28]"
                  style={{ borderColor: theme.chipBorder, backgroundColor: '#FFFFFF' }}
                >
                  <SkillIcon name={s.icon} />
                  <span className="truncate">{s.name}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="absolute left-[290px] top-[484px] h-[112px] w-px bg-[#E3E0D8]" />
        {proj && (
          <>
            <div className="absolute left-[298px] top-[480px] flex w-[217px] items-center gap-[10px]">
              <h3 className="shrink-0 text-[19px] font-extrabold leading-[22px]" style={{ color: theme.heading }}>{labels.projects}</h3>
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            {proj.image && (
              <img src={proj.image} alt={proj.name} className="absolute left-[300px] top-[510px] h-[88px] w-[95px] rounded-[8px] object-cover" />
            )}
            <div className="absolute left-[408px] top-[512px] w-[122px]">
              <div className="text-[11.8px] font-bold leading-[16px] text-[#14201E]">{proj.name}</div>
              <p className="mt-[3px] text-[10.6px] leading-[16.4px] text-[#1F2A28]">{proj.description}</p>
            </div>
          </>
        )}

        <div className="absolute left-[10px] top-[615px] grid w-[520px] grid-cols-[240px_273px] gap-[7px]">
          {[gallery?.[0], gallery?.[1]].map((src, i) =>
            src ? <img key={i} src={src} alt="" className="h-[150px] w-full rounded-[6px] object-cover" /> : <div key={i} />,
          )}
        </div>
      </div>
    );
  }

  // 2. HOME BOOK LEFT PAGE (PC/01) — đo trực tiếp từ ảnh mẫu, khung gốc 538×428px
  if (variant === 'home-book') {
    const exp = experiences[0];
    const ed = education[0];
    return (
      <div
        className="relative h-[428px] w-full overflow-hidden font-sans text-[#1F2A28]"
        style={{ background: 'linear-gradient(90deg, #FAF6EE 0%, #FCF9F3 60%, #F6F0E5 100%)' }}
      >
        {personal.avatar && (
          <img
            src={personal.avatar}
            alt={personal.fullName}
            className="absolute left-[69px] top-[2px] h-[124px] w-[107px] rounded-[12px] object-cover"
          />
        )}
        <h2 className="absolute left-[192px] top-[1px] text-[33.5px] font-extrabold leading-[1.1] tracking-[-0.5px] text-[#0B3B2E]">
          {personal.fullName}
        </h2>
        <p className="absolute left-[193px] top-[41px] text-[14.4px] font-medium leading-[1.2] text-[#E5561A]">
          {personal.jobTitle}
        </p>
        <svg
          className="absolute left-[193px] top-[59px] h-[8px] w-[94px]"
          viewBox="0 0 94 8"
          aria-hidden="true"
        >
          <path d="M1 5.5 C30 2.5 60 2 93 3.5" stroke="#EB6A2A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
        <div className="absolute left-[385px] top-[11px] space-y-[6.5px] text-[9.8px] leading-[14px] text-[#1F2A28]">
          {personal.email && (
            <div className="flex items-center gap-[7px]">
              <Mail className="h-[12px] w-[12px] shrink-0" strokeWidth={1.8} />
              <span>{personal.email}</span>
            </div>
          )}
          {personal.website && (
            <div className="flex items-center gap-[7px]">
              <Globe className="h-[12px] w-[12px] shrink-0" strokeWidth={1.8} />
              <span>{personal.website}</span>
            </div>
          )}
          {personal.location && (
            <div className="flex items-center gap-[7px]">
              <MapPin className="h-[12px] w-[12px] shrink-0" strokeWidth={1.8} />
              <span>{personal.location}</span>
            </div>
          )}
        </div>
        {hasText(personal.summary) && (
          <p className="absolute left-[196px] top-[79px] w-[312px] text-[10.4px] leading-[14.6px] text-[#1F2A28]">
            {personal.summary}
          </p>
        )}

        {exp && (
          <>
            <div className="absolute left-[67px] top-[133px] flex w-[427px] items-center gap-[12px]">
              <h3 className="shrink-0 text-[17.5px] font-extrabold leading-[22px] tracking-[0.1px] text-[#0B3B2E]">
                {labels.experience}
              </h3>
              <div className="h-[1.5px] flex-1 bg-[#6FA89E]" />
            </div>
            <div className="absolute left-[80px] top-[158px] h-[128px] w-[1.5px] bg-[#E8A27C]" />
            <span className="absolute left-[77px] top-[163px] h-[7px] w-[7px] rounded-full bg-[#E5561A]" />
            <div className="absolute left-[108px] top-[157px] w-[400px]">
              <div className="text-[13.6px] font-bold leading-[18px] text-[#14201E]">
                {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
              </div>
              <div className="text-[10.8px] leading-[15px] text-[#3E4A48]">{exp.position}</div>
              <ul className="mt-[1px] w-[356px] space-y-[1px] text-[10.5px] tracking-[-0.12px] leading-[14.4px] text-[#1F2A28]">
                {cleanBullets(exp.bullets).slice(0, 4).map((b, i) => (
                  <li key={i} className="relative pl-[18px]">
                    <span className="absolute left-[3px] top-[4.5px] h-[6px] w-[6px] rounded-full bg-[#E5561A]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {ed && (
          <>
            <div className="absolute left-[66px] top-[295px] flex w-[428px] items-center gap-[12px]">
              <h3 className="shrink-0 text-[17.5px] font-extrabold leading-[22px] tracking-[0.1px] text-[#0B3B2E]">
                {/* Ảnh mẫu PC/01 ghi đúng chữ EDUCATION ở trang sách */}
                EDUCATION
              </h3>
              <div className="h-[1.5px] flex-1 bg-[#6FA89E]" />
            </div>
            <div className="absolute left-[80px] top-[322px] h-[90px] w-[1.5px] bg-[#E8A27C]" />
            <span className="absolute left-[77px] top-[326px] h-[7px] w-[7px] rounded-full bg-[#E5561A]" />
            <div className="absolute left-[105px] top-[320px] w-[300px]">
              <div className="text-[13.6px] font-bold leading-[18px] text-[#14201E]">{ed.degree}</div>
              <div className="mt-[1px] text-[10.3px] leading-[15px] text-[#3E4A48]">
                {ed.school} · {ed.startYear}–{ed.endYear}
              </div>
              <ul className="mt-[4px] space-y-[0px] text-[10.1px] leading-[14px] text-[#1F2A28]">
                {cleanBullets(ed.bullets).slice(0, 2).map((b, i) => (
                  <li key={i} className="relative whitespace-nowrap pl-[17px]">
                    <span className="absolute left-[3px] top-[4px] h-[6px] w-[6px] rounded-full bg-[#E5561A]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <img
          src={ASSETS.lineArtBuilding}
          alt=""
          className="pointer-events-none absolute left-[360px] top-[311px] w-[172px] opacity-90"
        />
      </div>
    );
  }

  // 3. MOBILE BOOK CV (Dien-thoai/01)
  if (variant === 'mobile-book') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#FEFCF8] px-7 py-6 text-[#1E2B2A] font-sans">
        <div
          className="pointer-events-none absolute right-0 top-0 h-[100px] w-[260px] rounded-bl-[120px] bg-[#C8F5DC]/70"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-5">
          {personal.avatar && (
            <img
              src={personal.avatar}
              alt={personal.fullName}
              className="h-[155px] w-[155px] shrink-0 rounded-[22px] object-cover shadow-sm ring-4 ring-[#C7FBEA]"
            />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-[40px] font-extrabold leading-none text-[#065408]">
              {personal.fullName}
            </h2>
            <p className="mt-1.5 text-[22px] font-bold leading-tight text-[#EB530D]">
              {personal.jobTitle}
            </p>
            <div className="mt-2.5 space-y-1 text-[15px] text-[#2F3B39]">
              {personal.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-ink" />
                  <span>{personal.email}</span>
                </div>
              )}
              {personal.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-ink" />
                  <span>{personal.website}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-[1.15fr_0.85fr] gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#CBF5DC] px-4 py-1.5 text-[18px] font-bold text-[#08362A]">
              <Briefcase className="h-4 w-4" />
              <span>Kinh nghiệm làm việc</span>
            </div>
            {experiences.slice(0, 1).map((exp) => (
              <div key={exp.id} className="mt-3.5 ml-2.5 border-l-2 border-[#7ED8A4] pl-4">
                <div className="relative text-[17px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[22px] top-[6px] h-2.5 w-2.5 rounded-full bg-[#1FA35B]" />
                  {exp.company} · {exp.startYear} – {exp.current ? labels.present : exp.endYear}
                </div>
                <div className="text-[14.5px] text-[#4E5A58]">{exp.position}</div>
                <ul className="mt-2 space-y-1.5 text-[14.5px] leading-snug text-[#2F3B39]">
                  {exp.bullets.slice(0, 3).map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1FA35B]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#CBF5DC] px-4 py-1.5 text-[18px] font-bold text-[#08362A]">
              <GraduationCap className="h-4 w-4" />
              <span>Học vấn</span>
            </div>
            {education.slice(0, 1).map((ed) => (
              <div key={ed.id} className="mt-3 ml-2.5 border-l-2 border-[#7ED8A4] pl-4">
                <div className="relative text-[17px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[22px] top-[6px] h-2.5 w-2.5 rounded-full bg-[#1FA35B]" />
                  {ed.degree}
                </div>
                <div className="text-[14.5px] text-[#2F3B39]">{ed.school}</div>
                <div className="text-[14px] text-[#55605E]">
                  {ed.startYear} – {ed.endYear}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#CBF5DC] px-4 py-1.5 text-[18px] font-bold text-[#08362A]">
                <BarChart3 className="h-4 w-4 text-[#1FA35B]" />
                <span>Kỹ năng</span>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                {skills.slice(0, 3).map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full border border-[#D4DFD8] bg-white px-4 py-1.5 text-[15px] font-medium text-[#0E2121]"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
            <img
              src={ASSETS.auxMobileNgaWriting}
              alt=""
              className="mt-4 h-[215px] w-full rounded-[16px] object-cover shadow-md"
            />
          </div>
        </div>
      </div>
    );
  }

  // 4. PREVIEW-RICH (PC/06 & PC/13 & PC/15 blog-sample)
  if (variant === 'preview-rich' || variant === 'blog-sample') {
    const isBlog = variant === 'blog-sample';
    const accentGreen = colorTheme === 'lilac' ? '#351891' : colorTheme === 'cream' ? '#3A2818' : '#065408';
    const topTint = colorTheme === 'lilac' ? '#DCCBF7' : colorTheme === 'cream' ? '#F8E3CC' : '#BFEBC0';

    return (
      <div
        className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden px-10 py-9 font-sans text-[#1E2B2A]"
        style={{ backgroundColor: theme.paperBg }}
      >
        {/* Top-right soft botanical wave */}
        <svg
          viewBox="0 0 794 180"
          className="pointer-events-none absolute inset-x-0 top-0 w-full"
          aria-hidden="true"
        >
          <path d="M350,0 L794,0 L794,148 C680,140 570,58 350,0 Z" fill={topTint} opacity="0.58" />
          <path d="M470,0 L794,0 L794,95 C690,82 590,34 470,0 Z" fill={theme.waveTop} opacity="0.45" />
        </svg>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center gap-7">
            <CvAvatar
              src={personal.avatar}
              name={personal.fullName || 'CV'}
              sizeClass="h-[156px] w-[156px]"
              roundedClass="rounded-[22px]"
              accentBg={topTint}
              accentText={accentGreen}
              ringColor={theme.waveTop}
            />
            <div className="min-w-0 flex-1">
              <div
                className="text-[44px] font-extrabold leading-[1.06] tracking-tight"
                style={{ color: accentGreen }}
              >
                {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
              </div>
              {hasText(personal.jobTitle) && (
                <p className="mt-2 text-[23px] font-bold" style={{ color: theme.roleColor }}>
                  {personal.jobTitle}
                </p>
              )}
              <div className="mt-3.5 space-y-1.5 text-[15.5px] text-[#2F3B39]">
                {hasText(personal.email) && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-[17px] w-[17px] shrink-0 text-[#0E2121]" />
                    <span>{personal.email}</span>
                  </div>
                )}
                {hasText(personal.phone) && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-[17px] w-[17px] shrink-0 text-[#0E2121]" />
                    <span>{personal.phone}</span>
                  </div>
                )}
                {hasText(personal.website) && (
                  <div className="flex items-center gap-2.5">
                    <Globe className="h-[17px] w-[17px] shrink-0 text-[#0E2121]" />
                    <span>{personal.website}</span>
                  </div>
                )}
                {hasText(personal.location) && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-[17px] w-[17px] shrink-0 text-[#0E2121]" />
                    <span>{personal.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {hasText(personal.summary) && !isBlog && (
            <p className="mt-5 rounded-[14px] border border-[#E2ECE6] bg-white/80 px-4 py-3 text-[15px] leading-relaxed text-[#2F3B39]">
              {personal.summary}
            </p>
          )}

          {/* Main 2-column body */}
          <div className="mt-7 grid grid-cols-[1.18fr_0.82fr] gap-8">
            {/* Left column */}
            <div>
              {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
                <>
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {isBlog ? labels.experience : labels.experienceLong}
                  </h2>
                  <div className="mt-4 space-y-5">
                    {experiences
                      .filter((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0)
                      .map((exp) => {
                        const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                          .filter(Boolean)
                          .join('–');
                        const bullets = cleanBullets(exp.bullets);
                        return (
                          <div key={exp.id} className="ml-2 border-l-2 pl-4" style={{ borderColor: '#F3C7A8' }}>
                            <div className="relative text-[17.5px] font-bold text-[#0E2121]">
                              <span
                                className="absolute -left-[22px] top-[6px] h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: theme.dot }}
                              />
                              {[exp.company || exp.position, period].filter(Boolean).join(' · ')}
                              <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                            </div>
                            {hasText(exp.company) && hasText(exp.position) && (
                              <div className="text-[15px] font-medium text-[#3C4A48]">{exp.position}</div>
                            )}
                            {bullets.length > 0 && (
                              <ul className="mt-2 space-y-1.5 text-[14.5px] leading-[1.45] text-[#2F3B39]">
                                {bullets.map((b, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span
                                      className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                                      style={{ backgroundColor: theme.dot }}
                                    />
                                    <span>{renderBulletText(b, data.highlightBullet)}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </>
              )}

              {/* Education */}
              {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
                <div className="relative mt-7">
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {labels.education}
                  </h2>
                  <div className="mt-4 space-y-3">
                    {education
                      .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                      .map((ed) => (
                        <div key={ed.id} className="ml-2 border-l-2 border-[#B3DFC5] pl-4">
                          <div className="relative text-[17px] font-bold text-[#0E2121]">
                            <span className="absolute -left-[22px] top-[6px] h-2.5 w-2.5 rounded-full bg-[#0A640D]" />
                            {ed.degree}
                          </div>
                          {(hasText(ed.school) || hasText(ed.startYear) || hasText(ed.endYear)) && (
                            <div className="mt-0.5 text-[14.5px] text-[#2F3B39]">
                              {[ed.school, [ed.startYear, ed.endYear].filter(Boolean).join('–')]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                  {(gallery[0] || gallery[1]) && (
                    <img
                      src={ASSETS.lineArtBuilding}
                      alt=""
                      className="pointer-events-none absolute -bottom-10 right-0 w-[145px] opacity-85"
                    />
                  )}
                </div>
              )}

              {/* Bottom 2 photos */}
              {(gallery[0] || gallery[1]) && !isBlog && (
                <div className="mt-10 grid grid-cols-2 gap-3">
                  {gallery[0] && (
                    <img
                      src={gallery[0]}
                      alt=""
                      className="h-[180px] w-full rounded-[12px] object-cover shadow-md"
                    />
                  )}
                  {gallery[1] && (
                    <img
                      src={gallery[1]}
                      alt=""
                      className="h-[180px] w-full rounded-[12px] object-cover shadow-md"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-6">
              {/* Skills */}
              {skills.some((s) => hasText(s.name)) && (
                <div>
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {labels.skills}
                  </h2>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {skills
                      .filter((s) => hasText(s.name))
                      .map((sk) => (
                        <span
                          key={sk.id}
                          className="rounded-full border px-3 py-1 text-[13.5px] font-medium"
                          style={{
                            backgroundColor: '#F3F5F4',
                            borderColor: '#DEE5E2',
                            color: '#1E2B2A',
                          }}
                        >
                          {sk.name}
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
                <div>
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {labels.projectsLong}
                  </h2>
                  <div className="mt-3.5 space-y-4">
                    {projects
                      .filter((p) => hasText(p.name) || hasText(p.description))
                      .map((p) => (
                        <div key={p.id} className="flex items-start gap-3">
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-[74px] w-[108px] shrink-0 rounded-[8px] object-cover shadow-sm"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-[15.5px] font-bold text-[#0E2121]">
                              {p.name}
                              <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                            </div>
                            {hasText(p.description) && (
                              <p className="mt-1 text-[13.5px] leading-snug text-[#2F3B39]">
                                {p.description}
                              </p>
                            )}
                            {isBlog && p.role && (
                              <p className="mt-1 text-[13px] leading-snug text-[#2F3B39]">
                                <span className="font-semibold text-[#EB530D]">• {labels.rolePrefix}</span>{' '}
                                {p.role}
                              </p>
                            )}
                            {isBlog && p.result && (
                              <p className="mt-0.5 text-[13px] leading-snug text-[#2F3B39]">
                                <span className="font-semibold text-[#EB530D]">• {labels.resultPrefix}</span>{' '}
                                {p.result}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Certificates */}
              {certificates.some((c) => hasText(c.name) || hasText(c.issuer)) && !isBlog && (
                <div>
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {labels.certificates}
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {certificates
                      .filter((c) => hasText(c.name) || hasText(c.issuer))
                      .map((c) => (
                        <div key={c.id} className="flex items-start gap-2.5">
                          <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#08362A]" />
                          <div>
                            <div className="text-[15px] font-bold text-[#0E2121]">
                              {c.name}
                              <CvTrustPill level={c.trustLevel} show={showTrustBadges} language={language} />
                            </div>
                            {(hasText(c.issuer) || hasText(c.year)) && (
                              <div className="text-[13.5px] text-[#4E5A58]">
                                {[c.issuer, c.year].filter(Boolean).join(' · ')}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Hobbies */}
              {hobbies.some((h) => hasText(h.name)) && !isBlog && (
                <div>
                  <h2
                    className="border-b-2 pb-1.5 text-[21px] font-extrabold tracking-wide"
                    style={{ color: accentGreen, borderColor: theme.line }}
                  >
                    {labels.hobbies}
                  </h2>
                  <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                    {hobbies
                      .filter((h) => hasText(h.name))
                      .map((h) => (
                        <div key={h.id} className="flex flex-col items-center gap-1.5">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF8F0]">
                            <HobbyIcon name={h.icon} />
                          </div>
                          <span className="text-[13px] font-medium leading-tight text-[#2F3B39]">
                            {h.name}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {!isBlog && (
            <CvExtraSections
              activities={activities}
              awards={awards}
              language={language}
              theme={theme}
              showTrustBadges={showTrustBadges}
              hideCertificates
              hideHobbies
            />
          )}

          <CvQrFooter
            url={qrUrl}
            label={qrLabel}
            language={language}
            accentColor={accentGreen}
            borderColor={theme.chipBorder}
            bgColor={theme.chipBg}
          />
        </div>

        {/* Bottom mint/lilac wave footer */}
        <svg
          viewBox="0 0 794 46"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
          aria-hidden="true"
        >
          <path d="M0,26 C220,46 540,4 794,20 L794,46 L0,46 Z" fill={theme.waveBottom} opacity="0.7" />
        </svg>
      </div>
    );
  }

  // 5. DRAFT-LILAC (PC/07 card 3)
  if (variant === 'draft-lilac') {
    return (
      <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-11 py-10 font-sans text-[#1E2B2A]">
        <svg
          viewBox="0 0 794 125"
          className="pointer-events-none absolute inset-x-0 top-0 w-full"
          aria-hidden="true"
        >
          <path d="M0,0 L794,0 L794,75 C560,120 260,30 0,92 Z" fill="#E3D2FA" opacity="0.85" />
        </svg>

        <div className="relative z-10">
          <div className="flex items-center gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[175px] w-[175px] shrink-0 rounded-full object-cover ring-4 ring-[#DCCBF7]"
              />
            )}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[40px] font-extrabold leading-tight text-[#0E2121]">
                    {personal.fullName}
                  </div>
                  <p className="mt-1 text-[23px] font-semibold text-[#EB530D] leading-snug">
                    {personal.jobTitle}
                  </p>
                </div>
                <div className="space-y-2 text-[15px] text-[#2F3B39]">
                  {personal.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{personal.email}</span>
                    </div>
                  )}
                  {personal.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>{personal.website}</span>
                    </div>
                  )}
                  {personal.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{personal.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Experience */}
          <div className="mt-10">
            <div className="flex items-center gap-4">
              <h2 className="text-[24px] font-extrabold text-[#0E2121]">{labels.experience}</h2>
              <div className="h-[2px] flex-1 bg-[#D8C5F5]" />
            </div>
            {experiences.map((exp) => (
              <div key={exp.id} className="mt-4 ml-2 border-l-2 border-[#C8A8F1] pl-5">
                <div className="relative text-[21px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[26px] top-[8px] h-2.5 w-2.5 rounded-full bg-[#4B2BA0]" />
                  {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                </div>
                <div className="text-[18px] text-[#4E5A58]">{exp.position}</div>
                <ul className="mt-3 space-y-2 text-[17.5px] leading-snug text-[#2F3B39]">
                  {exp.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#351891]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Featured Project */}
          {projects.length > 0 && (
            <div className="mt-9">
              <div className="flex items-center gap-4">
                <h2 className="text-[24px] font-extrabold text-[#0E2121]">{labels.projectsLong}</h2>
                <div className="h-[2px] flex-1 bg-[#D8C5F5]" />
              </div>
              {projects.slice(0, 1).map((p) => (
                <div key={p.id} className="mt-4 flex items-center gap-5">
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-[148px] w-[260px] shrink-0 rounded-[14px] object-cover shadow-sm"
                    />
                  )}
                  <div>
                    <div className="text-[22px] font-bold text-[#0E2121]">{p.name}</div>
                    <p className="mt-2 text-[17.5px] leading-relaxed text-[#2F3B39]">{p.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          <div className="mt-9">
            <div className="flex items-center gap-4">
              <h2 className="text-[24px] font-extrabold text-[#0E2121]">{labels.education}</h2>
              <div className="h-[2px] flex-1 bg-[#D8C5F5]" />
            </div>
            {education.map((ed) => (
              <div key={ed.id} className="mt-4 ml-2 border-l-2 border-[#C8A8F1] pl-5">
                <div className="relative text-[20px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[26px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#4B2BA0]" />
                  {ed.degree}
                </div>
                <div className="mt-1 text-[17.5px] text-[#2F3B39]">
                  {ed.school} · {ed.startYear}–{ed.endYear}
                </div>
              </div>
            ))}
          </div>

          {/* Skills */}
          <div className="mt-8">
            <div className="flex items-center gap-4">
              <h2 className="text-[24px] font-extrabold text-[#0E2121]">{labels.skills}</h2>
              <div className="h-[2px] flex-1 bg-[#D8C5F5]" />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {skills.map((sk) => (
                <span
                  key={sk.id}
                  className="rounded-full border border-[#D8C5F5] bg-[#F5EEFD] px-5 py-2 text-[17px] font-medium text-[#2A1862]"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 794 75"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
          aria-hidden="true"
        >
          <path d="M0,45 C240,80 540,12 794,25 L794,75 L0,75 Z" fill="#DCCBF7" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // 6. STANDARD FULL A4 HANH TRINH (PC/02, PC/03, PC/05, PC/07 EN & VI)
  return (
    <div
      className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden px-11 py-9 font-sans text-[#1E2B2A]"
      style={{ backgroundColor: theme.paperBg }}
    >
      {/* Top decorative wave */}
      <svg
        viewBox="0 0 794 96"
        className="pointer-events-none absolute inset-x-0 top-0 w-full"
        aria-hidden="true"
      >
        <path
          d="M0,0 L794,0 L794,70 C590,26 300,12 0,60 Z"
          fill={theme.waveTop}
          opacity="0.72"
        />
      </svg>

      <div className="relative z-10">
        {/* Header block */}
        <div className="flex items-start gap-6 pt-2">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CV'}
            sizeClass="h-[150px] w-[144px]"
            roundedClass="rounded-[20px]"
            accentBg={theme.accentSoft}
            accentText={theme.heading}
            ringColor={theme.waveTop}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className="text-[38px] font-extrabold leading-[1.06] tracking-tight"
                  style={{ color: theme.nameColor }}
                >
                  {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
                </div>
                {hasText(personal.jobTitle) && (
                  <p className="mt-2 text-[21px] font-semibold" style={{ color: theme.roleColor }}>
                    {personal.jobTitle}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 text-[14.5px] text-[#2F3B39]">
                {hasText(personal.email) && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-[#0E2121]" />
                    <span>{personal.email}</span>
                  </div>
                )}
                {hasText(personal.phone) && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[#0E2121]" />
                    <span>{personal.phone}</span>
                  </div>
                )}
                {hasText(personal.website) && (
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 shrink-0 text-[#0E2121]" />
                    <span>{personal.website}</span>
                  </div>
                )}
                {hasText(personal.location) && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0E2121]" />
                    <span>{personal.location}</span>
                  </div>
                )}
              </div>
            </div>

            {hasText(personal.summary) && (
              <>
                <div className="my-3 h-[1.5px] w-full" style={{ backgroundColor: theme.line, opacity: 0.45 }} />
                <p className="text-[15px] leading-[1.5] text-[#2F3B39]">{personal.summary}</p>
              </>
            )}
          </div>
        </div>

        {/* Experience */}
        {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2
                className="text-[21px] font-extrabold tracking-wide"
                style={{ color: theme.heading }}
              >
                {labels.experience}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            <div className="mt-3.5 space-y-5">
              {experiences
                .filter((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0)
                .map((exp) => {
                  const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                    .filter(Boolean)
                    .join('–');
                  const bullets = cleanBullets(exp.bullets);
                  return (
                    <div
                      key={exp.id}
                      className="ml-2.5 border-l-2 pl-5"
                      style={{ borderColor: colorTheme === 'lilac' ? '#C8A8F1' : '#F3C7A8' }}
                    >
                      <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                        <span
                          className="absolute -left-[26px] top-[7px] h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: theme.dot }}
                        />
                        {[exp.company || exp.position, period].filter(Boolean).join(' · ')}
                        <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {hasText(exp.company) && hasText(exp.position) && (
                        <div className="text-[15.5px] font-medium text-[#3C4A48]">{exp.position}</div>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-2 space-y-1.5 text-[15px] leading-[1.45] text-[#2F3B39]">
                          {bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span
                                className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: theme.dot }}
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
          </div>
        )}

        {/* Education */}
        {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
          <div className="relative mt-7">
            <div className="flex items-center gap-3.5">
              <h2
                className="text-[21px] font-extrabold tracking-wide"
                style={{ color: theme.heading }}
              >
                {labels.education}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
            </div>
            <div className={`mt-3.5 space-y-3 ${(gallery[0] || gallery[1]) ? 'max-w-[70%]' : ''}`}>
              {education
                .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                .map((ed) => (
                  <div
                    key={ed.id}
                    className="ml-2.5 border-l-2 pl-5"
                    style={{ borderColor: colorTheme === 'lilac' ? '#C8A8F1' : '#F3C7A8' }}
                  >
                    <div className="relative text-[18px] font-bold text-[#0E2121]">
                      <span
                        className="absolute -left-[26px] top-[7px] h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: theme.dot }}
                      />
                      {ed.degree}
                    </div>
                    {(hasText(ed.school) || hasText(ed.startYear) || hasText(ed.endYear)) && (
                      <div className="mt-0.5 text-[15px] text-[#2F3B39]">
                        {[ed.school, [ed.startYear, ed.endYear].filter(Boolean).join('–')]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
            </div>
            {(gallery[0] || gallery[1]) && (
              <img
                src={ASSETS.lineArtBuilding}
                alt=""
                className="pointer-events-none absolute -bottom-3 right-0 w-[195px] opacity-85"
              />
            )}
          </div>
        )}

        {/* Skills + Featured Project 2-column row */}
        {(skills.some((s) => hasText(s.name)) || projects.some((p) => hasText(p.name) || hasText(p.description))) && (
          <div
            className={`mt-7 grid gap-7 ${
              skills.some((s) => hasText(s.name)) && projects.some((p) => hasText(p.name) || hasText(p.description))
                ? 'grid-cols-[1.06fr_0.94fr]'
                : 'grid-cols-1'
            }`}
          >
            {skills.some((s) => hasText(s.name)) && (
              <div>
                <div className="flex items-center gap-3">
                  <h2
                    className="text-[20px] font-extrabold tracking-wide"
                    style={{ color: theme.heading }}
                  >
                    {labels.skills}
                  </h2>
                  <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {skills
                    .filter((s) => hasText(s.name))
                    .map((sk) => (
                      <div
                        key={sk.id}
                        className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium"
                        style={{
                          backgroundColor: theme.chipBg,
                          borderColor: theme.chipBorder,
                          color: theme.chipText,
                        }}
                      >
                        <SkillIcon name={sk.icon} />
                        <span>{sk.name}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
              <div>
                <div className="flex items-center gap-3">
                  <h2
                    className="text-[20px] font-extrabold tracking-wide"
                    style={{ color: theme.heading }}
                  >
                    {labels.projects}
                  </h2>
                  <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
                </div>
                <div className="mt-3.5 space-y-3">
                  {projects
                    .filter((p) => hasText(p.name) || hasText(p.description))
                    .slice(0, 2)
                    .map((p) => (
                      <div key={p.id} className="flex items-start gap-3.5">
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-[94px] w-[112px] shrink-0 rounded-[12px] object-cover shadow-sm"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[16px] font-bold text-[#0E2121]">
                            {p.name}
                            <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                          </div>
                          {hasText(p.description) && (
                            <p className="mt-1 text-[14px] leading-[1.42] text-[#2F3B39]">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={theme}
          showTrustBadges={showTrustBadges}
        />

        {/* Bottom 2 travel gallery photos */}
        {(gallery[0] || gallery[1]) && (
          <div className="mt-7 grid grid-cols-2 gap-4">
            {gallery[0] && (
              <img
                src={gallery[0]}
                alt=""
                className="h-[188px] w-full rounded-[14px] object-cover shadow-sm"
              />
            )}
            {gallery[1] && (
              <img
                src={gallery[1]}
                alt=""
                className="h-[188px] w-full rounded-[14px] object-cover shadow-sm"
              />
            )}
          </div>
        )}

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={theme.heading}
          borderColor={theme.chipBorder}
          bgColor={theme.chipBg}
        />
      </div>

      {/* Bottom accent wave */}
      <svg
        viewBox="0 0 794 42"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
        aria-hidden="true"
      >
        <path d="M0,18 C250,42 540,4 794,22 L794,42 L0,42 Z" fill={theme.waveBottom} opacity="0.8" />
      </svg>
    </div>
  );
};
