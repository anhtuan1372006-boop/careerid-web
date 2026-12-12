import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ExternalLink,
  Flag,
  KeyRound,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { supabaseService } from '@/services/supabase';

interface SharedItem {
  id?: string;
  title?: string;
  org?: string;
  role?: string;
  start?: string;
  end?: string;
  work?: string;
  result?: string;
  skills?: string;
  url?: string;
  verified?: boolean;
}

export const PublicProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [needsPin, setNeedsPin] = useState(false);
  const [pin, setPin] = useState('');
  const [unavailable, setUnavailable] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [items, setItems] = useState<SharedItem[]>([]);

  // Report suspicious claim form
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetail, setReportDetail] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reportedDone, setReportedDone] = useState(false);

  const loadShare = async (pinCode = '') => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await supabaseService.readPublicShare(slug, pinCode);
      if (!data) {
        setUnavailable(true);
        setNeedsPin(false);
      } else if (data.pin) {
        setNeedsPin(true);
        setUnavailable(false);
        if (pinCode) toast.error('Mã PIN chưa chính xác hoặc tạm khóa do nhập sai nhiều lần.');
      } else {
        setUnavailable(false);
        setNeedsPin(false);
        setOwnerName(data.name || 'Ứng viên CareerID');
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      setUnavailable(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadShare('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !reportReason.trim()) return;
    setReporting(true);
    try {
      await supabaseService.reportPublicShare(slug, reportReason.trim(), reportDetail.trim());
      setReportedDone(true);
      toast.success('Đã gửi báo cáo nghi vấn tới hàng đợi kiểm duyệt CareerID (xử lý trong 48h).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể gửi báo cáo.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <>
      <PageMeta
        title={ownerName ? `${ownerName} – Hồ sơ số CareerID` : 'Hồ sơ số chia sẻ – CareerID'}
      />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />

        <div className="relative z-10 mx-auto max-w-[960px] px-4 pt-8 sm:px-6">
          {loading ? (
            <div className="career-card p-10 text-center text-ink-muted">
              Đang kiểm tra quyền truy cập hồ sơ…
            </div>
          ) : unavailable ? (
            <div className="career-card p-10 text-center space-y-4">
              <ShieldOff className="mx-auto h-12 w-12 text-ink-muted" />
              <h1 className="text-[28px] font-extrabold text-ink-deep">
                Hồ sơ không còn được chia sẻ
              </h1>
              <p className="mx-auto max-w-md text-[15px] text-ink-body">
                Liên kết hoặc mã QR này đã hết hạn, bị thu hồi bởi chủ hồ sơ, hoặc không tồn tại.
              </p>
              <Link to="/" className="btn-primary h-[46px] px-6 text-[15.5px]">
                Về trang chủ CareerID
              </Link>
            </div>
          ) : needsPin ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadShare(pin);
              }}
              className="career-card mx-auto max-w-md p-8 space-y-5 text-center"
            >
              <KeyRound className="mx-auto h-11 w-11 text-brand-orange" />
              <h1 className="text-[26px] font-extrabold text-ink-deep">Hồ sơ được bảo vệ bằng mã PIN</h1>
              <p className="text-[14.5px] text-ink-body">
                Chủ hồ sơ đã cài mã PIN để bảo vệ quyền riêng tư. Vui lòng nhập mã PIN để xem.
              </p>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Nhập mã PIN"
                className="career-input h-[48px] text-center text-[18px] tracking-widest"
                autoFocus
              />
              <button type="submit" className="btn-primary h-[48px] w-full text-[16.5px]">
                Mở hồ sơ
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Recruiter 30-second summary header */}
              <header className="career-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-active px-3.5 py-1 text-[12.5px] font-extrabold text-ink-forest">
                    <ShieldCheck className="h-4 w-4" /> Hồ sơ số có minh chứng · CareerID
                  </span>
                  <h1 className="mt-2.5 text-[34px] sm:text-[42px] font-extrabold text-ink-deep">
                    {ownerName}
                  </h1>
                  <p className="mt-1 text-[15px] text-ink-body">
                    {items.length} trải nghiệm được chia sẻ ·{' '}
                    {items.filter((i) => i.verified).length} mục đã xác nhận bởi bên thứ ba
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReport((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-[11px] border border-paper-border bg-white px-4 py-2 text-[13.5px] font-bold text-ink-body hover:border-feedback-badText hover:text-feedback-badText"
                >
                  <Flag className="h-4 w-4" />
                  Báo cáo nghi vấn
                </button>
              </header>

              {/* Entries */}
              <div className="space-y-4">
                {items.map((item, idx) => {
                  const trust = item.verified ? 2 : item.url ? 1 : 0;
                  return (
                    <article key={item.id || idx} className="career-card p-6 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-[21px] font-extrabold text-ink-deep">{item.title}</h2>
                          <p className="text-[14.5px] font-semibold text-ink-body">
                            {[item.org, item.role, [item.start, item.end].filter(Boolean).join(' – ')]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <TrustBadge level={trust} size="md" />
                      </div>

                      {item.work && (
                        <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-body">
                          {item.work}
                        </p>
                      )}
                      {item.result && (
                        <div className="rounded-[12px] border border-mint-line/60 bg-[#F3FCF8] px-4 py-3 text-[14.5px] font-medium text-ink-forest">
                          <strong>Kết quả:</strong> {item.result}
                        </div>
                      )}
                      {item.skills && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.skills
                            .split(/[,;]/)
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((sk) => (
                              <span
                                key={sk}
                                className="rounded-full border border-paper-border bg-paper-input px-3 py-0.5 text-[12.5px] font-semibold text-ink"
                              >
                                {sk}
                              </span>
                            ))}
                        </div>
                      )}
                      {item.url && /^https:\/\//i.test(item.url) && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#C2410C] hover:underline pt-1"
                        >
                          <ExternalLink className="h-4 w-4" /> Mở minh chứng gốc
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Trust Legend (always visible per Spec Section 4.9) */}
              <section className="rounded-[20px] border border-paper-border bg-white p-6 space-y-3">
                <h2 className="text-[17px] font-extrabold text-ink-deep">
                  Chú giải 4 mức tin cậy trên CareerID
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px] text-ink-body">
                  <div className="space-y-1.5">
                    <TrustBadge level={0} />
                    <p>Ứng viên tự khai, chưa có minh chứng đi kèm.</p>
                  </div>
                  <div className="space-y-1.5">
                    <TrustBadge level={1} />
                    <p>Có đường dẫn hoặc tệp minh chứng kèm theo.</p>
                  </div>
                  <div className="space-y-1.5">
                    <TrustBadge level={2} />
                    <p>Người phụ trách xác nhận độc lập qua email.</p>
                  </div>
                  <div className="space-y-1.5">
                    <TrustBadge level={3} />
                    <p>Tổ chức đối tác xác minh phát hành trực tiếp.</p>
                  </div>
                </div>
              </section>

              {/* Report Suspicious Entry Form */}
              {showReport && (
                <section className="career-card p-6 space-y-4 border-feedback-badText/30">
                  <div className="flex items-center gap-2 text-feedback-badText font-extrabold text-[18px]">
                    <AlertTriangle className="h-5 w-5" />
                    Báo cáo nghi vấn minh chứng hoặc thông tin sai lệch
                  </div>
                  {reportedDone ? (
                    <p className="text-[14.5px] text-ink-forest font-semibold">
                      Cảm ơn bạn. Báo cáo đã được chuyển tới hàng đợi kiểm duyệt (mục tiêu xử lý
                      trong 48 giờ; ứng viên có quyền giải trình trong 7 ngày).
                    </p>
                  ) : (
                    <form onSubmit={handleReport} className="space-y-3">
                      <input
                        type="text"
                        required
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        placeholder="Lý do nghi vấn (VD: Thời gian không khớp, tài liệu chỉnh sửa...)"
                        className="career-input h-[44px]"
                      />
                      <textarea
                        rows={3}
                        value={reportDetail}
                        onChange={(e) => setReportDetail(e.target.value)}
                        placeholder="Mô tả chi tiết giúp kiểm duyệt viên đối chiếu..."
                        className="career-input"
                      />
                      <button
                        type="submit"
                        disabled={reporting}
                        className="btn-primary h-[44px] px-6 text-[15px]"
                      >
                        {reporting ? 'Đang gửi…' : 'Gửi báo cáo nghi vấn'}
                      </button>
                    </form>
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
