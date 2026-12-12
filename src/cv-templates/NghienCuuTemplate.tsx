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

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  wideBanner?: boolean;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const NghienCuuTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  wideBanner = false,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.cream;
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies, gallery } = data;
  const accent = colorTheme === 'lilac' ? '#351891' : colorTheme === 'mint' ? '#08362A' : '#EB530D';
  const softBg = colorTheme === 'lilac' ? '#EFE7FC' : colorTheme === 'mint' ? '#D6F7EC' : '#FDE5C8';

  if (wideBanner) {
    // Matches the wide horizontal bottom card on PC/02 for Thao Vu
    return (
      <div className="relative flex h-full w-full overflow-hidden bg-white px-7 py-5 font-sans text-[#1E2B2A]">
        <div
          className="pointer-events-none absolute left-0 top-0 h-28 w-28 rounded-br-[80px]"
          style={{ backgroundColor: softBg }}
        />
        <div className="relative z-10 flex w-full items-start gap-6">
          <img
            src={personal.avatar || ASSETS.thaoVuAvatar}
            alt={personal.fullName}
            className="h-[190px] w-[165px] shrink-0 rounded-[18px] object-cover shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="whitespace-nowrap text-[31px] font-extrabold leading-none text-[#0E2121]">
                  {personal.fullName}
                </h2>
                <p className="mt-1 whitespace-nowrap text-[20px] font-semibold" style={{ color: accent }}>
                  {personal.jobTitle}
                </p>
              </div>
              <div className="space-y-1 text-[14.5px] text-[#2F3B39]">
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{personal.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" />
                  <span>{personal.website}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{personal.location}</span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-3">
                <h3 className="text-[20px] font-extrabold text-[#0E2121]">{labels.experience}</h3>
                <div className="h-[1.5px] flex-1 bg-[#E5DDD4]" />
              </div>
              {experiences.slice(0, 1).map((exp) => (
                <div key={exp.id} className="mt-2.5 flex items-center gap-2 text-[18px] font-bold text-[#0E2121]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                  <span>
                    {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <img
            src={gallery[0] || ASSETS.auxStickyNotes}
            alt=""
            className="h-[195px] w-[210px] shrink-0 rounded-[14px] object-cover shadow-sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-11 py-10 font-sans text-[#1E2B2A]">
      <div
        className="pointer-events-none absolute left-0 top-0 h-44 w-48 rounded-br-[120px]"
        style={{ backgroundColor: softBg, opacity: 0.7 }}
      />

      <div className="relative z-10">
        <div className="flex items-start gap-6">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CV'}
            sizeClass="h-[164px] w-[148px]"
            roundedClass="rounded-[20px]"
            accentBg={softBg}
            accentText={accent}
            ringColor={softBg}
          />
          <div className="flex-1 pt-2">
            <div className="text-[38px] font-extrabold leading-tight text-[#0E2121]">
              {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
            </div>
            {hasText(personal.jobTitle) && (
              <p className="mt-1 text-[22px] font-bold" style={{ color: accent }}>
                {personal.jobTitle}
              </p>
            )}
            <div className="mt-4 space-y-1.5 text-[15px] text-[#2F3B39]">
              {hasText(personal.email) && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{personal.email}</span>
                </div>
              )}
              {hasText(personal.phone) && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>{personal.phone}</span>
                </div>
              )}
              {hasText(personal.website) && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>{personal.website}</span>
                </div>
              )}
              {hasText(personal.location) && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{personal.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {hasText(personal.summary) && (
          <p className="mt-6 rounded-[14px] bg-[#FDF8F2] p-4 text-[15px] leading-relaxed text-[#2F3B39] border border-[#F0E3D3]">
            {personal.summary}
          </p>
        )}

        <div className="mt-7 grid grid-cols-[1.28fr_0.72fr] gap-7">
          <div>
            {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
              <>
                <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
                  {labels.experience}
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
                        <div key={exp.id} className="ml-2 border-l-2 pl-4" style={{ borderColor: softBg }}>
                          <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                            <span
                              className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: accent }}
                            />
                            {[exp.company || exp.position, period].filter(Boolean).join(' · ')}
                            <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                          </div>
                          {hasText(exp.company) && hasText(exp.position) && (
                            <div className="text-[15.5px] text-[#4E5A58]">{exp.position}</div>
                          )}
                          {bullets.length > 0 && (
                            <ul className="mt-2 space-y-1.5 text-[15px] text-[#2F3B39]">
                              {bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span
                                    className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: accent }}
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
              </>
            )}

            {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
              <>
                <h2 className="mt-7 border-b-2 pb-1.5 text-[21px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
                  {labels.education}
                </h2>
                <div className="mt-4 space-y-3">
                  {education
                    .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                    .map((ed) => (
                      <div key={ed.id} className="ml-2 pl-4">
                        <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                          <span
                            className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: accent }}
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
              </>
            )}
          </div>

          <div className="space-y-6">
            {skills.some((s) => hasText(s.name)) && (
              <div>
                <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
                  {labels.skills}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skills
                    .filter((s) => hasText(s.name))
                    .map((sk) => (
                      <span
                        key={sk.id}
                        className="rounded-full px-3.5 py-1.5 text-[14.5px] font-medium"
                        style={{ backgroundColor: softBg, color: '#1E2B2A' }}
                      >
                        {sk.name}
                      </span>
                    ))}
                </div>
              </div>
            )}

            {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
              <div>
                <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
                  {labels.projects}
                </h2>
                <div className="mt-3 space-y-3">
                  {projects
                    .filter((p) => hasText(p.name) || hasText(p.description))
                    .map((p) => (
                      <div key={p.id} className="rounded-[12px] bg-[#FDF8F2] p-3 border border-[#F0E3D3]">
                        <div className="text-[15px] font-bold text-[#0E2121]">
                          {p.name}
                          <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                        </div>
                        {hasText(p.description) && (
                          <p className="mt-1 text-[13.5px] text-[#2F3B39]">{p.description}</p>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {gallery[0] && (
              <img
                src={gallery[0]}
                alt=""
                className="h-[225px] w-full rounded-[14px] object-cover shadow-md"
              />
            )}
          </div>
        </div>

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={{
            ...theme,
            heading: accent,
            line: softBg,
            dot: accent,
            chipBg: '#FDF8F2',
            chipBorder: softBg,
            chipText: '#1E2B2A',
          }}
          showTrustBadges={showTrustBadges}
        />

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor={accent}
          borderColor={softBg}
          bgColor="#FDF8F2"
        />
      </div>
    </div>
  );
};
