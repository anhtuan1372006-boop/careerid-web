import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { ColorTheme, CvData, CvLanguage } from '@/types/cv';
import { CV_LABELS } from './themes';

interface StyleProps {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
}

/**
 * Display Style: "Hiện đại" (PC/06 second thumbnail — clean crisp blue headers, minimalist modern layout)
 */
export const HienDaiStyleTemplate: React.FC<StyleProps> = ({ data, language }) => {
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, certificates } = data;

  return (
    <div className="min-h-[1123px] w-[794px] bg-white px-12 py-11 font-sans text-[#1E2B2A]">
      {/* Clean top bar accent */}
      <div className="mb-8 h-1.5 w-full rounded-full bg-gradient-to-r from-[#1941A6] via-[#4C7CE0] to-[#A6F3E3]" />

      {/* Header */}
      <div className="flex items-center gap-7">
        {personal.avatar && (
          <img
            src={personal.avatar}
            alt={personal.fullName}
            className="h-[140px] w-[140px] shrink-0 rounded-full object-cover ring-4 ring-[#EBF2FD]"
          />
        )}
        <div className="flex-1">
          <div className="text-[42px] font-extrabold tracking-tight text-[#1941A6]">
            {personal.fullName}
          </div>
          <p className="mt-1 text-[21px] font-semibold text-[#2F3B39]">{personal.jobTitle}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[14.5px] text-[#4E5A58]">
            {personal.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-[#1941A6]" />
                {personal.email}
              </span>
            )}
            {personal.website && (
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[#1941A6]" />
                {personal.website}
              </span>
            )}
            {personal.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#1941A6]" />
                {personal.location}
              </span>
            )}
            {personal.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-[#1941A6]" />
                {personal.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {personal.summary && (
        <p className="mt-6 border-l-4 border-[#1941A6] bg-[#F4F8FE] px-5 py-3.5 text-[15.5px] leading-relaxed text-[#2F3B39]">
          {personal.summary}
        </p>
      )}

      {/* Experience */}
      <section className="mt-8">
        <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
          {labels.experienceLong}
        </h2>
        <div className="mt-4 space-y-5">
          {experiences.map((exp) => (
            <div key={exp.id}>
              <div className="flex items-baseline justify-between">
                <div className="text-[18.5px] font-bold text-[#0E2121]">
                  {exp.company} — <span className="font-semibold text-[#1941A6]">{exp.position}</span>
                </div>
                <div className="text-[14.5px] font-semibold text-[#64748B]">
                  {exp.startYear} – {exp.current ? labels.present : exp.endYear}
                </div>
              </div>
              <ul className="mt-2 space-y-1.5 text-[15.5px] leading-relaxed text-[#2F3B39]">
                {exp.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1941A6]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-2 gap-8">
        {/* Education */}
        <section>
          <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
            {labels.education}
          </h2>
          <div className="mt-4 space-y-3">
            {education.map((ed) => (
              <div key={ed.id}>
                <div className="text-[17.5px] font-bold text-[#0E2121]">{ed.degree}</div>
                <div className="text-[15px] text-[#2F3B39]">{ed.school}</div>
                <div className="text-[14px] text-[#64748B]">
                  {ed.startYear} – {ed.endYear}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section>
          <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
            {labels.skills}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((sk) => (
              <span
                key={sk.id}
                className="rounded-md bg-[#EBF2FD] px-3.5 py-1.5 text-[14.5px] font-semibold text-[#1941A6]"
              >
                {sk.name}
              </span>
            ))}
          </div>
        </section>
      </div>

      {projects.length > 0 && (
        <section className="mt-8">
          <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
            {labels.projectsLong}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-5">
            {projects.map((p) => (
              <div key={p.id} className="rounded-xl border border-[#E2ECFB] bg-[#FAFCFF] p-4">
                <div className="text-[17px] font-bold text-[#0E2121]">{p.name}</div>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#2F3B39]">{p.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {certificates.length > 0 && (
        <section className="mt-8">
          <h2 className="border-b-2 border-[#D4E4FC] pb-1.5 text-[20px] font-extrabold tracking-wide text-[#1941A6]">
            {labels.certificates}
          </h2>
          <div className="mt-3 flex flex-wrap gap-4 text-[15px]">
            {certificates.map((c) => (
              <span key={c.id}>
                <strong className="text-[#0E2121]">{c.name}</strong> · {c.issuer} ({c.year})
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/**
 * Display Style: "Biên tập" (PC/06 third thumbnail — warm cream editorial serif magazine style)
 */
export const BienTapStyleTemplate: React.FC<StyleProps> = ({ data, language }) => {
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, gallery } = data;

  return (
    <div className="flex min-h-[1123px] w-[794px] flex-col justify-between bg-[#FBF6EE] px-12 py-11 font-serif text-[#241E18]">
      <div>
        {/* Editorial masthead */}
        <div className="border-b-2 border-[#241E18] pb-5">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="text-[48px] font-bold leading-none tracking-tight text-[#1A1410]">
                {personal.fullName}
              </div>
              <p className="mt-2 font-sans text-[19px] font-medium tracking-wide text-[#B8501A] uppercase">
                {personal.jobTitle}
              </p>
            </div>
            <div className="space-y-1 text-right font-sans text-[13.5px] text-[#5C5044]">
              {personal.email && <div>{personal.email}</div>}
              {personal.website && <div>{personal.website}</div>}
              {personal.location && <div>{personal.location}</div>}
            </div>
          </div>
        </div>

        {personal.summary && (
          <p className="mt-6 text-[16.5px] italic leading-relaxed text-[#3E352C]">
            “{personal.summary}”
          </p>
        )}

        {/* Two editorial columns */}
        <div className="mt-8 grid grid-cols-[1.25fr_0.75fr] gap-10">
          <div>
            <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
              {labels.experienceLong}
            </h2>
            <div className="mt-5 space-y-6">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="text-[19px] font-bold text-[#1A1410]">{exp.company}</div>
                  <div className="font-sans text-[14.5px] font-medium text-[#7A6B5C]">
                    {exp.position} · {exp.startYear} – {exp.current ? labels.present : exp.endYear}
                  </div>
                  <ul className="mt-2.5 space-y-2 font-sans text-[14.5px] leading-relaxed text-[#352E27]">
                    {exp.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8501A]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {projects.length > 0 && (
              <div className="mt-8">
                <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                  {labels.projectsLong}
                </h2>
                <div className="mt-4 space-y-3.5">
                  {projects.map((p) => (
                    <div key={p.id}>
                      <div className="text-[18px] font-bold text-[#1A1410]">{p.name}</div>
                      <p className="mt-1 font-sans text-[14.5px] leading-relaxed text-[#352E27]">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8 border-l border-[#E0D4C3] pl-8">
            <div>
              <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                {labels.education}
              </h2>
              <div className="mt-4 space-y-4">
                {education.map((ed) => (
                  <div key={ed.id}>
                    <div className="text-[17.5px] font-bold text-[#1A1410]">{ed.degree}</div>
                    <div className="mt-0.5 font-sans text-[14.5px] text-[#3E352C]">{ed.school}</div>
                    <div className="font-sans text-[13.5px] text-[#7A6B5C]">
                      {ed.startYear} – {ed.endYear}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="border-b border-[#CBBBA6] pb-1.5 font-sans text-[15px] font-bold tracking-[0.16em] text-[#8B4C20] uppercase">
                {labels.skills}
              </h2>
              <div className="mt-4 flex flex-col gap-2 font-sans text-[14.5px] text-[#2B241D]">
                {skills.map((sk) => (
                  <div key={sk.id} className="border-b border-dotted border-[#D5C6B2] pb-1">
                    {sk.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial bottom photo strip */}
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
    </div>
  );
};
