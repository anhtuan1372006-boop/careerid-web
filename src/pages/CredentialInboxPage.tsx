import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Check, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { generateId } from '@/lib/vietnamese';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { CredentialRow } from '@/types/portfolio';

export const CredentialInboxPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const upsertEntry = usePortfolioStore((s) => s.upsertEntry);

  const [items, setItems] = useState<CredentialRow[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (authMode !== 'cloud' || !user?.email) return;
    setLoading(true);
    try {
      const list = await supabaseService.listMyCredentials(user.email);
      setItems(list);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể tải hộp thư chứng nhận.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode, user?.email]);

  const handleAction = async (cred: CredentialRow, accept: boolean) => {
    try {
      await supabaseService.claimCredential(cred.code, accept);
      if (accept) {
        await upsertEntry({
          id: generateId('entry'),
          title: cred.title,
          type: 'Chứng chỉ',
          org: cred.organization,
          place: '',
          start: (cred.issued_at || new Date().toISOString()).slice(0, 10),
          end: '',
          ongoing: false,
          team: false,
          role: 'Người nhận chứng nhận',
          skills: '',
          work: `Chứng nhận điện tử phát hành bởi ${cred.organization} (Mã tra cứu: ${cred.code}).`,
          result: cred.award,
          url: '',
          files: [],
          history: [],
          at: Date.now(),
          draft: false,
          trustLevel: 3,
          lockedByPartner: true,
          partnerCredentialCode: cred.code,
          verifierSummary: `${cred.organization} (Đối tác đã xác minh)`,
          source: 'partner',
        });
        toast.success('Đã nhận chứng nhận và thêm vào dòng thời gian với nhãn Đối tác cấp!');
      } else {
        toast.info('Đã từ chối chứng nhận.');
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Thao tác thất bại.');
    }
  };

  return (
    <>
      <PageMeta title="Hộp thư chứng nhận đối tác – CareerID" />
      <PortfolioShell
        title="Hộp thư chứng nhận đối tác"
        subtitle="Chứng nhận do Trường, Khoa, CLB hoặc Doanh nghiệp đối tác phát hành thẳng vào hồ sơ của bạn (Mức tin cậy 3 · Đối tác cấp)."
        actions={
          <Link to="/tra-cuu" className="btn-outline-ink h-[42px] px-4 text-[14.5px] bg-white">
            <Search className="h-4 w-4" />
            Tra cứu mã chứng nhận
          </Link>
        }
      >
        {authMode !== 'cloud' ? (
          <div className="career-card p-8 max-w-2xl space-y-4">
            <h2 className="text-[22px] font-extrabold text-ink-deep">
              Nhận chứng nhận từ Tổ chức đối tác cần tài khoản Trực tuyến
            </h2>
            <p className="text-[15px] text-ink-body">
              Đăng nhập bằng tài khoản Trực tuyến (Supabase) khớp với email nhận chứng nhận để nhận
              chứng chỉ Mức 3 thẳng vào dòng thời gian.
            </p>
            <Link to="/dang-nhap" className="btn-primary h-[46px] px-6 text-[15.5px]">
              Đăng nhập Trực tuyến
            </Link>
          </div>
        ) : loading ? (
          <div className="career-card p-8 text-center text-ink-muted">Đang tải chứng nhận…</div>
        ) : items.length === 0 ? (
          <div className="career-card p-10 text-center space-y-3">
            <Award className="mx-auto h-12 w-12 text-brand-orange" />
            <h2 className="text-[20px] font-extrabold text-ink-deep">Chưa có chứng nhận nào</h2>
            <p className="text-[14.5px] text-ink-body">
              Khi Khoa, CLB hoặc Ban tổ chức cuộc thi phát chứng nhận tới email{' '}
              <strong>{user?.email}</strong>, chứng nhận sẽ xuất hiện ngay tại đây.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((cred) => (
              <article key={cred.code} className="career-card p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  {cred.status === 'claimed' ? (
                    <TrustBadge level={3} />
                  ) : (
                    <span className="rounded-full bg-paper-deep px-3 py-0.5 text-[12px] font-bold text-ink">
                      {
                        {
                          sent: 'Đang chờ nhận',
                          declined: 'Đã từ chối',
                          revoked: 'Đã thu hồi',
                        }[cred.status]
                      }
                    </span>
                  )}
                  <span className="text-[12.5px] text-ink-muted">
                    {new Date(cred.issued_at).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <h2 className="text-[20px] font-extrabold text-ink-deep">{cred.title}</h2>
                <p className="text-[14.5px] font-semibold text-ink-forest">
                  {cred.organization} · {cred.award}
                </p>
                <div className="rounded-[10px] bg-paper-input border border-paper-border px-3 py-1.5 font-mono text-[12px] text-ink-muted">
                  Mã tra cứu: {cred.code}
                </div>

                {cred.status === 'sent' && (
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleAction(cred, true)}
                      className="btn-primary h-[42px] flex-1 text-[14.5px]"
                    >
                      <Check className="h-4 w-4" /> Nhận vào Hồ sơ số
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(cred, false)}
                      className="btn-outline-ink h-[42px] px-4 text-[14.5px]"
                    >
                      <X className="h-4 w-4" /> Từ chối
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </PortfolioShell>
    </>
  );
};
