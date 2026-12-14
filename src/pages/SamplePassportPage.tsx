import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  Download,
  FileText,
  Fingerprint,
  Image as ImageIcon,
  Laptop,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { ASSETS } from '@/assets';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { createDemoCvsForUser } from '@/content/sample-cvs';
import { attachDemoEvidence } from '@/services/demoEvidence';
import { buildDigitalPassport, downloadPassport, type BuiltPassport } from '@/services/digitalPassport';
import { createDemoPortfolioEntries, createDemoPortfolioProfile, resolveEntryTrustLevel } from '@/services/portfolioSeed';
import { useAuthStore } from '@/store/useAuthStore';

async function urlToDataUrl(url: string): Promise<string | undefined> {
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => resolve(undefined);
      r.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

let sampleCache: Promise<BuiltPassport> | null = null;

function buildSample(onProgress: (m: string) => void): Promise<BuiltPassport> {
  if (sampleCache) return sampleCache;
  sampleCache = (async () => {
    const profile = createDemoPortfolioProfile();
    const avatar = await urlToDataUrl(ASSETS.ngaHoAvatar);
    const base = createDemoPortfolioEntries();
    const withFiles = (await attachDemoEvidence(base)) || base;
    const entries = withFiles.map((e) => ({ ...e, trustLevel: resolveEntryTrustLevel(e) }));
    const cvs = createDemoCvsForUser('sample-passport').filter((c) => c.status === 'done');
    return buildDigitalPassport({
      profile: { ...profile, avatar },
      entries,
      cvs,
      pdfCvIds: cvs.map((c) => c.id),
      includeEvidence: true,
      includeDrafts: false,
      plan: 'plus',
      accent: 'forest',
      stamp: false,
      shareUrl: buildPublicRouteUrl('/cv-so-mau'),
      summary:
        'Sinh viên năm cuối Quản trị Du lịch và Lữ hành, định hướng Travel Experience Designer. Bốn năm ghi lại từng học kỳ: khảo sát thực địa, cuộc thi, dự án bản đồ City Walk và kỳ thực tập 9 tháng tại một studio thiết kế trải nghiệm, mỗi dòng đều có minh chứng hoặc người xác nhận.',
      onProgress,
    });
  })();
  sampleCache.catch(() => {
    sampleCache = null;
  });
  return sampleCache;
}

const FEATURES = [
  { icon: CalendarRange, title: 'Hành trình 8 học kỳ', body: 'Mỗi trải nghiệm nằm đúng học kỳ, có vai trò, việc đã làm và kết quả đo được.' },
  { icon: BadgeCheck, title: 'Nhãn tin cậy từng dòng', body: 'Tự khai, Có minh chứng, Đã xác nhận, Đối tác cấp. Nhà tuyển dụng biết dòng nào đã được kiểm chứng.' },
  { icon: ImageIcon, title: 'Minh chứng gốc bên trong', body: 'Ảnh, giấy chứng nhận, PDF xác nhận thực tập. Bấm để xem, tải lại tệp gốc.' },
  { icon: FileText, title: 'CV PDF theo từng vị trí', body: 'Tiếng Việt và tiếng Anh, chữ chọn được, mở hoặc tải ngay trong tệp.' },
  { icon: Fingerprint, title: 'Mã hồ sơ SHA-256', body: 'Bấm "Kiểm tra toàn vẹn" để biết tệp có bị chỉnh sửa sau khi tạo hay không.' },
  { icon: WifiOff, title: 'Mở được ở mọi nơi', body: 'Một tệp .html duy nhất, không cần cài đặt hay mạng, gửi được qua email, Zalo, USB.' },
];

export const SamplePassportPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const [built, setBuilt] = useState<BuiltPassport | null>(null);
  const [progress, setProgress] = useState('Đang dựng CV số mẫu…');
  const [error, setError] = useState('');
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');

  useEffect(() => {
    let alive = true;
    buildSample((m) => alive && setProgress(m))
      .then((b) => alive && setBuilt(b))
      .catch((e) => alive && setError(e instanceof Error ? e.message : 'Không dựng được CV số mẫu.'));
    return () => {
      alive = false;
    };
  }, []);

  const stats = built?.payload.stats;

  return (
    <>
      <PageMeta
        title="CV số mẫu hoàn chỉnh – CareerID"
        description="Xem trọn một CV số CareerID: hành trình 8 học kỳ, minh chứng gốc, CV PDF, bản đồ kỹ năng và mã kiểm tra toàn vẹn, trong một tệp duy nhất."
      />
      <div className="relative min-h-[calc(100vh-60px)] pb-20">
        <HeroBand variant="medium" />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-[760px]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-[13px] font-bold text-ink-forest shadow-card-sm">
                <ShieldCheck className="h-4 w-4 text-brand-orange" /> CV số mẫu hoàn chỉnh · dữ liệu minh họa
              </span>
              <h1 className="mt-3 text-[34px] font-extrabold leading-[1.12] tracking-[-0.02em] text-ink-deep sm:text-[48px]">
                Một tệp, trọn hành trình nghề nghiệp <span className="text-brand-orange">có minh chứng</span>
              </h1>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-body sm:text-[17.5px]">
                Đây là CV số của Nga Ho, sinh viên Quản trị Du lịch và Lữ hành, được CareerID đóng gói từ hồ sơ 8 học kỳ. Bạn đang xem đúng tệp mà nhà tuyển dụng sẽ nhận: cuộn, bấm vào minh chứng, mở CV PDF hoặc bấm “Kiểm tra toàn vẹn”.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <button
                type="button"
                disabled={!built}
                onClick={() => built && downloadPassport(built)}
                className="btn-outline-ink h-[48px] bg-white px-5 text-[15.5px]"
              >
                <Download className="h-4 w-4" /> Tải tệp mẫu
              </button>
              <Link to={user ? '/ho-so-so' : '/dang-ky'} className="btn-primary h-[48px] px-6 text-[15.5px]">
                Tạo CV số của bạn <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              [stats?.semesters ?? 8, 'Học kỳ'],
              [stats?.entries ?? '–', 'Trải nghiệm'],
              [stats?.evidence ?? '–', 'Tệp minh chứng'],
              [stats ? stats.verified + stats.partner : '–', 'Đã kiểm chứng'],
              [stats?.skills ?? '–', 'Kỹ năng'],
              [stats?.cvs ?? '–', 'Bản CV PDF'],
            ].map(([n, l]) => (
              <div key={String(l)} className="rounded-[18px] border border-paper-border bg-white/95 px-4 py-3 shadow-card-sm">
                <div className="text-[26px] font-extrabold leading-tight text-ink-deep">{n}</div>
                <div className="text-[12.5px] font-bold text-ink-muted">{l}</div>
              </div>
            ))}
          </div>

          {/* Viewer frame */}
          <div className="mt-6 overflow-hidden rounded-[26px] border border-paper-border bg-white shadow-card-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-border bg-paper-header px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#F87171]" />
                <span className="h-3 w-3 rounded-full bg-[#FBBF24]" />
                <span className="h-3 w-3 rounded-full bg-[#34D399]" />
                <span className="ml-3 hidden max-w-[420px] truncate rounded-full border border-paper-border bg-white px-3 py-1 font-mono text-[12px] text-ink-muted sm:inline">
                  {built?.fileName || 'CareerID-HoSoSo-Nga-Ho.html'}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-paper-border bg-white p-1">
                {(
                  [
                    ['desktop', Laptop, 'Máy tính'],
                    ['phone', Smartphone, 'Điện thoại'],
                  ] as const
                ).map(([id, Icon, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDevice(id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold transition ${
                      device === id ? 'bg-ink-forest text-white' : 'text-ink-body hover:bg-mint-active'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-center bg-[linear-gradient(180deg,#F6EBDD,#FBF3EC)] p-0 sm:p-0">
              {built ? (
                <div
                  className={
                    device === 'phone'
                      ? 'my-6 overflow-hidden rounded-[38px] border-[10px] border-ink-deep bg-white shadow-card-lg'
                      : 'w-full'
                  }
                  style={device === 'phone' ? { width: 410, height: 820 } : undefined}
                >
                  <iframe
                    title="CV số mẫu Nga Ho"
                    srcDoc={built.html}
                    sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
                    className="block w-full bg-white"
                    style={{ height: device === 'phone' ? '100%' : 'min(86vh, 980px)' }}
                  />
                </div>
              ) : (
                <div className="flex h-[min(70vh,720px)] w-full flex-col items-center justify-center gap-3 text-ink-forest">
                  {error ? (
                    <p className="font-bold text-feedback-badText">{error}</p>
                  ) : (
                    <>
                      <Loader2 className="h-8 w-8 animate-spin text-brand-orange" />
                      <p className="text-[15px] font-semibold">{progress}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[12.5px] text-ink-muted">
            Nhân vật, minh chứng và doanh nghiệp trong hồ sơ mẫu là dữ liệu minh họa, có dấu “Bản mẫu minh họa”.
          </p>

          {/* Features */}
          <section className="mt-12">
            <h2 className="text-center text-[28px] font-extrabold text-ink-deep sm:text-[34px]">Bên trong một CV số có gì?</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="career-card flex gap-4 p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-mint-active text-ink-forest">
                    <f.icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-extrabold text-ink-deep">{f.title}</h3>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-ink-body">{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recruiter steps */}
          <section className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_1fr]">
            <div className="rounded-[24px] bg-ink-forest p-7 text-white shadow-card-lg">
              <span className="text-[12.5px] font-extrabold uppercase tracking-wider text-mint-hero">Dành cho nhà tuyển dụng</span>
              <h2 className="mt-1 text-[26px] font-extrabold leading-snug">Kiểm chứng ứng viên trong 30 giây</h2>
              <ol className="mt-4 space-y-3 text-[15px] text-white/90">
                {[
                  'Mở tệp: xem tóm tắt, điểm nổi bật và thanh mức tin cậy ngay trên trang đầu.',
                  'Bấm vào dòng cần kiểm tra: xem minh chứng gốc và người xác nhận.',
                  'Bấm “Kiểm tra toàn vẹn”: trình duyệt tính lại SHA-256, báo ngay nếu tệp bị sửa.',
                  'Quét mã QR để mở bản trực tuyến với nhãn xác nhận mới nhất.',
                ].map((s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-orange text-[13px] font-extrabold">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="career-card flex flex-col justify-between gap-5 p-7">
              <div>
                <span className="text-[12.5px] font-extrabold uppercase tracking-wider text-[#C2410C]">Miễn phí để bắt đầu</span>
                <h2 className="mt-1 text-[26px] font-extrabold leading-snug text-ink-deep">Tạo CV số của riêng bạn</h2>
                <ul className="mt-3 space-y-2 text-[14.5px] text-ink-body">
                  <li className="flex gap-2"><QrCode className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" /> Gói Basic: xuất tệp Hồ sơ số đầy đủ, không giới hạn số lần.</li>
                  <li className="flex gap-2"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" /> Gói Plus: khóa mật khẩu AES-256, chọn màu, bỏ dấu Basic.</li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link to={user ? '/ho-so-so' : '/dang-ky'} className="btn-primary h-[46px] px-5 text-[15px]">
                  Bắt đầu ngay <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/goi-dich-vu" className="btn-outline-ink h-[46px] px-5 text-[15px]">
                  Xem các gói
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
