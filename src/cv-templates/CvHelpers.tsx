import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Award, CheckCircle2, CircleDashed, Medal, Paperclip, ShieldCheck, Users } from 'lucide-react';
import type { ActivityItem, AwardItem, CertificateItem, CvLanguage, HobbyItem, TrustLevel } from '@/types/cv';
import { CV_LABELS, type ThemePalette } from './themes';

export function getInitials(name: string): string {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function hasText(v?: string | null): boolean {
  return Boolean(v && v.trim().length > 0);
}

export function cleanBullets(bullets?: string[]): string[] {
  return (bullets || []).map((b) => b.trim()).filter(Boolean);
}

/**
 * Renders either the uploaded avatar or a crisp monogram badge when no avatar is set
 * (prevents empty/awkward header when user doesn't upload a portrait).
 */
export const CvAvatar: React.FC<{
  src?: string;
  name: string;
  sizeClass?: string;
  roundedClass?: string;
  accentBg?: string;
  accentText?: string;
  ringColor?: string;
}> = ({
  src,
  name,
  sizeClass = 'h-[132px] w-[132px]',
  roundedClass = 'rounded-[20px]',
  accentBg = '#D8F5EC',
  accentText = '#062E24',
  ringColor = '#A8F3E3',
}) => {
  if (src) {
    return (
      <div className="relative shrink-0">
        <div
          className={`absolute -inset-1.5 ${roundedClass} opacity-65`}
          style={{ backgroundColor: ringColor }}
        />
        <img
          src={src}
          alt={name}
          className={`relative ${sizeClass} ${roundedClass} object-cover shadow-sm`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${sizeClass} ${roundedClass} font-extrabold tracking-tight shadow-sm border-2`}
      style={{
        backgroundColor: accentBg,
        color: accentText,
        borderColor: ringColor,
      }}
      aria-hidden="true"
    >
      <span className="text-[40px] leading-none">{getInitials(name)}</span>
    </div>
  );
};

/**
 * Compact print-ready Trust Level pill (Section 6.1 exact colors).
 * Level 0 = Tự khai (hidden inside CV by default unless explicit)
 * Level 1 = Có minh chứng (#A8F3E3)
 * Level 2 = Đã xác nhận (#062E24, white text)
 * Level 3 = Đối tác cấp (#EC550F, white text)
 */
export const CvTrustPill: React.FC<{
  level?: TrustLevel;
  show?: boolean;
  language?: CvLanguage;
}> = ({ level, show = false, language = 'vi' }) => {
  if (!show || level === undefined || level === 0) return null;

  const isEn = language === 'en';
  if (level === 3) {
    return (
      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#EC550F] px-2 py-0.5 text-[10.5px] font-bold text-white align-middle">
        <Medal className="h-3 w-3" />
        {isEn ? 'Partner Issued' : 'Đối tác cấp'}
      </span>
    );
  }
  if (level === 2) {
    return (
      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#062E24] px-2 py-0.5 text-[10.5px] font-bold text-white align-middle">
        <ShieldCheck className="h-3 w-3 text-[#A8F3E3]" />
        {isEn ? 'Verified' : 'Đã xác nhận'}
      </span>
    );
  }
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-[#5FD3B8] bg-[#A8F3E3] px-2 py-0.5 text-[10.5px] font-bold text-[#062E24] align-middle">
      <Paperclip className="h-3 w-3" />
      {isEn ? 'With Evidence' : 'Có minh chứng'}
    </span>
  );
};

/**
 * Standalone trust badge for Digital Portfolio UI screens (all 4 levels 0..3)
 */
export const TrustBadge: React.FC<{
  level: TrustLevel;
  suffix?: string;
  size?: 'sm' | 'md';
}> = ({ level, suffix, size = 'sm' }) => {
  const pad = size === 'md' ? 'px-3 py-1 text-[13px]' : 'px-2.5 py-0.5 text-[12px]';
  if (level === 3) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#EC550F] font-bold text-white ${pad}`}
      >
        <Medal className="h-3.5 w-3.5 shrink-0" />
        <span>Đối tác cấp{suffix ? ` · ${suffix}` : ''}</span>
      </span>
    );
  }
  if (level === 2) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#062E24] font-bold text-white ${pad}`}
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#A8F3E3]" />
        <span>Đã xác nhận{suffix ? ` · ${suffix}` : ''}</span>
      </span>
    );
  }
  if (level === 1) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#5FD3B8] bg-[#A8F3E3] font-bold text-[#062E24] ${pad}`}
      >
        <Paperclip className="h-3.5 w-3.5 shrink-0" />
        <span>Có minh chứng{suffix ? ` · ${suffix}` : ''}</span>
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#9CA7A3] bg-[#F5F6F5] font-semibold text-[#4B5F57] ${pad}`}
    >
      <CircleDashed className="h-3.5 w-3.5 shrink-0" />
      <span>Tự khai</span>
    </span>
  );
};

/**
 * Real QR Code footer block embedded right on the A4 CV sheet so recruiters can scan
 * and inspect verified evidence on CareerID.
 */
export const CvQrFooter: React.FC<{
  url?: string;
  label?: string;
  language?: CvLanguage;
  accentColor?: string;
  borderColor?: string;
  bgColor?: string;
}> = ({
  url,
  label,
  language = 'vi',
  accentColor = '#062E24',
  borderColor = '#C7E8DF',
  bgColor = '#F5FCF9',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    if (!url) {
      setDataUrl('');
      return;
    }
    let alive = true;
    QRCode.toDataURL(url, {
      width: 200,
      margin: 1,
      color: { dark: '#062E24', light: '#FFFFFF' },
    })
      .then((out) => {
        if (alive) setDataUrl(out);
      })
      .catch(() => {
        if (alive) setDataUrl('');
      });
    return () => {
      alive = false;
    };
  }, [url]);

  if (!url) return null;
  const isEn = language === 'en';
  const shortUrl = url.replace(/^https?:\/\//, '');

  return (
    <div
      className="mt-6 flex items-center justify-between gap-4 rounded-[14px] border px-4 py-3"
      style={{ backgroundColor: bgColor, borderColor }}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
          <CheckCircle2 className="h-3.5 w-3.5 text-[#EC550F]" />
          <span>{isEn ? 'CareerID Verified Digital Portfolio' : 'Hồ sơ số có minh chứng · CareerID'}</span>
        </div>
        <p className="mt-0.5 text-[12.5px] font-medium text-[#2F3B39]">
          {label ||
            (isEn
              ? 'Scan QR code to view live evidence, project artifacts & third-party verifications.'
              : 'Quét mã QR để xem minh chứng dự án, chứng nhận và xác nhận từ bên thứ ba.')}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-[#4B5F57]">{shortUrl}</p>
      </div>
      {dataUrl && (
        <div className="shrink-0 rounded-[10px] border border-[#E8DFD2] bg-white p-1.5 shadow-sm">
          <img src={dataUrl} alt="Mã QR hồ sơ số CareerID" className="h-[68px] w-[68px]" />
        </div>
      )}
    </div>
  );
};

/**
 * Shared extra sections renderer (Hoạt động, Chứng chỉ, Giải thưởng, Sở thích)
 * so EVERY CV template cleanly displays user-entered data and hides empty sections.
 */
export const CvExtraSections: React.FC<{
  activities?: ActivityItem[];
  certificates?: CertificateItem[];
  awards?: AwardItem[];
  hobbies?: HobbyItem[];
  language: CvLanguage;
  theme: ThemePalette;
  showTrustBadges?: boolean;
  hideCertificates?: boolean;
  hideHobbies?: boolean;
}> = ({
  activities = [],
  certificates = [],
  awards = [],
  hobbies = [],
  language,
  theme,
  showTrustBadges = false,
  hideCertificates = false,
  hideHobbies = false,
}) => {
  const labels = CV_LABELS[language];
  const validActivities = activities.filter((a) => hasText(a.title) || hasText(a.description));
  const validCerts = hideCertificates
    ? []
    : certificates.filter((c) => hasText(c.name) || hasText(c.issuer));
  const validAwards = awards.filter((a) => hasText(a.title) || hasText(a.description));
  const validHobbies = hideHobbies ? [] : hobbies.filter((h) => hasText(h.name));

  if (
    validActivities.length === 0 &&
    validCerts.length === 0 &&
    validAwards.length === 0 &&
    validHobbies.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-6 space-y-5">
      {validActivities.length > 0 && (
        <section>
          <div className="flex items-center gap-3">
            <h2
              className="text-[19px] font-extrabold tracking-wide"
              style={{ color: theme.heading }}
            >
              {labels.activities}
            </h2>
            <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {validActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5"
                style={{ backgroundColor: theme.chipBg, borderColor: theme.chipBorder }}
              >
                <Users className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.heading }} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[15.5px] font-bold text-[#0E2121]">
                      {act.title}
                      <CvTrustPill level={act.trustLevel} show={showTrustBadges} language={language} />
                    </span>
                    {act.period && (
                      <span className="text-[13px] font-medium text-[#4B5F57]">{act.period}</span>
                    )}
                  </div>
                  {act.organization && (
                    <div className="text-[13.5px] font-medium text-[#4B5F57]">{act.organization}</div>
                  )}
                  {act.description && (
                    <p className="mt-0.5 text-[14px] leading-snug text-[#2F3B39]">{act.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(validCerts.length > 0 || validAwards.length > 0) && (
        <div
          className={`grid gap-6 ${
            validCerts.length > 0 && validAwards.length > 0 ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {validCerts.length > 0 && (
            <section>
              <div className="flex items-center gap-3">
                <h2
                  className="text-[19px] font-extrabold tracking-wide"
                  style={{ color: theme.heading }}
                >
                  {labels.certificates}
                </h2>
                <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
              </div>
              <div className="mt-3 space-y-2">
                {validCerts.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <Award className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.dot }} />
                    <div className="min-w-0 flex-1 text-[14.5px]">
                      <span className="font-bold text-[#0E2121]">{c.name}</span>
                      <CvTrustPill level={c.trustLevel} show={showTrustBadges} language={language} />
                      {(c.issuer || c.year) && (
                        <div className="text-[13px] text-[#4B5F57]">
                          {[c.issuer, c.year].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validAwards.length > 0 && (
            <section>
              <div className="flex items-center gap-3">
                <h2
                  className="text-[19px] font-extrabold tracking-wide"
                  style={{ color: theme.heading }}
                >
                  {labels.awards}
                </h2>
                <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
              </div>
              <div className="mt-3 space-y-2">
                {validAwards.map((aw) => (
                  <div key={aw.id} className="flex items-start gap-2.5">
                    <Medal className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.dot }} />
                    <div className="min-w-0 flex-1 text-[14.5px]">
                      <span className="font-bold text-[#0E2121]">{aw.title}</span>
                      <CvTrustPill level={aw.trustLevel} show={showTrustBadges} language={language} />
                      {(aw.issuer || aw.year) && (
                        <div className="text-[13px] text-[#4B5F57]">
                          {[aw.issuer, aw.year].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      {aw.description && (
                        <p className="mt-0.5 text-[13.5px] text-[#2F3B39]">{aw.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {validHobbies.length > 0 && (
        <section>
          <div className="flex items-center gap-3">
            <h2
              className="text-[19px] font-extrabold tracking-wide"
              style={{ color: theme.heading }}
            >
              {labels.hobbies}
            </h2>
            <div className="h-[2px] flex-1" style={{ backgroundColor: theme.line }} />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {validHobbies.map((h) => (
              <span
                key={h.id}
                className="rounded-full border px-3.5 py-1 text-[13.5px] font-medium"
                style={{
                  backgroundColor: theme.chipBg,
                  borderColor: theme.chipBorder,
                  color: theme.chipText,
                }}
              >
                {h.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
