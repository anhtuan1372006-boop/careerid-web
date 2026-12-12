import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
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

export type SangTaoVariant = 'standard' | 'home-card' | 'detail-similar';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  variant?: SangTaoVariant;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const SangTaoTemplate: React.FC<Props> = ({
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
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies, gallery } = data;

  // Home card 3 ("Ấn tượng" — lilac swoop, purple heading, PC/01)
  if (variant === 'home-card') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-white px-8 py-8 font-sans text-[#1E2B2A]">
        <svg
          viewBox="0 0 794 260"
          className="pointer-events-none absolute inset-x-0 top-0 w-full"
          aria-hidden="true"
        >
          <path
            d="M0,0 L420,0 C380,145 210,235 0,210 Z"
            fill="#C7A6F5"
            opacity="0.72"
          />
          <path
            d="M460,260 C600,190 710,120 794,85 L794,260 Z"
            fill="#E3D0FA"
            opacity="0.65"
          />
        </svg>

        <div className="relative z-10">
          <div className="flex items-start gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[180px] w-[180px] shrink-0 rounded-full object-cover ring-4 ring-white shadow-md"
              />
            )}
            <div className="flex-1 pt-2">
              <h2 className="text-[36px] font-extrabold leading-tight text-[#351891]">
                {personal.fullName}
              </h2>
              <p className="mt-1 text-[21px] font-semibold text-[#8A54D6]">{personal.jobTitle}</p>
              <div className="mt-3.5 space-y-1.5 text-[15.5px] text-[#2F3B39]">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#351891]" />
                  <span>{personal.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#351891]" />
                  <span>{personal.website}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#351891]" />
                  <span>{personal.location}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-[1.35fr_0.65fr] gap-6">
            <div>
              <h3 className="border-b-2 border-[#D2BAF5] pb-1 text-[21px] font-extrabold text-[#351891]">
                {labels.experience}
              </h3>
              {experiences.slice(0, 1).map((exp) => (
                <div key={exp.id} className="mt-3.5">
                  <div className="text-[18.5px] font-bold text-[#0E2121]">
                    • {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </div>
                  <div className="ml-3.5 text-[16px] text-[#4E5A58]">{exp.position}</div>
                  <ul className="mt-2 ml-3.5 space-y-1.5 text-[15.5px] text-[#2F3B39]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <h3 className="mt-6 border-b-2 border-[#D2BAF5] pb-1 text-[21px] font-extrabold text-[#351891]">
                {labels.education}
              </h3>
              {education.slice(0, 1).map((ed) => (
                <div key={ed.id} className="mt-3">
                  <div className="text-[18px] font-bold text-[#0E2121]">• {ed.degree}</div>
                  <div className="ml-3.5 text-[15.5px] text-[#2F3B39]">
                    {ed.school} · {ed.startYear}–{ed.endYear}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="border-b-2 border-[#D2BAF5] pb-1 text-[21px] font-extrabold text-[#351891]">
                {labels.skills}
              </h3>
              <div className="mt-3.5 flex flex-col gap-2.5">
                {skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full bg-[#E5D2FB] px-4 py-1.5 text-[15.5px] font-semibold text-[#351891]"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 794 42"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
          aria-hidden="true"
        >
          <path d="M0,18 C250,42 540,4 794,22 L794,42 L0,42 Z" fill="#DCCBF7" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // Detail Similar Card (PC/03 & PC/07)
  if (variant === 'detail-similar') {
    return (
      <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-9 py-9 font-sans text-[#1E2B2A]">
        <svg
          viewBox="0 0 794 110"
          className="pointer-events-none absolute inset-x-0 top-0 w-full"
          aria-hidden="true"
        >
          <path d="M0,0 L794,0 L794,65 C550,24 260,24 0,72 Z" fill="#EFE4FD" />
        </svg>

        <div className="relative z-10">
          <div className="flex items-start gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[185px] w-[165px] shrink-0 rounded-[22px] object-cover shadow-sm"
              />
            )}
            <div className="flex-1 pt-2">
              <div className="text-[38px] font-extrabold tracking-tight text-[#351891]">
                {personal.fullName}
              </div>
              <p className="mt-1 text-[23px] font-semibold text-[#6F42C1]">{personal.jobTitle}</p>
              <div className="mt-4 space-y-2 text-[17px] text-[#2F3B39]">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{personal.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>{personal.website}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{personal.location}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-[1.35fr_0.65fr] gap-7">
            <div>
              <h2 className="border-b-2 border-[#D4C0F2] pb-1.5 text-[23px] font-extrabold text-[#351891]">
                {labels.experience}
              </h2>
              {experiences.map((exp) => (
                <div key={exp.id} className="mt-4 ml-2 border-l-2 border-[#D4C0F2] pl-4">
                  <div className="relative text-[20px] font-bold text-[#0E2121]">
                    <span className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#4B2BA0]" />
                    {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </div>
                  <div className="text-[17px] text-[#4E5A58]">{exp.position}</div>
                  <ul className="mt-2.5 space-y-2 text-[17px] leading-snug text-[#2F3B39]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#351891]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <h2 className="mt-7 border-b-2 border-[#D4C0F2] pb-1.5 text-[23px] font-extrabold text-[#351891]">
                {labels.education}
              </h2>
              {education.map((ed) => (
                <div key={ed.id} className="mt-3.5 ml-2 pl-4">
                  <div className="relative text-[19.5px] font-bold text-[#0E2121]">
                    <span className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full bg-[#4B2BA0]" />
                    {ed.degree}
                  </div>
                  <div className="mt-1 text-[16.5px] text-[#2F3B39]">
                    {ed.school} · {ed.startYear}–{ed.endYear}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h2 className="border-b-2 border-[#D4C0F2] pb-1.5 text-[23px] font-extrabold text-[#351891]">
                {labels.skills}
              </h2>
              <div className="mt-4 flex flex-col gap-2.5">
                {skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full bg-[#EFE7FB] px-4 py-1.5 text-[16.5px] font-medium text-[#2A1862]"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <img
          src={gallery[0] || ASSETS.auxCampaignPlan}
          alt=""
          className="mt-6 h-[225px] w-full rounded-[14px] object-cover shadow-sm"
        />
      </div>
    );
  }

  // Standard Full A4 Sáng tạo (PC/02 & PC/04 — Ngoc Han Le botanical green + oranges + rice terraces!)
  const greenPrimary = colorTheme === 'lilac' ? '#351891' : colorTheme === 'cream' ? '#4A331C' : '#1E6126';
  const greenSoft = colorTheme === 'lilac' ? '#EFE7FC' : colorTheme === 'cream' ? '#FCEBD8' : '#E2F1D5';
  const lineColor = colorTheme === 'lilac' ? '#C4A5F2' : colorTheme === 'cream' ? '#DFB086' : '#A9CF92';

  return (
    <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-[#FFFEFA] font-sans text-[#1E2B2A]">
      {/* Botanical corner decoration */}
      <svg
        viewBox="0 0 794 120"
        className="pointer-events-none absolute inset-x-0 top-0 w-full"
        aria-hidden="true"
      >
        <path d="M580,0 L794,0 L794,115 C730,80 680,30 580,0 Z" fill={greenSoft} opacity="0.9" />
      </svg>

      <div className="relative z-10 px-10 pt-9 pb-8">
        {/* Header */}
        <div className="flex items-start gap-6">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CV'}
            sizeClass="h-[168px] w-[154px]"
            roundedClass="rounded-[22px]"
            accentBg={greenSoft}
            accentText={greenPrimary}
            ringColor={lineColor}
          />
          <div className="min-w-0 flex-1 pt-2">
            <div className="text-[38px] font-extrabold leading-tight tracking-tight" style={{ color: greenPrimary }}>
              {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
            </div>
            {hasText(personal.jobTitle) && (
              <p className="mt-1 text-[22px] font-bold text-[#EB530D]">{personal.jobTitle}</p>
            )}
            <div className="mt-4 space-y-1.5 text-[15px] text-[#2F3B39]">
              {hasText(personal.email) && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#0E2121]" />
                  <span>{personal.email}</span>
                </div>
              )}
              {hasText(personal.phone) && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#0E2121]" />
                  <span>{personal.phone}</span>
                </div>
              )}
              {hasText(personal.website) && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#0E2121]" />
                  <span>{personal.website}</span>
                </div>
              )}
              {hasText(personal.location) && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#0E2121]" />
                  <span>{personal.location}</span>
                </div>
              )}
            </div>
            {hasText(personal.summary) && (
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#2F3B39]">{personal.summary}</p>
            )}
          </div>
        </div>

        {/* Experience + optional gallery photo */}
        {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide text-[#0E2121]">
                {labels.experience}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: lineColor }} />
            </div>

            <div className="mt-4 flex items-start gap-5">
              <div className="flex-1 space-y-5">
                {experiences
                  .filter((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0)
                  .map((exp) => {
                    const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                      .filter(Boolean)
                      .join('–');
                    const bullets = cleanBullets(exp.bullets);
                    return (
                      <div key={exp.id} className="ml-2 border-l-2 pl-4" style={{ borderColor: lineColor }}>
                        <div className="relative text-[19px] font-bold text-[#0E2121]">
                          <span
                            className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: greenPrimary }}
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
                              <li key={i} className="flex items-start gap-2">
                                <span
                                  className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: greenPrimary }}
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

              {gallery[0] && (
                <img
                  src={gallery[0]}
                  alt=""
                  className="h-[195px] w-[158px] shrink-0 rounded-[10px] border-4 border-white object-cover shadow-md rotate-[3deg]"
                />
              )}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.some((s) => hasText(s.name)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide text-[#0E2121]">
                {labels.skills}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: lineColor }} />
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {skills
                .filter((s) => hasText(s.name))
                .map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full px-4 py-1.5 text-[15px] font-medium"
                    style={{ backgroundColor: greenSoft, color: greenPrimary }}
                  >
                    {sk.name}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide text-[#0E2121]">
                {labels.education}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: lineColor }} />
            </div>
            <div className="mt-3.5 space-y-2.5">
              {education
                .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                .map((ed) => (
                  <div key={ed.id} className="ml-2 pl-4">
                    <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                      <span
                        className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: greenPrimary }}
                      />
                      {ed.degree}
                    </div>
                    {(hasText(ed.school) || hasText(ed.startYear) || hasText(ed.endYear)) && (
                      <div className="mt-0.5 text-[15.5px] text-[#2F3B39]">
                        {[ed.school, [ed.startYear, ed.endYear].filter(Boolean).join('–')]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide text-[#0E2121]">
                {labels.projects}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: lineColor }} />
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-4">
              {projects
                .filter((p) => hasText(p.name) || hasText(p.description))
                .map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[12px] border p-3.5"
                    style={{ backgroundColor: greenSoft, borderColor: lineColor }}
                  >
                    <div className="text-[16px] font-bold text-[#0E2121]">
                      {p.name}
                      <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                    </div>
                    {hasText(p.description) && (
                      <p className="mt-1 text-[14px] text-[#2F3B39]">{p.description}</p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={{
            ...theme,
            heading: greenPrimary,
            line: lineColor,
            dot: greenPrimary,
            chipBg: greenSoft,
            chipBorder: lineColor,
            chipText: greenPrimary,
          }}
          showTrustBadges={showTrustBadges}
        />

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={greenPrimary}
          borderColor={lineColor}
          bgColor={greenSoft}
        />
      </div>

      {/* Bottom full-width gallery image only if present */}
      {gallery[1] ? (
        <img src={gallery[1]} alt="" className="mt-4 h-[135px] w-full object-cover" />
      ) : (
        <div className="h-3 w-full" style={{ backgroundColor: greenSoft }} />
      )}
    </div>
  );
};
