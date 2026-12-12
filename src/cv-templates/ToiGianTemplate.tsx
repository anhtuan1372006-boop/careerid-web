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

export type ToiGianVariant = 'standard' | 'home-card' | 'detail-similar' | 'monochrome-minimal';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  variant?: ToiGianVariant;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const ToiGianTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  variant = 'standard',
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.lilac;
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies, gallery } = data;

  // Monochrome minimal (PC/07 card 4 & PC/11 card 2)
  if (variant === 'monochrome-minimal') {
    return (
      <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-12 py-11 font-sans text-[#1B2222]">
        <div>
          <div className="flex items-start justify-between gap-6 border-b border-[#DCDCDC] pb-6">
            <div className="flex items-center gap-5">
              {personal.avatar && (
                <img
                  src={personal.avatar}
                  alt={personal.fullName}
                  className="h-[116px] w-[116px] rounded-full object-cover ring-2 ring-[#E5E5E5]"
                />
              )}
              <div>
                <div className="text-[42px] font-extrabold tracking-tight text-[#0E2121]">
                  {personal.fullName}
                </div>
                <p className="mt-1.5 text-[21px] font-semibold text-[#2F3B39]">
                  {personal.jobTitle}
                </p>
              </div>
            </div>
            <div className="space-y-2 text-[15.5px] text-[#2F3B39]">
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

          <div className="mt-9">
            <h2 className="border-b border-[#DCDCDC] pb-2 text-[23px] font-extrabold text-[#0E2121]">
              {labels.experience}
            </h2>
            {experiences.map((exp) => (
              <div key={exp.id} className="mt-5 ml-2 border-l-2 border-[#D0D5D5] pl-5">
                <div className="relative text-[21px] font-bold text-[#0E2121]">
                  <span className="absolute -left-[26px] top-[8px] h-2.5 w-2.5 rounded-full bg-[#1E2B2A]" />
                  {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                </div>
                <div className="text-[18px] text-[#4E5A58]">{exp.position}</div>
                <ul className="mt-3 space-y-2 text-[17.5px] leading-relaxed text-[#2F3B39]">
                  {exp.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E2B2A]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h2 className="border-b border-[#DCDCDC] pb-2 text-[23px] font-extrabold text-[#0E2121]">
              {labels.education}
            </h2>
            {education.map((ed) => (
              <div key={ed.id} className="mt-4 ml-2 pl-4">
                <div className="relative text-[20px] font-bold text-[#0E2121]">
                  <span className="absolute -left-4 top-[8px] h-2.5 w-2.5 rounded-full bg-[#1E2B2A]" />
                  {ed.degree}
                </div>
                <div className="mt-1 text-[17.5px] text-[#2F3B39]">
                  {ed.school} · {ed.startYear}–{ed.endYear}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h2 className="border-b border-[#DCDCDC] pb-2 text-[23px] font-extrabold text-[#0E2121]">
              {labels.skills}
            </h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {skills.map((sk) => (
                <span
                  key={sk.id}
                  className="rounded-full border border-[#D4D7D6] bg-[#F7F8F8] px-5 py-2 text-[17px] font-medium text-[#1E2B2A]"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {gallery[0] && (
          <img
            src={gallery[0]}
            alt=""
            className="mt-8 h-[175px] w-full rounded-[10px] object-cover grayscale"
          />
        )}
      </div>
    );
  }

  // Home card 2 (PC/01)
  if (variant === 'home-card') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#FFFEFC] px-9 py-9 font-sans text-[#1E2B2A]">
        <div className="flex items-start gap-6">
          {personal.avatar && (
            <img
              src={personal.avatar}
              alt={personal.fullName}
              className="h-[145px] w-[145px] shrink-0 rounded-full object-cover ring-4 ring-[#ECE8E2]"
            />
          )}
          <div className="flex-1">
            <h2 className="text-[36px] font-extrabold leading-tight text-[#0E2121]">
              {personal.fullName}
            </h2>
            <p className="mt-1 text-[21px] font-semibold text-[#2F3B39]">{personal.jobTitle}</p>
            <div className="mt-4 space-y-1.5 text-[15.5px] text-[#2F3B39]">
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
            <div className="flex items-center gap-3">
              <h3 className="text-[21px] font-extrabold text-[#0E2121]">{labels.experience}</h3>
              <div className="h-[1.5px] flex-1 bg-[#D8D4CE]" />
            </div>
            {experiences.slice(0, 1).map((exp) => (
              <div key={exp.id} className="mt-4">
                <div className="text-[19px] font-bold text-[#0E2121]">
                  • {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                </div>
                <div className="ml-3.5 text-[16.5px] text-[#4E5A58]">{exp.position}</div>
                <ul className="mt-2.5 ml-3.5 space-y-2 text-[16px] leading-snug text-[#2F3B39]">
                  {exp.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0E2121]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="mt-7 flex items-center gap-3">
              <h3 className="text-[21px] font-extrabold text-[#0E2121]">{labels.education}</h3>
              <div className="h-[1.5px] flex-1 bg-[#D8D4CE]" />
            </div>
            {education.slice(0, 1).map((ed) => (
              <div key={ed.id} className="mt-3">
                <div className="text-[18.5px] font-bold text-[#0E2121]">• {ed.degree}</div>
                <div className="ml-3.5 text-[15.5px] text-[#2F3B39]">
                  {ed.school} · {ed.startYear}–{ed.endYear}
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[21px] font-extrabold text-[#0E2121]">{labels.skills}</h3>
              <div className="h-[1.5px] flex-1 bg-[#D8D4CE]" />
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {skills.map((sk) => (
                <span
                  key={sk.id}
                  className="rounded-full border border-[#D6D1CA] bg-white px-4 py-1.5 text-[16px] font-medium text-[#1E2B2A]"
                >
                  {sk.name}
                </span>
              ))}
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
          <path d="M0,0 L794,0 L794,65 C550,24 260,24 0,72 Z" fill="#EFE4FD" />
        </svg>

        <div className="relative z-10">
          <div className="flex items-start gap-6">
            {personal.avatar && (
              <img
                src={personal.avatar}
                alt={personal.fullName}
                className="h-[195px] w-[160px] shrink-0 rounded-[18px] object-cover shadow-sm"
              />
            )}
            <div className="flex-1 pt-2">
              <div className="text-[38px] font-extrabold tracking-tight text-[#0E2121]">
                {personal.fullName}
              </div>
              <p className="mt-1 text-[23px] font-semibold text-[#EB530D]">{personal.jobTitle}</p>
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
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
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
          src={gallery[0] || ASSETS.auxWireframe2}
          alt=""
          className="mt-6 h-[225px] w-full rounded-[14px] object-cover shadow-sm"
        />
      </div>
    );
  }

  // Standard Full A4 Tối giản (PC/02 & PC/04 — Minh Anh Tran lilac theme!)
  const accentPurple = colorTheme === 'mint' ? '#08362A' : colorTheme === 'cream' ? '#3A2818' : '#351891';
  const accentLine = colorTheme === 'mint' ? '#5FD3B8' : colorTheme === 'cream' ? '#D9A77A' : '#B794EC';
  const topWave = colorTheme === 'mint' ? '#A6F3E3' : colorTheme === 'cream' ? '#F8E3CC' : '#DCCBF7';
  const pillBg = colorTheme === 'mint' ? '#E8FAF5' : colorTheme === 'cream' ? '#FDF3E8' : '#EFE7FC';

  return (
    <div
      className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden px-11 py-9 font-sans text-[#1E2B2A]"
      style={{ backgroundColor: theme.paperBg }}
    >
      {/* Top lilac swoop */}
      <svg
        viewBox="0 0 794 140"
        className="pointer-events-none absolute inset-x-0 top-0 w-full"
        aria-hidden="true"
      >
        <path d="M0,0 L794,0 L794,76 C560,24 270,136 0,94 Z" fill={topWave} opacity="0.72" />
      </svg>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start gap-6 pt-2">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CV'}
            sizeClass="h-[158px] w-[142px]"
            roundedClass="rounded-[20px]"
            accentBg={pillBg}
            accentText={accentPurple}
            ringColor={topWave}
          />
          <div className="min-w-0 flex-1 pt-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[38px] font-extrabold leading-[1.08] tracking-tight text-[#0E2121]">
                  {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
                </div>
                {hasText(personal.jobTitle) && (
                  <p className="mt-2 text-[21px] font-bold" style={{ color: accentPurple }}>
                    {personal.jobTitle}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 text-[14.5px] text-[#2F3B39]">
                {hasText(personal.email) && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>{personal.email}</span>
                  </div>
                )}
                {hasText(personal.phone) && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" />
                    <span>{personal.phone}</span>
                  </div>
                )}
                {hasText(personal.website) && (
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 shrink-0" />
                    <span>{personal.website}</span>
                  </div>
                )}
                {hasText(personal.location) && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{personal.location}</span>
                  </div>
                )}
              </div>
            </div>
            {hasText(personal.summary) && (
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#2F3B39]">{personal.summary}</p>
            )}
          </div>
        </div>

        {/* Experience */}
        {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: accentPurple }}>
                {labels.experience}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: accentLine }} />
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
                    <div key={exp.id} className="ml-2.5 border-l-2 pl-5" style={{ borderColor: accentLine }}>
                      <div className="relative text-[19px] font-bold text-[#0E2121]">
                        <span
                          className="absolute -left-[26px] top-[7px] h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: accentPurple }}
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
                                style={{ backgroundColor: accentPurple }}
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
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: accentPurple }}>
                {labels.skills}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: accentLine }} />
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {skills
                .filter((s) => hasText(s.name))
                .map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full border px-4 py-1.5 text-[15px] font-medium"
                    style={{
                      backgroundColor: pillBg,
                      borderColor: accentLine,
                      color: accentPurple,
                    }}
                  >
                    {sk.name}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* Education + optional gallery */}
        {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
          <div className={`mt-7 grid items-end gap-5 ${gallery[0] ? 'grid-cols-[1.1fr_0.9fr]' : 'grid-cols-1'}`}>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: accentPurple }}>
                  {labels.education}
                </h2>
                <div className="h-[2px] flex-1" style={{ backgroundColor: accentLine }} />
              </div>
              <div className="mt-3.5 space-y-3">
                {education
                  .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                  .map((ed) => (
                    <div key={ed.id} className="ml-2.5 pl-4">
                      <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                        <span
                          className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: accentPurple }}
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
            {gallery[0] && (
              <img
                src={gallery[0]}
                alt=""
                className="h-[190px] w-full rounded-[14px] object-cover shadow-md"
              />
            )}
          </div>
        )}

        {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
          <div className="mt-7">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[22px] font-extrabold tracking-wide" style={{ color: accentPurple }}>
                {labels.projects}
              </h2>
              <div className="h-[2px] flex-1" style={{ backgroundColor: accentLine }} />
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-4">
              {projects
                .filter((p) => hasText(p.name) || hasText(p.description))
                .map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[12px] border p-3.5"
                    style={{ backgroundColor: pillBg, borderColor: accentLine }}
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
            heading: accentPurple,
            line: accentLine,
            dot: accentPurple,
            chipBg: pillBg,
            chipBorder: accentLine,
            chipText: accentPurple,
          }}
          showTrustBadges={showTrustBadges}
        />

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={accentPurple}
          borderColor={accentLine}
          bgColor={pillBg}
        />
      </div>

      {/* Bottom accent wave */}
      <svg
        viewBox="0 0 794 52"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
        aria-hidden="true"
      >
        <path d="M0,20 C260,54 530,8 794,30 L794,52 L0,52 Z" fill={topWave} opacity="0.65" />
      </svg>
    </div>
  );
};
