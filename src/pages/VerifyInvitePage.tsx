import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';

export const VerifyInvitePage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);

  const [loading, setLoading] = useState(true);
  const [ownerName, setOwnerName] = useState('');
  const [item, setItem] = useState<Record<string, string> | null>(null);
  const [decision, setDecision] = useState<
    'Xác nhận đúng' | 'Xác nhận một phần' | 'Không xác nhận' | 'Thu hồi'
  >('Xác nhận đúng');
  const [note, setNote] = useState('');
  const [pledge, setPledge] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token || !user || authMode !== 'cloud') {
      setLoading(false);
      return;
    }
    setLoading(true);
    supabaseService
      .viewVerificationInvite(token)
      .then((res) => {
        if (res && res.items?.[0]) {
          setOwnerName(res.name || 'Sinh viên CareerID');
          setItem(res.items[0]);
        } else {
          setItem(null);
        }
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [token, user, authMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!pledge) {
      toast.error('Vui lòng tích cam kết xác nhận thông tin đúng theo hiểu biết của bạn.');
      return;
    }
    if (decision === 'Xác nhận một phần' && !note.trim()) {
      toast.error('Khi chọn "Xác nhận một phần", vui lòng ghi rõ phần cần chỉnh sửa trong nhận xét.');
      return;
    }
    setSubmitting(true);
    try {
      await supabaseService.answerVerificationInvite(token, decision, note.trim());
      setDone(true);
      toast.success('Đã ghi nhận phản hồi xác nhận vào hệ thống!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể gửi phản hồi xác nhận.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta title="Xác nhận trải nghiệm sinh viên – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[780px] px-4 pt-8 sm:px-6">
          {!user || authMode !== 'cloud' ? (
            <div className="career-card p-8 text-center space-y-4">
              <ShieldCheck className="mx-auto h-12 w-12 text-ink-forest" />
              <h1 className="text-[28px] font-extrabold text-ink-deep">
                Xác minh danh tính người xác nhận
              </h1>
              <p className="text-[15px] text-ink-body">
                Để bảo đảm chống gian lận, bạn cần đăng nhập bằng tài khoản Trực tuyến (Supabase) có
                đúng địa chỉ email nhận lời mời xác nhận này.
              </p>
              <Link
                to={`/dang-nhap?next=${encodeURIComponent(`/xac-nhan/${token || ''}`)}`}
                className="btn-primary h-[48px] px-7 text-[16px]"
              >
                Đăng nhập bằng email được mời
              </Link>
            </div>
          ) : loading ? (
            <div className="career-card p-10 text-center text-ink-muted">
              Đang kiểm tra lời mời xác nhận…
            </div>
          ) : !item ? (
            <div className="career-card p-10 text-center space-y-3">
              <h1 className="text-[26px] font-extrabold text-ink-deep">Lời mời không khả dụng</h1>
              <p className="text-[15px] text-ink-body">
                Lời mời đã hết hạn (14 ngày), bị thu hồi, hoặc email đang đăng nhập (
                <strong>{user.email}</strong>) không trùng với email người được mời.
              </p>
              <Link to="/" className="btn-outline-ink h-[44px] px-5 text-[15px]">
                Về trang chủ
              </Link>
            </div>
          ) : done ? (
            <div className="career-card p-10 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-ink-forest" />
              <h1 className="text-[28px] font-extrabold text-ink-deep">Cảm ơn bạn đã phản hồi!</h1>
              <p className="text-[15px] text-ink-body">
                Quyết định <strong>“{decision}”</strong> đã được lưu kèm dấu thời gian. Nếu nội dung
                mục bị sinh viên sửa sau này, nhãn xác nhận sẽ tự động mất để bảo vệ uy tín của bạn.
              </p>
            </div>
          ) : (
            <div className="career-card p-6 sm:p-8 space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-active px-3.5 py-1 text-[12.5px] font-extrabold text-ink-forest">
                  <ShieldCheck className="h-4 w-4" /> Yêu cầu xác nhận trải nghiệm
                </span>
                <h1 className="mt-2 text-[28px] sm:text-[34px] font-extrabold text-ink-deep">
                  {ownerName} mời bạn xác nhận 1 mục hồ sơ
                </h1>
              </div>

              <div className="rounded-[16px] border border-paper-border bg-paper-input p-5 space-y-2.5">
                <h2 className="text-[20px] font-extrabold text-ink">{item.title}</h2>
                <p className="text-[14.5px] font-semibold text-ink-body">
                  {[item.org, item.role, [item.start, item.end].filter(Boolean).join(' – ')]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {item.work && <p className="text-[14.5px] text-ink-body">{item.work}</p>}
                {item.result && (
                  <p className="text-[14.5px] font-semibold text-ink-forest">
                    Kết quả: {item.result}
                  </p>
                )}
                {item.url && /^https:\/\//i.test(item.url) && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#C2410C] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" /> Xem minh chứng đính kèm
                  </a>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[15px] font-bold text-ink">
                    Phản hồi của bạn
                  </label>
                  <select
                    value={decision}
                    onChange={(e) => setDecision(e.target.value as typeof decision)}
                    className="career-input h-[46px]"
                  >
                    <option value="Xác nhận đúng">Xác nhận đúng</option>
                    <option value="Xác nhận một phần">Xác nhận một phần (ghi rõ phần sai)</option>
                    <option value="Không xác nhận">Không xác nhận</option>
                    <option value="Thu hồi">Thu hồi xác nhận đã cấp trước đó</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[15px] font-bold text-ink">
                    Nhận xét ngắn (tùy chọn; bắt buộc nếu xác nhận một phần)
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Nhận xét về tinh thần làm việc hoặc ghi chú điểm chưa khớp..."
                    className="career-input"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[14px] text-ink-body cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pledge}
                    onChange={(e) => setPledge(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-brand-orange shrink-0"
                  />
                  <span>
                    Tôi cam kết phản hồi này đúng theo hiểu biết của tôi. Tên, chức vụ và đơn vị của
                    tôi có thể hiển thị trên mục đã xác nhận và tôi có quyền thu hồi bất cứ lúc nào.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary h-[48px] w-full text-[16.5px]"
                >
                  {submitting ? 'Đang ghi nhận…' : 'Gửi phản hồi xác nhận'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
