import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BadgeCheck,
  CalendarRange,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Fingerprint,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  Palette,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { PlusBadge } from '@/components/billing/UpgradeModal';
import { buildPublicRouteUrl } from '@/config/env';
import { useEntitlements, evidenceBytes } from '@/hooks/useEntitlements';
import {
  buildDigitalPassport,
  downloadPassport,
  parseDigitalPassport,
  passportEntryToPortfolio,
  PassportPasswordRequiredError,
  type BuiltPassport,
  type ParsedPassport,
  type PassportAccent,
} from '@/services/digitalPassport';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { ShareLinkRow } from '@/types/portfolio';

const ACCENTS: Array<{ id: PassportAccent; label: string; color: string; soft: string }> = [
  { id: 'forest', label: 'Mực xanh', color: '#062E24', soft: '#D2F6E9' },
  { id: 'ocean', label: 'Biển sâu', color: '#0B4F6C', soft: '#D6EEF8' },
  { id: 'plum', label: 'Tím oải hương', color: '#4B2BA0', soft: '#ECE3FB' },
  { id: 'terracotta', label: 'Cam đất', color: '#9A3412', soft: '#FDE6D6' },
];

function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

export const PassportPreviewModal: React.FC<{ html: string | null; onClose: () => void; title?: string }> = ({
  html,
  onClose,
  title = 'Xem trước tệp Hồ sơ số',
}) => {
  useEffect(() => {
    if (!html) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [html, onClose]);
  if (!html) return null;
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink/60 p-2 sm:p-5 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="mx-auto flex h-full w-full max-w-[1240px] flex-col overflow-hidden rounded-[18px] border border-paper-border bg-paper-card shadow-card-lg">
        <div className="flex items-center justify-between gap-3 border-b border-paper-border px-4 py-2.5">
          <div className="flex items-center gap-2 text-[15px] font-bold text-ink-deep">
            <Eye className="h-4 w-4 text-brand-orange" /> {title}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-deep hover:text-ink" aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        </div>
        <iframe
          title={title}
          srcDoc={html}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
          className="h-full w-full flex-1 bg-white"
        />
      </div>
    </div>
  );
};

export const DigitalPassportPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const profile = usePortfolioStore((s) => s.profile);
  const entries = usePortfolioStore((s) => s.entries);
  const upsertEntry = usePortfolioStore((s) => s.upsertEntry);
  const updateProfile = usePortfolioStore((s) => s.updateProfile);
  const cvs = useCvStore((s) => s.cvs);
  const refreshCvs = useCvStore((s) => s.refresh);
  const createCv = useCvStore((s) => s.createCv);
  const ent = useEntitlements();

  const [pdfCvIds, setPdfCvIds] = useState<string[]>([]);
  const [includeEvidence, setIncludeEvidence] = useState(true);
  const [includeDrafts, setIncludeDrafts] = useState(false);
  const [accent, setAccent] = useState<PassportAccent>('forest');
  const [shareLinks, setShareLinks] = useState<ShareLinkRow[]>([]);
  const [shareSlug, setShareSlug] = useState('');
  const [sealOn, setSealOn] = useState(false);
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [built, setBuilt] = useState<BuiltPassport | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);
  const [importText, setImportText] = useState<string | null>(null);
  const [importName, setImportName] = useState('');
  const [importPw, setImportPw] = useState('');
  const [importNeedsPw, setImportNeedsPw] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedPassport | null>(null);
  const [importBusy, setImportBusy] = useState(false);

  useEffect(() => {
    refreshCvs(user?.id ?? null);
  }, [user?.id, refreshCvs]);

  useEffect(() => {
    setPdfCvIds((cvs.some((c) => c.status === 'done') ? cvs.filter((c) => c.status === 'done') : cvs).map((c) => c.id));
  }, [cvs]);

  useEffect(() => {
    if (authMode !== 'cloud') return;
    supabaseService
      .listShareLinks()
      .then((rows) => {
        const active = rows.filter((r) => !r.revoked_at && new Date(r.expires_at).getTime() > Date.now());
        setShareLinks(active);
        if (active[0]) setShareSlug(active[0].slug);
      })
      .catch(() => setShareLinks([]));
  }, [authMode]);

  const scope = useMemo(() => {
    const list = entries.filter((e) => includeDrafts || !e.draft);
    const files = includeEvidence ? list.reduce((s, e) => s + (e.files?.length || 0), 0) : 0;
    return {
      entries: list.length,
      files,
      bytes: includeEvidence ? evidenceBytes(list) : 0,
      verified: list.filter((e) => (e.trustLevel ?? 0) >= 2).length,
    };
  }, [entries, includeDrafts, includeEvidence]);

  const effectiveAccent: PassportAccent = ent.canThemePassport ? accent : 'forest';
  const shareUrl = shareSlug ? buildPublicRouteUrl(`/p/${shareSlug}`) : undefined;

  const build = async (): Promise<BuiltPassport | null> => {
    if (!profile) return null;
    if (sealOn) {
      if (!ent.canSealPassport) {
        ent.requirePlus('passport_seal');
        return null;
      }
      if (password.length < 6) {
        toast.error('Mật khẩu tệp cần ít nhất 6 ký tự.');
        return null;
      }
      if (password !== password2) {
        toast.error('Hai lần nhập mật khẩu chưa khớp.');
        return null;
      }
    }
    setBusy(true);
    setProgress('Đang chuẩn bị…');
    try {
      const result = await buildDigitalPassport({
        profile: { ...profile, avatar: profile.avatar || user?.avatar },
        entries,
        cvs,
        pdfCvIds,
        includeEvidence,
        includeDrafts,
        plan: ent.isPlus ? 'plus' : 'basic',
        accent: effectiveAccent,
        stamp: !ent.limits.passportNoStamp,
        shareUrl,
        password: sealOn ? password : undefined,
        passwordHint: sealOn ? hint.trim() : undefined,
        onProgress: setProgress,
      });
      setBuilt(result);
      return result;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tạo được tệp Hồ sơ số.');
      return null;
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const handleDownload = async () => {
    const result = await build();
    if (result) {
      downloadPassport(result);
      toast.success(`Đã tạo ${result.fileName}`);
    }
  };

  const handlePreview = async () => {
    const result = await build();
    if (result) setPreviewHtml(result.html);
  };

  const readImport = async (text: string, pw?: string) => {
    setImportBusy(true);
    try {
      const result = await parseDigitalPassport(text, pw);
      setParsed(result);
      setImportNeedsPw(null);
    } catch (err) {
      if (err instanceof PassportPasswordRequiredError) {
        setImportNeedsPw(err.hint || 'Tệp này được khóa bằng mật khẩu.');
      } else {
        toast.error(err instanceof Error ? err.message : 'Không đọc được tệp.');
      }
    } finally {
      setImportBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 120 * 1024 * 1024) {
      toast.error('Tệp quá lớn (tối đa 120 MB).');
      return;
    }
    setParsed(null);
    setImportPw('');
    setImportName(file.name);
    const text = await file.text();
    setImportText(text);
    await readImport(text);
  };

  const handleRestore = async () => {
    if (!parsed || !user) return;
    setImportBusy(true);
    try {
      const existingIds = new Set(entries.map((e) => e.id));
      let added = 0;
      for (const e of parsed.payload.entries) {
        if (existingIds.has(e.id)) continue;
        await upsertEntry({ ...passportEntryToPortfolio(e), at: Date.now() });
        added += 1;
      }
      const cvIds = new Set(cvs.map((c) => c.id));
      let cvAdded = 0;
      for (const c of parsed.payload.cvs) {
        if (cvIds.has(c.id)) continue;
        createCv({
          ownerId: user.id,
          templateId: c.templateId,
          colorTheme: c.colorTheme,
          displayStyle: c.displayStyle,
          language: c.language,
          title: c.title,
          targetRole: c.targetRole,
          initialData: c.data,
        });
        cvAdded += 1;
      }
      const o = parsed.payload.owner;
      if (profile) {
        const patch: Record<string, unknown> = {};
        (['school', 'major', 'cohort', 'phone', 'role', 'industry', 'studentCode'] as const).forEach((k) => {
          if (!profile[k] && o[k]) patch[k] = o[k];
        });
        if (Object.keys(patch).length) await updateProfile(patch);
      }
      toast.success(`Đã khôi phục ${added} trải nghiệm và ${cvAdded} CV. Mục trùng mã được giữ nguyên.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không khôi phục được.');
    } finally {
      setImportBusy(false);
    }
  };

  if (!profile) return null;

  const includes = [
    { icon: CalendarRange, title: 'Hành trình theo học kỳ', body: `${scope.entries} trải nghiệm, sắp đúng học kỳ, có nhãn tin cậy từng dòng.` },
    { icon: ImageIcon, title: 'Minh chứng gốc', body: includeEvidence ? `${scope.files} tệp ảnh, PDF (${formatBytes(scope.bytes)}), xem và tải lại được.` : 'Không kèm tệp (chỉ giữ liên kết).' },
    { icon: FileText, title: 'CV PDF theo vị trí', body: `${pdfCvIds.length}/${cvs.length} bản CV dạng PDF chữ chọn được.` },
    { icon: BadgeCheck, title: 'Bản đồ kỹ năng', body: 'Mỗi kỹ năng chỉ ra các trải nghiệm chứng minh.' },
    { icon: Fingerprint, title: 'Mã hồ sơ SHA-256', body: 'Nhà tuyển dụng tự kiểm tra tệp có bị sửa hay không.' },
    { icon: RotateCcw, title: 'Mở lại và khôi phục', body: 'Dùng chính tệp này để đưa hồ sơ trở lại CareerID.' },
  ];

  return (
    <>
      <PageMeta title="Tệp Hồ sơ số – CareerID" />
      <PortfolioShell
        title="Tệp Hồ sơ số"
        subtitle="Đóng gói toàn bộ hồ sơ, minh chứng và CV vào một tệp duy nhất. Gửi qua email, lưu USB, mở được trên mọi máy tính và điện thoại, không cần mạng."
        actions={
          <Link to="/cv-so-mau" className="btn-outline-ink h-[44px] px-5 text-[15px] bg-white">
            <Eye className="h-4 w-4 text-brand-orange" /> Xem CV số mẫu
          </Link>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_440px]">
          {/* Left: what's inside */}
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-[24px] border border-mint-line/60 bg-gradient-to-br from-[#E2FAF1] via-white to-[#F3ECFD] p-6 shadow-card-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-[12.5px] font-extrabold uppercase tracking-wider text-[#C2410C]">CareerID Passport · .html</span>
                  <h2 className="mt-1 text-[26px] font-extrabold leading-tight text-ink-deep">{profile.name}</h2>
                  <p className="text-[14.5px] font-semibold text-ink-forest">{profile.role || 'Chưa đặt vị trí mục tiêu'}</p>
                  <p className="mt-1 text-[13.5px] text-ink-body">{[profile.school, profile.major, profile.cohort].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    [scope.entries, 'Trải nghiệm'],
                    [scope.files, 'Minh chứng'],
                    [scope.verified, 'Đã xác nhận'],
                  ].map(([n, l]) => (
                    <div key={String(l)} className="min-w-[84px] rounded-[14px] border border-paper-border bg-white px-3 py-2">
                      <div className="text-[22px] font-extrabold text-ink-deep">{n}</div>
                      <div className="text-[11.5px] font-bold text-ink-muted">{l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {includes.map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-[16px] border border-paper-border bg-white/90 p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-mint-active text-ink-forest">
                      <item.icon className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <div className="text-[14.5px] font-bold text-ink-deep">{item.title}</div>
                      <div className="text-[13px] leading-snug text-ink-body">{item.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {built && (
              <section className="career-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-feedback-goodBg text-feedback-goodText">
                      <FileCheck2 className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[15px] font-bold text-ink-deep break-all">{built.fileName}</div>
                      <div className="text-[13px] text-ink-muted">
                        {formatBytes(built.bytes)} · {built.payload.stats.entries} mục · {built.payload.stats.evidence} tệp ·{' '}
                        {built.payload.stats.cvs} CV {sealOn ? '· đã khóa mật khẩu' : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPreviewHtml(built.html)} className="btn-outline-ink h-[40px] px-4 text-[14px]">
                      <Eye className="h-4 w-4" /> Xem
                    </button>
                    <button type="button" onClick={() => downloadPassport(built)} className="btn-primary h-[40px] px-4 text-[14px]">
                      <Download className="h-4 w-4" /> Tải lại
                    </button>
                  </div>
                </div>
                <div className="mt-3 rounded-[12px] bg-ink-forest px-3.5 py-2.5 text-[12px] text-mint-hero">
                  <span className="font-bold uppercase tracking-wider text-white/80">Mã hồ sơ SHA-256: </span>
                  <span className="font-mono break-all">{built.fingerprint}</span>
                </div>
              </section>
            )}

            {/* Import / verify */}
            <section className="career-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[20px] font-extrabold text-ink-deep">Mở, kiểm tra hoặc khôi phục tệp Hồ sơ số</h2>
                  <p className="text-[14px] text-ink-body">
                    Chọn tệp <code>.html</code> đã tải trước đây. CareerID tính lại mã băm, báo tệp có bị sửa không và cho phép đưa dữ liệu trở lại tài khoản.
                  </p>
                </div>
                <button type="button" onClick={() => fileInput.current?.click()} className="btn-outline-ink h-[42px] px-4 text-[14.5px]">
                  <FolderOpen className="h-4 w-4" /> Chọn tệp
                </button>
                <input ref={fileInput} type="file" accept=".html,text/html" className="hidden" onChange={handleImportFile} />
              </div>

              {importNeedsPw && importText && (
                <form
                  className="mt-4 flex flex-wrap items-end gap-2 rounded-[14px] border border-lilac-divider bg-[#F6EEFE] p-3.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void readImport(importText, importPw);
                  }}
                >
                  <div className="min-w-[220px] flex-1">
                    <label className="text-[13px] font-bold text-lilac-deep" htmlFor="import-pw">
                      <Lock className="mr-1 inline h-3.5 w-3.5" /> {importName}: {importNeedsPw}
                    </label>
                    <input id="import-pw" type="password" value={importPw} onChange={(e) => setImportPw(e.target.value)} className="career-input mt-1 h-[42px]" placeholder="Mật khẩu tệp" />
                  </div>
                  <button type="submit" disabled={importBusy} className="btn-primary h-[42px] px-4 text-[14px]">
                    {importBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Mở khóa
                  </button>
                </form>
              )}

              {parsed && (
                <div className="mt-4 rounded-[16px] border border-paper-border bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[16px] font-bold text-ink-deep">{parsed.payload.owner.name}</div>
                      <div className="text-[13px] text-ink-muted">
                        Tạo lúc {new Date(parsed.payload.createdAt).toLocaleString('vi-VN')} · {parsed.payload.stats.entries} mục ·{' '}
                        {parsed.payload.stats.evidence} tệp · {parsed.payload.stats.cvs} CV
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold ${
                        parsed.fingerprintOk && !parsed.filesMismatched ? 'bg-feedback-goodBg text-feedback-goodText' : 'bg-feedback-badBg text-feedback-badText'
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {parsed.fingerprintOk && !parsed.filesMismatched
                        ? `Toàn vẹn · ${parsed.filesChecked} tệp khớp mã băm`
                        : `Phát hiện chỉnh sửa (${parsed.filesMismatched} tệp sai lệch)`}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {importText && !importNeedsPw && (
                      <button type="button" onClick={() => setPreviewHtml(importText)} className="btn-outline-ink h-[40px] px-4 text-[14px]">
                        <Eye className="h-4 w-4" /> Mở xem
                      </button>
                    )}
                    <button type="button" onClick={handleRestore} disabled={importBusy} className="btn-primary h-[40px] px-4 text-[14px]">
                      {importBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Khôi phục vào tài khoản
                    </button>
                  </div>
                  <p className="mt-2 text-[12.5px] text-ink-muted">Chỉ thêm mục và CV chưa có. Không ghi đè dữ liệu hiện tại.</p>
                </div>
              )}
            </section>
          </div>

          {/* Right: options */}
          <aside className="career-card h-fit p-6 lg:sticky lg:top-[84px]">
            <h2 className="text-[20px] font-extrabold text-ink-deep">Tùy chọn tệp</h2>

            <div className="mt-4">
              <div className="text-[14px] font-bold text-ink">CV đính kèm bản PDF</div>
              {cvs.length === 0 ? (
                <p className="mt-1 text-[13.5px] text-ink-muted">
                  Chưa có CV. <Link to="/tao-cv" className="font-bold text-[#C2410C] underline">Tạo CV</Link>
                </p>
              ) : (
                <div className="mt-2 max-h-[176px] space-y-1.5 overflow-y-auto pr-1">
                  {cvs.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2.5 rounded-[10px] border border-paper-border bg-white px-3 py-2 text-[13.5px]">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[#EB530D]"
                        checked={pdfCvIds.includes(c.id)}
                        onChange={(e) =>
                          setPdfCvIds((prev) => (e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)))
                        }
                      />
                      <span className="min-w-0 flex-1 truncate font-semibold text-ink">{c.title}</span>
                      <span className="shrink-0 text-[12px] text-ink-muted">{c.language === 'en' ? 'EN' : 'VI'}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2 text-[14px]">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#EB530D]" checked={includeEvidence} onChange={(e) => setIncludeEvidence(e.target.checked)} />
                <span>Kèm tệp minh chứng gốc ({formatBytes(evidenceBytes(entries))})</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#EB530D]" checked={includeDrafts} onChange={(e) => setIncludeDrafts(e.target.checked)} />
                <span>Kèm cả mục nháp</span>
              </label>
            </div>

            <div className="mt-4">
              <label className="flex items-center gap-1.5 text-[14px] font-bold text-ink" htmlFor="passport-qr">
                <QrCode className="h-4 w-4" /> Mã QR bản trực tuyến
              </label>
              <select id="passport-qr" value={shareSlug} onChange={(e) => setShareSlug(e.target.value)} className="career-input mt-1.5 h-[42px] py-0 text-[14px]">
                <option value="">Không chèn QR</option>
                {shareLinks.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    Liên kết …{l.slug.slice(-6)} (hạn {new Date(l.expires_at).toLocaleDateString('vi-VN')})
                  </option>
                ))}
              </select>
              {authMode !== 'cloud' ? (
                <p className="mt-1 text-[12.5px] text-ink-muted">Liên kết QR có ở tài khoản Trực tuyến (tạo tại Chia sẻ & QR).</p>
              ) : shareLinks.length === 0 ? (
                <p className="mt-1 text-[12.5px] text-ink-muted">
                  Chưa có liên kết đang hoạt động. <Link to="/chia-se" className="font-bold underline">Tạo liên kết</Link>
                </p>
              ) : null}
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-2 text-[14px] font-bold text-ink">
                <Palette className="h-4 w-4" /> Màu chủ đạo {!ent.canThemePassport && <PlusBadge />}
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {ACCENTS.map((a) => {
                  const active = effectiveAccent === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => (ent.canThemePassport || a.id === 'forest' ? setAccent(a.id) : ent.requirePlus('passport_theme'))}
                      className={`flex flex-col items-center gap-1 rounded-[12px] border p-2 text-[11.5px] font-bold transition ${
                        active ? 'border-brand-orange ring-2 ring-brand-orange/25' : 'border-paper-border hover:border-ink-muted'
                      }`}
                      title={a.label}
                    >
                      <span className="h-6 w-full rounded-[8px]" style={{ background: `linear-gradient(90deg, ${a.color} 55%, ${a.soft} 55%)` }} />
                      <span className="leading-tight text-ink-body">{a.label}</span>
                    </button>
                  );
                })}
              </div>
              {!ent.canThemePassport && (
                <p className="mt-1.5 text-[12.5px] text-ink-muted">Bản Basic có dấu “Tạo miễn phí với CareerID Basic” ở cuối tệp.</p>
              )}
            </div>

            <div className="mt-4 rounded-[14px] border border-paper-border bg-white p-3.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-bold text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#EB530D]"
                  checked={sealOn}
                  onChange={(e) => {
                    if (e.target.checked && !ent.canSealPassport) {
                      ent.requirePlus('passport_seal');
                      return;
                    }
                    setSealOn(e.target.checked);
                  }}
                />
                <Lock className="h-4 w-4" /> Khóa bằng mật khẩu (AES-256) {!ent.canSealPassport && <PlusBadge />}
              </label>
              {sealOn && (
                <div className="mt-3 space-y-2">
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="career-input h-[42px] text-[14.5px]" placeholder="Mật khẩu (ít nhất 6 ký tự)" autoComplete="new-password" />
                  <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} className="career-input h-[42px] text-[14.5px]" placeholder="Nhập lại mật khẩu" autoComplete="new-password" />
                  <input value={hint} onChange={(e) => setHint(e.target.value)} className="career-input h-[42px] text-[14.5px]" placeholder="Gợi ý hiển thị (không bắt buộc)" maxLength={120} />
                  <p className="text-[12px] text-ink-muted">CareerID không lưu mật khẩu này. Quên mật khẩu thì tạo lại tệp mới.</p>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={handlePreview} disabled={busy} className="btn-outline-ink h-[46px] text-[15px]">
                <Eye className="h-4 w-4" /> Xem trước
              </button>
              <button type="button" onClick={handleDownload} disabled={busy} className="btn-primary h-[46px] text-[15px]">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Tải tệp
              </button>
            </div>
            {progress && <p className="mt-2 text-center text-[13px] font-semibold text-ink-forest">{progress}</p>}
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
              Tệp mở bằng trình duyệt (Chrome, Edge, Safari, Firefox), kể cả trên điện thoại. Xuất tệp luôn miễn phí và không giới hạn số lần.
            </p>
          </aside>
        </div>
      </PortfolioShell>
      <PassportPreviewModal html={previewHtml} onClose={() => setPreviewHtml(null)} />
    </>
  );
};
