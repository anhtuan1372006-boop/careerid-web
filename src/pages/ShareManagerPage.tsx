import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  KeyRound,
  Link2,
  QrCode,
  ShieldOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { resolveEntryTrustLevel } from '@/services/portfolioSeed';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { ShareLinkRow } from '@/types/portfolio';
import { useEntitlements } from '@/hooks/useEntitlements';

export const ShareManagerPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const entries = usePortfolioStore((s) => s.entries);
  const cvs = useCvStore((s) => s.cvs);
  const refreshCvs = useCvStore((s) => s.refresh);
  const updateCv = useCvStore((s) => s.updateCv);
  const ent = useEntitlements();

  const shareableEntries = entries.filter((e) => !e.draft);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    shareableEntries.map((e) => e.id),
  );
  const [days, setDays] = useState(30);
  const [pin, setPin] = useState('');
  const [allowEvidence, setAllowEvidence] = useState(true);
  const [creating, setCreating] = useState(false);

  const [links, setLinks] = useState<ShareLinkRow[]>([]);
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    refreshCvs(user?.id ?? null);
  }, [user?.id, refreshCvs]);

  const loadLinks = async () => {
    if (authMode !== 'cloud') return;
    setLoading(true);
    try {
      const list = await supabaseService.listShareLinks();
      const active = list.filter(
        (s) => !s.revoked_at && Date.parse(s.expires_at) > Date.now(),
      );
      setLinks(active);

      const qrs: Record<string, string> = {};
      for (const s of active) {
        qrs[s.slug] = await QRCode.toDataURL(buildPublicRouteUrl(`/p/${s.slug}`), {
          width: 280,
          margin: 2,
          color: { dark: '#062E24', light: '#FFFFFF' },
        });
      }
      setQrMap(qrs);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải danh sách liên kết.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = shareableEntries.filter((item) => selectedIds.includes(item.id));
    if (chosen.length === 0) {
      toast.error('Hãy chọn ít nhất 1 trải nghiệm hoàn chỉnh để chia sẻ.');
      return;
    }
    if (!ent.canCreateShareLink(links.length)) {
      ent.requirePlus('share_links');
      return;
    }
    if (pin.trim() && !/^\d{4,12}$/.test(pin.trim())) {
      toast.error('Mã PIN (nếu đặt) phải gồm 4–12 chữ số.');
      return;
    }
    setCreating(true);
    try {
      // Ensure latest portfolio is saved to Supabase before RPC make_share reads it
      await usePortfolioStore.getState().syncNow();
      const payload = chosen.map((item) => ({
        id: item.id,
        url: allowEvidence ? item.url : '',
      }));
      await supabaseService.createShareLink(payload, days, pin.trim());
      setPin('');
      toast.success('Đã tạo liên kết chia sẻ & Mã QR công khai!');
      await loadLinks();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể tạo liên kết chia sẻ.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (slug: string) => {
    try {
      await supabaseService.revokeShareLink(slug);
      toast.success('Đã thu hồi liên kết! Mã QR đã in sẽ dừng hiển thị ngay lập tức.');
      await loadLinks();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể thu hồi liên kết.');
    }
  };

  const handleAttachToCv = (cvId: string, slug: string) => {
    const url = buildPublicRouteUrl(`/p/${slug}`);
    updateCv(cvId, { showQr: true, qrUrl: url });
    toast.success('Đã gắn mã QR sống này vào CV! Mở trang Xem trước để tải PDF có mã QR.');
  };

  return (
    <>
      <PageMeta title="Quản lý chia sẻ & Mã QR – CareerID" />
      <PortfolioShell
        title="Quản lý chia sẻ Link & Mã QR"
        subtitle="Chủ động chọn mục nào nhà tuyển dụng được xem, đặt mã PIN, thời hạn và thu hồi bất cứ lúc nào."
        actions={
          <Link to="/ho-so-mau" className="btn-outline-ink h-[42px] px-4 text-[14.5px] bg-white">
            <QrCode className="h-4 w-4 text-brand-orange" />
            Xem trang hồ sơ mẫu
          </Link>
        }
      >
        {authMode !== 'cloud' ? (
          <div className="career-card p-8 max-w-2xl space-y-4">
            <h2 className="text-[22px] font-extrabold text-ink-deep">
              Liên kết chia sẻ có thể thu hồi chạy trên Supabase Cloud
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-body">
              Bạn đang đăng nhập ở chế độ <strong>Trên thiết bị</strong> nên dữ liệu nằm riêng trên
              trình duyệt này. Hãy đăng nhập ở tab <strong>Trực tuyến (Supabase)</strong> để tạo
              đường dẫn công khai <code>/p/&lt;mã-ngẫu-nhiên&gt;</code> có mã QR thật, mã PIN, đếm
              lượt xem và nút thu hồi tức thì.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/dang-nhap" className="btn-primary h-[46px] px-6 text-[15.5px]">
                Đăng nhập Trực tuyến (Supabase)
              </Link>
              <Link to="/ho-so-mau" className="btn-outline-ink h-[46px] px-5 text-[15px]">
                Xem hồ sơ công khai mẫu
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-6 items-start">
            {/* Left: Create Share Link Form */}
            <form onSubmit={handleCreate} className="career-card p-6 space-y-5">
              <h2 className="text-[20px] font-extrabold text-ink-deep">Tạo liên kết & QR mới</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                    Hạn dùng (1–365 ngày)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    required
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="career-input h-[44px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                    Mã PIN bảo vệ (tùy chọn)
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                      type="password"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="4–12 chữ số"
                      className="career-input h-[44px] pl-9"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[14.5px] font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowEvidence}
                  onChange={(e) => setAllowEvidence(e.target.checked)}
                  className="h-4 w-4 accent-brand-orange"
                />
                Cho phép nhà tuyển dụng mở liên kết minh chứng gốc
              </label>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[14.5px] font-bold text-ink">
                    Chọn mục hiển thị ({selectedIds.length}/{shareableEntries.length})
                  </span>
                </div>
                {shareableEntries.length === 0 ? (
                  <p className="text-[14px] text-ink-muted">
                    Chưa có mục trải nghiệm hoàn chỉnh. Hãy thêm vào dòng thời gian trước.
                  </p>
                ) : (
                  <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1">
                    {shareableEntries.map((item) => {
                      const checked = selectedIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2.5 cursor-pointer ${
                            checked ? 'border-mint-line bg-[#F4FCF9]' : 'border-paper-border bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setSelectedIds((prev) =>
                                  prev.includes(item.id)
                                    ? prev.filter((x) => x !== item.id)
                                    : [...prev, item.id],
                                )
                              }
                              className="h-4 w-4 accent-brand-orange shrink-0"
                            />
                            <span className="truncate text-[14px] font-semibold text-ink">
                              {item.title}
                            </span>
                          </div>
                          <TrustBadge level={resolveEntryTrustLevel(item)} />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={creating || shareableEntries.length === 0}
                className="btn-primary h-[48px] w-full text-[16px]"
              >
                <Link2 className="h-4 w-4" />
                <span>{creating ? 'Đang tạo mã QR…' : 'Tạo liên kết chia sẻ & Mã QR'}</span>
              </button>
            </form>

            {/* Right: Active Share Links */}
            <div className="space-y-4">
              <h2 className="text-[20px] font-extrabold text-ink-deep">
                Liên kết đang hoạt động ({links.length})
              </h2>
              {loading && <p className="text-[14px] text-ink-muted">Đang tải danh sách…</p>}
              {!loading && links.length === 0 && (
                <div className="career-card p-8 text-center text-[14.5px] text-ink-muted">
                  Bạn chưa tạo liên kết chia sẻ công khai nào.
                </div>
              )}

              {links.map((linkRow) => {
                const publicUrl = buildPublicRouteUrl(`/p/${linkRow.slug}`);
                return (
                  <article
                    key={linkRow.slug}
                    className="career-card p-5 flex flex-col sm:flex-row items-start gap-5"
                  >
                    {qrMap[linkRow.slug] && (
                      <div className="shrink-0 flex flex-col items-center gap-2">
                        <img
                          src={qrMap[linkRow.slug]}
                          alt="Mã QR hồ sơ"
                          className="h-[126px] w-[126px] rounded-[12px] border border-paper-border bg-white p-1.5"
                        />
                        <a
                          href={qrMap[linkRow.slug]}
                          download={`CareerID-QR-${linkRow.slug.slice(0, 8)}.png`}
                          className="inline-flex items-center gap-1 text-[12px] font-bold text-[#C2410C] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" /> Tải ảnh QR
                        </a>
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-mint-active px-2.5 py-0.5 text-[12px] font-bold text-ink-forest">
                          <Eye className="h-3.5 w-3.5" />{' '}
                          {ent.canSeeViewStats ? (
                            `${linkRow.views} lượt xem`
                          ) : (
                            <button type="button" onClick={() => ent.requirePlus('view_stats')} className="underline">
                              Lượt xem · Plus
                            </button>
                          )}
                        </span>
                        <span className="text-[12.5px] text-ink-muted">
                          Hết hạn: {new Date(linkRow.expires_at).toLocaleDateString('vi-VN')}
                        </span>
                      </div>

                      <div className="rounded-[10px] bg-paper-input border border-paper-border px-3 py-2 text-[12.5px] font-mono text-ink truncate">
                        {publicUrl}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(publicUrl);
                            toast.success('Đã sao chép đường dẫn hồ sơ!');
                          }}
                          className="btn-outline-ink h-[36px] px-3 text-[13px] bg-white"
                        >
                          <Copy className="h-3.5 w-3.5" /> Sao chép
                        </button>
                        <Link
                          to={`/p/${linkRow.slug}`}
                          className="btn-outline-ink h-[36px] px-3 text-[13px] bg-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Mở xem
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRevoke(linkRow.slug)}
                          className="inline-flex h-[36px] items-center gap-1.5 rounded-[10px] bg-feedback-badBg px-3 text-[13px] font-bold text-feedback-badText"
                        >
                          <ShieldOff className="h-3.5 w-3.5" /> Thu hồi ngay
                        </button>
                      </div>

                      {cvs.length > 0 && (
                        <div className="pt-1 flex items-center gap-2">
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) handleAttachToCv(e.target.value, linkRow.slug);
                              e.target.value = '';
                            }}
                            className="career-input h-[36px] py-1 text-[12.5px]"
                          >
                            <option value="">+ Gắn mã QR này vào một CV PDF...</option>
                            {cvs.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </PortfolioShell>
    </>
  );
};
