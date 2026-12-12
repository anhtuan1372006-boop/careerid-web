import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { ColorTheme, CvData, CvLanguage } from '@/types/cv';
import { COLOR_THEMES, CV_LABELS } from './themes';

interface Props {
  data: CvData;
  colorTheme: ColorTheme;
  language: CvLanguage;
}

export const TrangTrangTemplate: React.FC<Props> = ({ data, colorTheme, language }) => {
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.cream;
  const labels = CV_LABELS[language];
  const { personal, experiences, education, skills, projects, certificates, hobbies } = data;

  return (
    <div
      className="min-h-[1123px] w-[794px] px-12 py-11 font-sans text-[#1E2B2A]"
      style={{ backgroundColor: theme.paperBg }}
    >
      <div className="flex items-start justify-between gap-6 border-b-2 pb-6" style={{ borderColor: theme.line }}>
        <div className="flex items-center gap-5">
          {personal.avatar && (
            <img
              src={personal.avatar}
              alt={personal.fullName}
              className="h-[110px] w-[110px] rounded-[16px] object-cover"
            />
          )}
          <div>
            <div className="text-[38px] font-extrabold leading-tight" style={{ color: theme.heading }}>
              {personal.fullName}
            </div>
            <p className="mt-1 text-[20px] font-semibold" style={{ color: theme.roleColor }}>
              {personal.jobTitle}
            </p>
          </div>
        </div>
        <div className="space-y-1.5 text-[14.5px] text-[#2F3B39]">
          {personal.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span>{personal.email}</span>
            </div>
          )}
          {personal.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>{personal.phone}</span>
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

      {personal.summary && (
        <p className="mt-6 text-[15.5px] leading-relaxed text-[#2F3B39]">{personal.summary}</p>
      )}

      {experiences.length > 0 && (
        <section className="mt-7">
          <h2 className="border-b pb-1.5 text-[20px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
            {labels.experienceLong}
          </h2>
          <div className="mt-4 space-y-5">
            {experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between">
                  <div className="text-[18px] font-bold text-[#0E2121]">
                    {exp.position} · {exp.company}
                  </div>
                  <div className="text-[14.5px] font-medium text-[#5A6361]">
                    {exp.startYear} – {exp.current ? labels.present : exp.endYear}
                  </div>
                </div>
                <ul className="mt-2 space-y-1.5 text-[15px] text-[#2F3B39]">
                  {exp.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: theme.dot }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-7">
          <h2 className="border-b pb-1.5 text-[20px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
            {labels.education}
          </h2>
          <div className="mt-4 space-y-3">
            {education.map((ed) => (
              <div key={ed.id} className="flex items-baseline justify-between">
                <div>
                  <div className="text-[17.5px] font-bold text-[#0E2121]">{ed.degree}</div>
                  <div className="text-[15px] text-[#2F3B39]">{ed.school}</div>
                </div>
                <div className="text-[14.5px] text-[#5A6361]">
                  {ed.startYear} – {ed.endYear}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mt-7">
          <h2 className="border-b pb-1.5 text-[20px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
            {labels.skills}
          </h2>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {skills.map((sk) => (
              <span
                key={sk.id}
                className="rounded-full border px-3.5 py-1 text-[14.5px] font-medium"
                style={{ backgroundColor: theme.chipBg, borderColor: theme.chipBorder, color: theme.chipText }}
              >
                {sk.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mt-7">
          <h2 className="border-b pb-1.5 text-[20px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
            {labels.projects}
          </h2>
          <div className="mt-3.5 space-y-3">
            {projects.map((p) => (
              <div key={p.id}>
                <div className="text-[17px] font-bold text-[#0E2121]">{p.name}</div>
                <p className="text-[15px] text-[#2F3B39]">{p.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(certificates.length > 0 || hobbies.length > 0) && (
        <div className="mt-7 grid grid-cols-2 gap-6">
          {certificates.length > 0 && (
            <section>
              <h2 className="border-b pb-1.5 text-[19px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
                {labels.certificates}
              </h2>
              <div className="mt-3 space-y-2 text-[14.5px]">
                {certificates.map((c) => (
                  <div key={c.id}>
                    <span className="font-bold text-[#0E2121]">{c.name}</span> — {c.issuer} ({c.year})
                  </div>
                ))}
              </div>
            </section>
          )}
          {hobbies.length > 0 && (
            <section>
              <h2 className="border-b pb-1.5 text-[19px] font-extrabold" style={{ color: theme.heading, borderColor: theme.line }}>
                {labels.hobbies}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2 text-[14.5px]">
                {hobbies.map((h) => (
                  <span key={h.id} className="rounded-full bg-[#F5F2EE] px-3 py-1">
                    {h.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
