import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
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

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const TrangTrangTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.mint;
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies } = data;

  const validExps = experiences.filter(
    (e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0,
  );
  const validEdus = education.filter(
    (e) => hasText(e.degree) || hasText(e.school) || cleanBullets(e.bullets).length > 0,
  );
  const validSkills = skills.filter((s) => hasText(s.name));
  const validProjects = projects.filter((p) => hasText(p.name) || hasText(p.description));

  return (
    <div
      className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden font-sans text-[#1E2B2A]"
      style={{ backgroundColor: theme.paperBg }}
    >
      {/* Executive Top Band */}
      <div
        className="relative px-11 pt-10 pb-8 border-b"
        style={{
          background: `linear-gradient(135deg, ${theme.waveTop}55 0%, ${theme.paperBg} 72%)`,
          borderColor: theme.chipBorder,
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[6px]"
          style={{
            background: `linear-gradient(90deg, ${theme.heading} 0%, ${theme.line} 65%, ${theme.roleColor} 100%)`,
          }}
        />

        <div className="flex items-center gap-6">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CareerID'}
            sizeClass="h-[118px] w-[118px]"
            roundedClass="rounded-[22px]"
            accentBg={theme.accentSoft}
            accentText={theme.heading}
            ringColor={theme.waveTop}
          />

          <div className="min-w-0 flex-1">
            <h1
              className="text-[38px] font-extrabold leading-[1.08] tracking-tight"
              style={{ color: theme.heading }}
            >
              {personal.fullName || (language === 'en' ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN')}
            </h1>
            {hasText(personal.jobTitle) && (
              <p className="mt-1.5 text-[21px] font-bold" style={{ color: theme.roleColor }}>
                {personal.jobTitle}
              </p>
            )}

            <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px] font-medium text-[#2F3B39]">
              {hasText(personal.email) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 border border-[#E8DFD2]">
                  <Mail className="h-3.5 w-3.5" style={{ color: theme.heading }} />
                  <span>{personal.email}</span>
                </span>
              )}
              {hasText(personal.phone) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 border border-[#E8DFD2]">
                  <Phone className="h-3.5 w-3.5" style={{ color: theme.heading }} />
                  <span>{personal.phone}</span>
                </span>
              )}
              {hasText(personal.location) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 border border-[#E8DFD2]">
                  <MapPin className="h-3.5 w-3.5" style={{ color: theme.heading }} />
                  <span>{personal.location}</span>
                </span>
              )}
              {hasText(personal.website) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 border border-[#E8DFD2]">
                  <Globe className="h-3.5 w-3.5" style={{ color: theme.heading }} />
                  <span>{personal.website}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {hasText(personal.summary) && (
          <div
            className="mt-5 rounded-[14px] border-l-4 bg-white/85 px-5 py-3.5 text-[15px] leading-[1.55] text-[#2F3B39] shadow-sm"
            style={{ borderLeftColor: theme.roleColor }}
          >
            {personal.summary}
          </div>
        )}
      </div>

      {/* Main Structured Body */}
      <div className="flex-1 px-11 py-8">
        <div
          className={`grid gap-8 ${
            validSkills.length > 0 || validProjects.length > 0
              ? 'grid-cols-[1.35fr_0.65fr]'
              : 'grid-cols-1'
          }`}
        >
          {/* Left Primary Column */}
          <div className="space-y-7">
            {validExps.length > 0 && (
              <section>
                <div className="flex items-center gap-3">
                  <h2
                    className="text-[20px] font-extrabold tracking-wide"
                    style={{ color: theme.heading }}
                  >
                    {labels.experienceLong}
                  </h2>
                  <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
                </div>

                <div className="mt-4 space-y-5">
                  {validExps.map((exp) => {
                    const bullets = cleanBullets(exp.bullets);
                    const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                      .filter(Boolean)
                      .join(' – ');
                    return (
                      <div
                        key={exp.id}
                        className="ml-2 border-l-2 pl-4"
                        style={{ borderColor: theme.chipBorder }}
                      >
                        <div className="relative flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: theme.dot }}
                          />
                          <div className="text-[17.5px] font-bold text-[#0E2121]">
                            {exp.company || exp.position}
                            <CvTrustPill
                              level={exp.trustLevel}
                              show={showTrustBadges}
                              language={language}
                            />
                          </div>
                          {period && (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold"
                              style={{ backgroundColor: theme.chipBg, color: theme.heading }}
                            >
                              {period}
                            </span>
                          )}
                        </div>
                        {hasText(exp.company) && hasText(exp.position) && (
                          <div className="mt-0.5 text-[15px] font-semibold" style={{ color: theme.roleColor }}>
                            {exp.position}
                          </div>
                        )}
                        {exp.verifierSummary && showTrustBadges && (
                          <div className="mt-0.5 text-[12px] italic text-[#4B5F57]">
                            Xác nhận: {exp.verifierSummary}
                          </div>
                        )}
                        {bullets.length > 0 && (
                          <ul className="mt-2 space-y-1.5 text-[14.5px] leading-[1.48] text-[#2F3B39]">
                            {bullets.map((b, i) => (
                              <li key={i} className="flex items-start gap-2">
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
              </section>
            )}

            {validEdus.length > 0 && (
              <section>
                <div className="flex items-center gap-3">
                  <h2
                    className="text-[20px] font-extrabold tracking-wide"
                    style={{ color: theme.heading }}
                  >
                    {labels.education}
                  </h2>
                  <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
                </div>

                <div className="mt-4 space-y-3.5">
                  {validEdus.map((ed) => {
                    const period = [ed.startYear, ed.endYear].filter(Boolean).join(' – ');
                    const bullets = cleanBullets(ed.bullets);
                    return (
                      <div
                        key={ed.id}
                        className="ml-2 border-l-2 pl-4"
                        style={{ borderColor: theme.chipBorder }}
                      >
                        <div className="relative flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: theme.heading }}
                          />
                          <div className="text-[17px] font-bold text-[#0E2121]">{ed.degree}</div>
                          {period && (
                            <span className="text-[13px] font-semibold text-[#4B5F57]">{period}</span>
                          )}
                        </div>
                        {hasText(ed.school) && (
                          <div className="mt-0.5 text-[14.5px] text-[#2F3B39]">{ed.school}</div>
                        )}
                        {bullets.length > 0 && (
                          <ul className="mt-1.5 space-y-1 text-[13.5px] text-[#4B5F57]">
                            {bullets.map((b, i) => (
                              <li key={i}>• {b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Secondary Column */}
          {(validSkills.length > 0 || validProjects.length > 0) && (
            <aside className="space-y-7">
              {validSkills.length > 0 && (
                <section
                  className="rounded-[16px] border p-4"
                  style={{ backgroundColor: theme.chipBg, borderColor: theme.chipBorder }}
                >
                  <h2
                    className="border-b pb-1.5 text-[18px] font-extrabold tracking-wide"
                    style={{ color: theme.heading, borderColor: theme.line }}
                  >
                    {labels.skills}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {validSkills.map((sk) => (
                      <span
                        key={sk.id}
                        className="rounded-full border bg-white px-3 py-1 text-[13.5px] font-semibold shadow-2xs"
                        style={{ borderColor: theme.chipBorder, color: theme.chipText }}
                      >
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {validProjects.length > 0 && (
                <section>
                  <div className="flex items-center gap-2.5">
                    <h2
                      className="text-[18px] font-extrabold tracking-wide"
                      style={{ color: theme.heading }}
                    >
                      {labels.projects}
                    </h2>
                    <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
                  </div>
                  <div className="mt-3 space-y-3.5">
                    {validProjects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-[12px] border bg-white p-3.5 shadow-2xs"
                        style={{ borderColor: theme.chipBorder }}
                      >
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="mb-2.5 h-[92px] w-full rounded-[8px] object-cover"
                          />
                        )}
                        <div className="text-[15.5px] font-bold text-[#0E2121]">
                          {p.name}
                          <CvTrustPill
                            level={p.trustLevel}
                            show={showTrustBadges}
                            language={language}
                          />
                        </div>
                        {hasText(p.role) && (
                          <div className="mt-0.5 text-[12.5px] font-semibold" style={{ color: theme.roleColor }}>
                            {p.role}
                          </div>
                        )}
                        {hasText(p.description) && (
                          <p className="mt-1 text-[13.5px] leading-snug text-[#2F3B39]">
                            {p.description}
                          </p>
                        )}
                        {hasText(p.result) && (
                          <p className="mt-1 text-[13px] font-medium text-[#062E24]">
                            → {p.result}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          )}
        </div>

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={theme}
          showTrustBadges={showTrustBadges}
        />

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={theme.heading}
          borderColor={theme.chipBorder}
          bgColor={theme.chipBg}
        />
      </div>

      {/* Subtle Bottom Accent Strip */}
      <div
        className="h-3 w-full"
        style={{
          background: `linear-gradient(90deg, ${theme.waveTop} 0%, ${theme.waveBottom} 100%)`,
        }}
      />
    </div>
  );
};
