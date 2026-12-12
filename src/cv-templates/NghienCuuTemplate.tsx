import React from 'react';
import { Globe, Mail, MapPin } from 'lucide-react';
import { ASSETS } from '@/assets';
import type { ColorTheme, CvData, CvLanguage } from '@/types/cv';
import { CV_LABELS } from './themes';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
  wideBanner?: boolean;
}

export const NghienCuuTemplate: React.FC<Props> = ({
  data,
  colorTheme,
  language,
  wideBanner = false,
}) => {
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, gallery } = data;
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
          {personal.avatar && (
            <img
              src={personal.avatar}
              alt={personal.fullName}
              className="h-[185px] w-[165px] shrink-0 rounded-[20px] object-cover shadow-md ring-4 ring-white"
            />
          )}
          <div className="flex-1 pt-2">
            <div className="text-[42px] font-extrabold leading-tight text-[#0E2121]">
              {personal.fullName}
            </div>
            <p className="mt-1 text-[23px] font-bold" style={{ color: accent }}>
              {personal.jobTitle}
            </p>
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

        {personal.summary && (
          <p className="mt-6 rounded-[14px] bg-[#FDF8F2] p-4 text-[15.5px] leading-relaxed text-[#2F3B39] border border-[#F0E3D3]">
            {personal.summary}
          </p>
        )}

        <div className="mt-8 grid grid-cols-[1.28fr_0.72fr] gap-7">
          <div>
            <h2 className="border-b-2 pb-1.5 text-[22px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
              {labels.experience}
            </h2>
            <div className="mt-4 space-y-5">
              {experiences.map((exp) => (
                <div key={exp.id} className="ml-2 border-l-2 pl-4" style={{ borderColor: softBg }}>
                  <div className="relative text-[19px] font-bold text-[#0E2121]">
                    <span
                      className="absolute -left-[22px] top-[7px] h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {exp.company} · {exp.startYear}–{exp.current ? labels.present : exp.endYear}
                  </div>
                  <div className="text-[16px] text-[#4E5A58]">{exp.position}</div>
                  <ul className="mt-2 space-y-1.5 text-[15.5px] text-[#2F3B39]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h2 className="mt-8 border-b-2 pb-1.5 text-[22px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
              {labels.education}
            </h2>
            <div className="mt-4 space-y-3">
              {education.map((ed) => (
                <div key={ed.id} className="ml-2 pl-4">
                  <div className="relative text-[19px] font-bold text-[#0E2121]">
                    <span
                      className="absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {ed.degree}
                  </div>
                  <div className="mt-1 text-[16px] text-[#2F3B39]">
                    {ed.school} · {ed.startYear}–{ed.endYear}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="border-b-2 pb-1.5 text-[22px] font-extrabold text-[#0E2121]" style={{ borderColor: accent }}>
                {labels.skills}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-full px-3.5 py-1.5 text-[15px] font-medium"
                    style={{ backgroundColor: softBg, color: '#1E2B2A' }}
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>

            <img
              src={gallery[0] || ASSETS.auxStickyNotes}
              alt=""
              className="h-[245px] w-full rounded-[14px] object-cover shadow-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
