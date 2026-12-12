import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { ASSETS } from '@/assets';
import type { ColorTheme, CvData, CvLanguage } from '@/types/cv';
import {
  cleanBullets,
  CvExtraSections,
  CvQrFooter,
  CvTrustPill,
  hasText,
} from './CvHelpers';
import { COLOR_THEMES, CV_LABELS } from './themes';

export type PhanTichVariant = 'standard' | 'home-card' | 'detail-similar' | 'guide-sample';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  variant?: PhanTichVariant;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const PhanTichTemplate: React.FC<Props> = ({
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

  // Home card 4 ("Chuyên nghiệp" — dark teal #225153 left sidebar with skill bars, PC/01)
  if (variant === 'home-card') {
    return (
      <div className="relative flex h-full w-full overflow-hidden bg-white p-7 font-sans text-[#1E2B2A] gap-7">
        {/* Left column */}
        <div className="flex w-[32%] shrink-0 flex-col gap-5">
          {personal.avatar && (
            <img
              src={personal.avatar}
              alt={personal.fullName}
              className="h-[195px] w-full rounded-[12px] object-cover bg-[#D9E5E6]"
            />
          )}
          <div className="flex-1 rounded-[16px] bg-[#225153] p-6 text-white">
            <h3 className="text-[20px] font-bold tracking-wide">{labels.skills}</h3>
            <div className="mt-5 space-y-5">
              {skills.slice(0, 4).map((sk) => (
                <div key={sk.id}>
                  <div className="text-[16.5px] font-medium">{sk.name}</div>
                  <div className="mt-2 h-2 w-full rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#8CEAD6]"
                      style={{ width: `${sk.level ?? 85}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex-1 py-2">
          <h2 className="text-[38px] font-extrabold leading-tight text-[#0E2121]">
            {personal.fullName}
          </h2>
          <p className="mt-1 text-[22px] font-semibold text-[#225153]">{personal.jobTitle}</p>
          <div className="mt-4 space-y-1.5 text-[16px] text-[#2F3B39]">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#225153]" />
              <span>{personal.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#225153]" />
              <span>{personal.website}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#225153]" />
              <span>{personal.location}</span>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[21px] font-extrabold text-[#0E2121]">{labels.experience}</h3>
              <div className="h-[1.5px] flex-1 bg-[#CEDADA]" />
            </div>
            {experiences.slice(0, 1).map((exp) => (
              <div key={exp.id} className="mt-4">
                <div className="text-[19px] font-bold text-[#0E2121]">
                  • {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                </div>
                <div className="ml-3.5 text-[16.5px] text-[#4E5A58]">{exp.position}</div>
                <ul className="mt-2.5 ml-3.5 space-y-2 text-[16px] text-[#2F3B39]">
                  {exp.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#225153]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[21px] font-extrabold text-[#0E2121]">{labels.education}</h3>
              <div className="h-[1.5px] flex-1 bg-[#CEDADA]" />
            </div>
            {education.slice(0, 1).map((ed) => (
              <div key={ed.id} className="mt-3.5">
                <div className="text-[18.5px] font-bold text-[#0E2121]">• {ed.degree}</div>
                <div className="ml-3.5 text-[16px] text-[#2F3B39]">
                  {ed.school} · {ed.startYear}–{ed.endYear}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Guide Sample Card (PC/13 right sidebar bottom CV — PHẠM TUAN blue/lilac wave)
  if (variant === 'guide-sample') {
    return (
      <div className="relative min-h-[1123px] w-[794px] overflow-hidden bg-white px-9 py-9 font-sans text-[#1E2B2A]">
        <svg
          viewBox="0 0 794 125"
          className="pointer-events-none absolute inset-x-0 top-0 w-full"
          aria-hidden="true"
        >
          <path d="M460,0 L794,0 L794,115 C680,100 580,35 460,0 Z" fill="#D4E4FC" opacity="0.85" />
        </svg>
        <div className="relative z-10">
          <div className="flex items-center gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[175px] w-[175px] shrink-0 rounded-[20px] object-cover shadow-sm"
              />
            )}
            <div className="flex-1">
              <div className="text-[42px] font-extrabold tracking-tight text-[#1941A6]">
                {personal.fullName}
              </div>
              <p className="mt-1 text-[23px] font-bold text-[#EB530D]">{personal.jobTitle}</p>
              <div className="mt-3.5 space-y-1.5 text-[16.5px] text-[#2F3B39]">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{personal.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>{personal.website}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-[1.22fr_0.78fr] gap-7">
            <div>
              <h2 className="border-b-2 border-[#BBD4F8] pb-1.5 text-[21px] font-extrabold text-[#1941A6]">
                {labels.experienceLong}
              </h2>
              {experiences.map((exp) => (
                <div key={exp.id} className="mt-4 ml-2 border-l-2 border-[#BBD4F8] pl-4">
                  <div className="relative text-[19px] font-bold text-[#0E2121]">
                    <span className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#1941A6]" />
                    {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </div>
                  <div className="text-[16px] text-[#4E5A58]">{exp.position}</div>
                  <ul className="mt-2.5 space-y-2 text-[16px] leading-snug text-[#2F3B39]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <h2 className="mt-7 border-b-2 border-[#BBD4F8] pb-1.5 text-[21px] font-extrabold text-[#1941A6]">
                {labels.education}
              </h2>
              {education.map((ed) => (
                <div key={ed.id} className="mt-3.5 ml-2 pl-4">
                  <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                    <span className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full bg-[#1941A6]" />
                    {ed.degree}
                  </div>
                  <div className="mt-1 text-[16px] text-[#2F3B39]">
                    {ed.school} · {ed.startYear}–{ed.endYear}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="border-b-2 border-[#BBD4F8] pb-1.5 text-[21px] font-extrabold text-[#1941A6]">
                  {labels.skills}
                </h2>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {skills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded-full bg-[#EBF2FD] px-3.5 py-1.5 text-[15px] font-medium text-[#1941A6]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>

              {projects.length > 0 && (
                <div>
                  <h2 className="border-b-2 border-[#BBD4F8] pb-1.5 text-[21px] font-extrabold text-[#1941A6]">
                    {labels.projectsLong}
                  </h2>
                  {projects.slice(0, 1).map((p) => (
                    <div key={p.id} className="mt-3.5 flex items-start gap-3">
                      {p.image && (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-[88px] w-[112px] shrink-0 rounded-[8px] object-cover border border-[#D4E4FC]"
                        />
                      )}
                      <div>
                        <div className="text-[16px] font-bold text-[#0E2121]">{p.name}</div>
                        <p className="mt-1 text-[14.5px] leading-snug text-[#2F3B39]">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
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
          <path d="M0,0 L794,0 L794,65 C550,24 260,24 0,72 Z" fill="#D5F6EC" />
        </svg>
        <div className="relative z-10">
          <div className="flex items-start gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[180px] w-[155px] shrink-0 rounded-[16px] object-cover bg-[#DDE9E8]"
              />
            )}
            <div className="flex-1 pt-2">
              <div className="text-[38px] font-extrabold tracking-tight text-[#08362A]">
                {personal.fullName}
              </div>
              <p className="mt-1 text-[23px] font-semibold text-[#187761]">{personal.jobTitle}</p>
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
              <h2 className="border-b-2 border-[#B3E9D8] pb-1.5 text-[23px] font-extrabold text-[#08362A]">
                {labels.experience}
              </h2>
              {experiences.map((exp) => (
                <div key={exp.id} className="mt-4 ml-2 border-l-2 border-[#B3E9D8] pl-4">
                  <div className="relative text-[20px] font-bold text-[#0E2121]">
                    <span className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#187761]" />
                    {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </div>
                  <div className="text-[17px] text-[#4E5A58]">{exp.position}</div>
                  <ul className="mt-2.5 space-y-2 text-[17px] leading-snug text-[#2F3B39]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <h2 className="mt-7 border-b-2 border-[#B3E9D8] pb-1.5 text-[23px] font-extrabold text-[#08362A]">
                {labels.education}
              </h2>
              {education.map((ed) => (
                <div key={ed.id} className="mt-3.5 ml-2 pl-4">
                  <div className="relative text-[19.5px] font-bold text-[#0E2121]">
                    <span className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full bg-[#187761]" />
                    {ed.degree}
                  </div>
                  <div className="mt-1 text-[16.5px] text-[#2F3B39]">
                    {ed.school} · {ed.startYear}–{ed.endYear}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h2 className="border-b-2 border-[#B3E9D8] pb-1.5 text-[23px] font-extrabold text-[#08362A]">
                {labels.skills}
              </h2>
              <div className="mt-4 flex flex-col gap-2.5">
                {skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full bg-[#E5F7F1] px-4 py-1.5 text-[16.5px] font-medium text-[#08362A]"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <img
          src={gallery[0] || ASSETS.auxAnalyticsLaptop}
          alt=""
          className="mt-6 h-[225px] w-full rounded-[14px] object-cover shadow-sm"
        />
      </div>
    );
  }

  // Standard Full A4 Phân tích (PC/02 & PC/04 — Pham Tuan cobalt blue + rising bar chart!)
  const blueMain = colorTheme === 'lilac' ? '#351891' : colorTheme === 'cream' ? '#3A2818' : '#1941A6';
  const blueLine = colorTheme === 'lilac' ? '#B998EE' : colorTheme === 'cream' ? '#D9A77A' : '#8EB5EC';
  const bluePill = colorTheme === 'lilac' ? '#EFE7FC' : colorTheme === 'cream' ? '#FDF3E8' : '#DAE9FC';

  return (
    <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-11 py-10 font-sans text-[#1E2B2A]">
      {/* Top-right blue rising bar chart decoration */}
      <img
        src={ASSETS.auxChartBlue}
        alt=""
        className="pointer-events-none absolute right-6 top-6 w-[215px] opacity-90"
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="max-w-[70%]">
          <div className="text-[42px] font-extrabold leading-tight tracking-tight text-[#0E2121]">
            {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
          </div>
          {hasText(personal.jobTitle) && (
            <p className="mt-1 text-[24px] font-bold" style={{ color: blueMain }}>
              {personal.jobTitle}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-[#2F3B39]">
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
        </div>

        {hasText(personal.summary) && (
          <p
            className="mt-5 rounded-[12px] border-l-4 px-4 py-3 text-[15px] leading-relaxed text-[#2F3B39]"
            style={{ backgroundColor: `${bluePill}66`, borderLeftColor: blueMain }}
          >
            {personal.summary}
          </p>
        )}

        {/* Experience */}
        {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: blueMain }}>
                {labels.experience}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: blueLine }} />
            </div>
            <div className="mt-4 space-y-5">
              {experiences
                .filter((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0)
                .map((exp) => {
                  const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                    .filter(Boolean)
                    .join('–');
                  const bullets = cleanBullets(exp.bullets);
                  return (
                    <div key={exp.id} className="ml-2.5 border-l-2 pl-5" style={{ borderColor: blueLine }}>
                      <div className="relative text-[19px] font-bold text-[#0E2121]">
                        <span
                          className="absolute -left-[26px] top-[7px] h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: blueMain }}
                        />
                        {[exp.company || exp.position, period].filter(Boolean).join(' · ')}
                        <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {hasText(exp.company) && hasText(exp.position) && (
                        <div className="text-[16px] font-medium text-[#3C4A48]">{exp.position}</div>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-2 space-y-1.5 text-[15.5px] leading-[1.45] text-[#2F3B39]">
                          {bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span
                                className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: blueMain }}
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

        {/* Skills */}
        {skills.some((s) => hasText(s.name)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: blueMain }}>
                {labels.skills}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: blueLine }} />
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {skills
                .filter((s) => hasText(s.name))
                .map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full px-4 py-1.5 text-[15px] font-semibold"
                    style={{ backgroundColor: bluePill, color: blueMain }}
                  >
                    {sk.name}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: blueMain }}>
                {labels.projects}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: blueLine }} />
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-4">
              {projects
                .filter((p) => hasText(p.name) || hasText(p.description))
                .map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[12px] border p-3.5"
                    style={{ backgroundColor: '#F8FBFF', borderColor: blueLine }}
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

        {/* Education */}
        {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: blueMain }}>
                {labels.education}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: blueLine }} />
            </div>
            <div className="mt-3.5 space-y-3">
              {education
                .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                .map((ed) => (
                  <div key={ed.id} className="ml-2.5 pl-4">
                    <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                      <span
                        className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: blueMain }}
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

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={{
            ...theme,
            heading: blueMain,
            line: blueLine,
            dot: blueMain,
            chipBg: '#F4F8FE',
            chipBorder: blueLine,
            chipText: blueMain,
          }}
          showTrustBadges={showTrustBadges}
        />

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={blueMain}
          borderColor={blueLine}
          bgColor="#F4F8FE"
        />
      </div>

      {/* Subtle analytical rising bars footer */}
      <svg
        viewBox="0 0 794 92"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
        aria-hidden="true"
      >
        <path
          d="M0,70 C240,95 520,25 794,10 L794,92 L0,92 Z"
          fill={bluePill}
          opacity="0.72"
        />
      </svg>
    </div>
  );
};
