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
  blogSample?: boolean;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

export const KyThuatTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  wideBanner = false,
  blogSample = false,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.mint;
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies, gallery } = data;
  const accent = colorTheme === 'lilac' ? '#351891' : colorTheme === 'cream' ? '#6D4320' : '#2E7D32';
  const softBg = colorTheme === 'lilac' ? '#EFE7FC' : colorTheme === 'cream' ? '#F8E3CC' : '#DCEFD8';

  if (wideBanner) {
    // Matches the wide horizontal bottom card on PC/02 for Hoang Vo
    return (
      <div className="relative flex h-full w-full overflow-hidden bg-white px-7 py-5 font-sans text-[#1E2B2A]">
        <div
          className="pointer-events-none absolute left-0 top-0 h-28 w-28 rounded-br-[80px]"
          style={{ backgroundColor: softBg }}
        />
        <div className="relative z-10 flex w-full items-start gap-6">
          <img
            src={personal.avatar || ASSETS.hoangVoAvatar}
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
                <div className="h-[1.5px] flex-1 bg-[#D8E2D7]" />
              </div>
              {experiences.slice(0, 1).map((exp) => (
                <div key={exp.id} className="mt-2.5 flex items-center gap-2 text-[18px] font-bold text-[#0E2121]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EB530D]" />
                  <span>
                    FormLab · 2022–2025
                  </span>
                </div>
              ))}
            </div>
          </div>
          <img
            src={gallery[0] || ASSETS.auxWoodChair}
            alt=""
            className="h-[195px] w-[235px] shrink-0 rounded-[14px] object-cover shadow-sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[1123px] w-[794px] flex-col justify-between overflow-hidden bg-white px-10 py-9 font-sans text-[#1E2B2A]">
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-6 border-b border-[#E3E7E5] pb-6">
          <div className="flex items-center gap-5">
            <CvAvatar
              src={personal.avatar}
              name={personal.fullName || 'CV'}
              sizeClass="h-[128px] w-[128px]"
              roundedClass="rounded-[20px]"
              accentBg={softBg}
              accentText={accent}
              ringColor={softBg}
            />
            <div>
              <div className="text-[38px] font-extrabold leading-tight text-[#0E2121]">
                {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
              </div>
              {hasText(personal.jobTitle) && (
                <p className="mt-1.5 text-[21px] font-semibold text-[#EB530D]">{personal.jobTitle}</p>
              )}
            </div>
          </div>
          <div className="space-y-1.5 text-[14.5px] text-[#2F3B39]">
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

        {hasText(personal.summary) && (
          <p className="mt-5 rounded-[12px] bg-[#F4FAF6] px-4 py-3 text-[15px] leading-relaxed text-[#2F3B39] border border-[#DCEFD8]">
            {personal.summary}
          </p>
        )}

        <div className="mt-7 grid grid-cols-[1.28fr_0.72fr] gap-8">
          <div>
            {experiences.some((e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0) && (
              <>
                <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#08362A]" style={{ borderColor: '#5FD3B8' }}>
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
                        <div key={exp.id} className="ml-2 border-l-2 border-[#F3C7A8] pl-4">
                          <div className="relative text-[18.5px] font-bold text-[#0E2121]">
                            <span className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full bg-[#EB530D]" />
                            {[exp.company || exp.position, period].filter(Boolean).join(' · ')}
                            <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                          </div>
                          {hasText(exp.company) && hasText(exp.position) && (
                            <div className="text-[15.5px] text-[#4E5A58]">{exp.position}</div>
                          )}
                          {bullets.length > 0 && (
                            <ul className="mt-2 space-y-1.5 text-[15px] leading-snug text-[#2F3B39]">
                              {bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB530D]" />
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

            {projects.some((p) => hasText(p.name) || hasText(p.description)) && (
              <div className="mt-7">
                <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#08362A]" style={{ borderColor: '#5FD3B8' }}>
                  {labels.projects}
                </h2>
                {projects
                  .filter((p) => hasText(p.name) || hasText(p.description))
                  .map((p) => (
                    <div key={p.id} className="mt-4 flex items-start gap-4">
                      {p.image && (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-[108px] w-[138px] shrink-0 rounded-[12px] object-cover shadow-sm"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[17.5px] font-bold text-[#0E2121]">
                          {p.name}
                          <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                        </div>
                        {hasText(p.role) && (
                          <p className="mt-1 text-[14px] text-[#2F3B39]">
                            <span className="font-semibold text-[#EB530D]">• {labels.rolePrefix}</span>{' '}
                            {p.role}
                          </p>
                        )}
                        {hasText(p.result) && (
                          <p className="mt-1 text-[14px] text-[#2F3B39]">
                            <span className="font-semibold text-[#EB530D]">• {labels.resultPrefix}</span>{' '}
                            {p.result}
                          </p>
                        )}
                        {!hasText(p.role) && hasText(p.description) && (
                          <p className="mt-1 text-[14.5px] text-[#2F3B39]">{p.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between">
            <div className="space-y-7">
              {skills.some((s) => hasText(s.name)) && (
                <div>
                  <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#08362A]" style={{ borderColor: '#5FD3B8' }}>
                    {labels.skills}
                  </h2>
                  <ul className="mt-3.5 space-y-2 text-[15px] text-[#2F3B39]">
                    {skills
                      .filter((s) => hasText(s.name))
                      .map((sk) => (
                        <li key={sk.id} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#08362A]" />
                          <span>{sk.name}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {education.some((ed) => hasText(ed.degree) || hasText(ed.school)) && (
                <div>
                  <h2 className="border-b-2 pb-1.5 text-[21px] font-extrabold text-[#08362A]" style={{ borderColor: '#5FD3B8' }}>
                    {labels.education}
                  </h2>
                  {education
                    .filter((ed) => hasText(ed.degree) || hasText(ed.school))
                    .map((ed) => (
                      <div key={ed.id} className="mt-3.5">
                        <div className="text-[17px] font-bold text-[#0E2121]">• {ed.degree}</div>
                        {hasText(ed.school) && (
                          <div className="mt-0.5 ml-3 text-[14.5px] text-[#2F3B39]">{ed.school}</div>
                        )}
                        {(ed.startYear || ed.endYear) && (
                          <div className="ml-3 text-[14px] text-[#55605E]">
                            {[ed.startYear, ed.endYear].filter(Boolean).join('–')}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {blogSample ? (
              <img
                src={ASSETS.auxChairLineart}
                alt=""
                className="ml-auto mt-6 w-[140px] opacity-85"
              />
            ) : gallery[0] ? (
              <img
                src={gallery[0]}
                alt=""
                className="mt-6 h-[180px] w-full rounded-[14px] object-cover shadow-sm"
              />
            ) : null}
          </div>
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
          accentColor="#08362A"
          borderColor="#C7E8DF"
          bgColor="#F4FAF6"
        />
      </div>
    </div>
  );
};
