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

interface StyleProps {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
}

/**
 * Display Style: "Hiện đại" (clean crisp blue headers, minimalist modern layout)
 */
export const HienDaiStyleTemplate: React.FC<StyleProps> = ({
  data,
  colorTheme,
  language,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const labels = CV_LABELS[language];
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.mint;
  const { personal, experiences, education, skills, projects, activities, certificates, awards, hobbies } = data;
  const validExps = experiences.filter(
    (e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0,
  );
  const validEdus = education.filter((e) => hasText(e.degree) || hasText(e.school));
  const validSkills = skills.filter((s) => hasText(s.name));
  const validProjects = projects.filter((p) => hasText(p.name) || hasText(p.description));

  return (
    <div className="flex min-h-[1123px] w-[794px] flex-col justify-between bg-white px-12 py-11 font-sans text-[#1E2B2A]">
      <div>
        <div className="mb-8 h-1.5 w-full rounded-full bg-gradient-to-r from-[#1941A6] via-[#4C7CE0] to-[#A6F3E3]" />

        <div className="flex items-center gap-7">
          <CvAvatar
            src={personal.avatar}
            name={personal.fullName || 'CV'}
            sizeClass="h-[126px] w-[126px]"
            roundedClass="rounded-full"
            accentBg="#EBF2FD"
            accentText="#1941A6"
            ringColor="#D4E4FC"
          />
          <div className="flex-1">
            <div className="text-[40px] font-extrabold leading-tight tracking-tight text-[#1941A6]">
              {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
            </div>
            {hasText(personal.jobTitle) && (
              <p className="mt-1 text-[21px] font-semibold text-[#2F3B39]">{personal.jobTitle}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[14.5px] text-[#4E5A58]">
              {hasText(personal.email) && (
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-[#1941A6]" />
                  {personal.email}
                </span>
              )}
              {hasText(personal.phone) && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-[#1941A6]" />
                  {personal.phone}
                </span>
              )}
              {hasText(personal.website) && (
                <span className="flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-[#1941A6]" />
                  {personal.website}
                </span>
              )}
              {hasText(personal.location) && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#1941A6]" />
                  {personal.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {hasText(personal.summary) && (
          <p className="mt-6 border-l-4 border-[#1941A6] bg-[#F4F8FE] px-5 py-3.5 text-[15.5px] leading-relaxed text-[#2F3B39]">
            {personal.summary}
          </p>
        )}

        {validExps.length > 0 && (
          <section className="mt-8">
            <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
              {labels.experienceLong}
            </h2>
            <div className="mt-4 space-y-5">
              {validExps.map((exp) => {
                const bullets = cleanBullets(exp.bullets);
                const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                  .filter(Boolean)
                  .join(' – ');
                return (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-[18px] font-bold text-[#0E2121]">
                        {exp.company}
                        {hasText(exp.company) && hasText(exp.position) ? ' — ' : ''}
                        {hasText(exp.position) && (
                          <span className="font-semibold text-[#1941A6]">{exp.position}</span>
                        )}
                        <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {period && (
                        <div className="shrink-0 text-[14px] font-semibold text-[#64748B]">
                          {period}
                        </div>
                      )}
                    </div>
                    {bullets.length > 0 && (
                      <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed text-[#2F3B39]">
                        {bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1941A6]" />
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

        {(validEdus.length > 0 || validSkills.length > 0) && (
          <div className={`mt-8 grid gap-8 ${validEdus.length > 0 && validSkills.length > 0 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {validEdus.length > 0 && (
              <section>
                <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
                  {labels.education}
                </h2>
                <div className="mt-4 space-y-3">
                  {validEdus.map((ed) => (
                    <div key={ed.id}>
                      <div className="text-[17px] font-bold text-[#0E2121]">{ed.degree}</div>
                      {hasText(ed.school) && (
                        <div className="text-[14.5px] text-[#2F3B39]">{ed.school}</div>
                      )}
                      {(ed.startYear || ed.endYear) && (
                        <div className="text-[13.5px] text-[#64748B]">
                          {[ed.startYear, ed.endYear].filter(Boolean).join(' – ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {validSkills.length > 0 && (
              <section>
                <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
                  {labels.skills}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {validSkills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded-md bg-[#EBF2FD] px-3.5 py-1.5 text-[14px] font-semibold text-[#1941A6]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {validProjects.length > 0 && (
          <section className="mt-8">
            <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
              {labels.projectsLong}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-5">
              {validProjects.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#E2ECFB] bg-[#FAFCFF] p-4">
                  <div className="text-[16.5px] font-bold text-[#0E2121]">
                    {p.name}
                    <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                  </div>
                  {hasText(p.description) && (
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#2F3B39]">{p.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <CvExtraSections
          activities={activities}
          certificates={certificates}
          awards={awards}
          hobbies={hobbies}
          language={language}
          theme={{
            ...theme,
            heading: '#1941A6',
            line: '#D4E4FC',
            dot: '#1941A6',
            chipBg: '#F4F8FE',
            chipBorder: '#D4E4FC',
            chipText: '#1941A6',
          }}
          showTrustBadges={showTrustBadges}
        />
      </div>

      <CvQrFooter
        url={qrUrl}
        label={qrLabel}
        language={language}
        accentColor="#1941A6"
        borderColor="#D4E4FC"
        bgColor="#F4F8FE"
      />
    </div>
  );
};

/**
 * Display Style: "Biên tập" (warm cream editorial serif magazine style)
 */
export const BienTapStyleTemplate: React.FC<StyleProps> = ({
  data,
  colorTheme,
  language,
  qrUrl,
  qrLabel,
  showTrustBadges = false,
}) => {
  const labels = CV_LABELS[language];
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.cream;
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

  const validExps = experiences.filter(
    (e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0,
  );
  const validEdus = education.filter((e) => hasText(e.degree) || hasText(e.school));
  const validSkills = skills.filter((s) => hasText(s.name));
  const validProjects = projects.filter((p) => hasText(p.name) || hasText(p.description));

  return (
    <div className="flex min-h-[1123px] w-[794px] flex-col justify-between bg-[#FBF6EE] px-12 py-11 font-serif text-[#241E18]">
      <div>
        <div className="border-b-2 border-[#241E18] pb-5">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="text-[44px] font-bold leading-none tracking-tight text-[#1A1410]">
                {personal.fullName || (language === 'en' ? 'YOUR NAME' : 'HỌ VÀ TÊN')}
              </div>
              {hasText(personal.jobTitle) && (
                <p className="mt-2 font-sans text-[18px] font-semibold tracking-wide text-[#B8501A] uppercase">
                  {personal.jobTitle}
                </p>
              )}
            </div>
            <div className="space-y-1 text-right font-sans text-[13.5px] text-[#5C5044]">
              {hasText(personal.email) && <div>{personal.email}</div>}
              {hasText(personal.phone) && <div>{personal.phone}</div>}
              {hasText(personal.website) && <div>{personal.website}</div>}
              {hasText(personal.location) && <div>{personal.location}</div>}
            </div>
          </div>
        </div>

        {hasText(personal.summary) && (
          <p className="mt-6 text-[16px] italic leading-relaxed text-[#3E352C]">
            “{personal.summary}”
          </p>
        )}

        <div className="mt-8 grid grid-cols-[1.25fr_0.75fr] gap-10">
          <div>
            {validExps.length > 0 && (
              <div>
                <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                  {labels.experienceLong}
                </h2>
                <div className="mt-5 space-y-6">
                  {validExps.map((exp) => {
                    const bullets = cleanBullets(exp.bullets);
                    const period = [exp.startYear, exp.current ? labels.present : exp.endYear]
                      .filter(Boolean)
                      .join(' – ');
                    return (
                      <div key={exp.id}>
                        <div className="text-[18.5px] font-bold text-[#1A1410]">
                          {exp.company || exp.position}
                          <CvTrustPill level={exp.trustLevel} show={showTrustBadges} language={language} />
                        </div>
                        <div className="font-sans text-[14px] font-medium text-[#7A6B5C]">
                          {[exp.company ? exp.position : '', period].filter(Boolean).join(' · ')}
                        </div>
                        {bullets.length > 0 && (
                          <ul className="mt-2 space-y-1.5 font-sans text-[14.5px] leading-relaxed text-[#352E27]">
                            {bullets.map((b, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8501A]" />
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

            {validProjects.length > 0 && (
              <div className="mt-8">
                <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                  {labels.projectsLong}
                </h2>
                <div className="mt-4 space-y-3.5">
                  {validProjects.map((p) => (
                    <div key={p.id}>
                      <div className="text-[17.5px] font-bold text-[#1A1410]">
                        {p.name}
                        <CvTrustPill level={p.trustLevel} show={showTrustBadges} language={language} />
                      </div>
                      {hasText(p.description) && (
                        <p className="mt-1 font-sans text-[14px] leading-relaxed text-[#352E27]">
                          {p.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8 border-l border-[#E0D4C3] pl-8">
            {validEdus.length > 0 && (
              <div>
                <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                  {labels.education}
                </h2>
                <div className="mt-4 space-y-4">
                  {validEdus.map((ed) => (
                    <div key={ed.id}>
                      <div className="text-[17px] font-bold text-[#1A1410]">{ed.degree}</div>
                      {hasText(ed.school) && (
                        <div className="mt-0.5 font-sans text-[14px] text-[#3E352C]">{ed.school}</div>
                      )}
                      {(ed.startYear || ed.endYear) && (
                        <div className="font-sans text-[13px] text-[#7A6B5C]">
                          {[ed.startYear, ed.endYear].filter(Boolean).join(' – ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {validSkills.length > 0 && (
              <div>
                <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                  {labels.skills}
                </h2>
                <div className="mt-4 flex flex-col gap-2 font-sans text-[14.5px] text-[#2B241D]">
                  {validSkills.map((sk) => (
                    <div key={sk.id} className="border-b border-dotted border-[#D5C6B2] pb-1">
                      {sk.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="font-sans">
          <CvExtraSections
            activities={activities}
            certificates={certificates}
            awards={awards}
            hobbies={hobbies}
            language={language}
            theme={{
              ...theme,
              heading: '#8B4C20',
              line: '#CBBBA6',
              dot: '#B8501A',
              chipBg: '#F6EDE0',
              chipBorder: '#E0D4C3',
              chipText: '#241E18',
            }}
            showTrustBadges={showTrustBadges}
          />
        </div>
      </div>

      <div className="font-sans">
        {(gallery[0] || gallery[1]) && (
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#D8CBB8] pt-5">
            {gallery[0] && (
              <img src={gallery[0]} alt="" className="h-[175px] w-full rounded-[6px] object-cover" />
            )}
            {gallery[1] && (
              <img src={gallery[1]} alt="" className="h-[175px] w-full rounded-[6px] object-cover" />
            )}
          </div>
        )}

        <CvQrFooter
          url={qrUrl}
          label={qrLabel}
          language={language}
          accentColor="#8B4C20"
          borderColor="#D8CBB8"
          bgColor="#F6EDE0"
        />
      </div>
    </div>
  );
};
