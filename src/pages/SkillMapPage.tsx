import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Paperclip, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import {
  hasEvidence,
  resolveEntryTrustLevel,
  splitNormalizedSkills,
} from '@/services/portfolioSeed';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export const SkillMapPage: React.FC = () => {
  const profile = usePortfolioStore((s) => s.profile);
  const entries = usePortfolioStore((s) => s.entries);

  const skillStats = useMemo(() => {
    const names = Array.from(
      new Set([
        ...splitNormalizedSkills(profile?.skills),
        ...entries.flatMap((e) => splitNormalizedSkills(e.skills)),
      ]),
    );

    return names
      .map((skill) => {
        const linked = entries.filter((e) => splitNormalizedSkills(e.skills).includes(skill));
        const withProof = linked.filter(hasEvidence).length;
        const verified = linked.filter((e) => resolveEntryTrustLevel(e) >= 2).length;
        return { skill, linked, withProof, verified };
      })
      .sort((a, b) => b.linked.length - a.linked.length || b.verified - a.verified);
  }, [profile?.skills, entries]);

  const maxCount = Math.max(1, ...skillStats.map((s) => s.linked.length));

  return (
    <>
      <PageMeta title="Bản đồ kỹ năng – CareerID" />
      <PortfolioShell
        title="Bản đồ kỹ năng có minh chứng"
        subtitle="Mỗi kỹ năng đều được đối chiếu trực tiếp với các dự án, đồ án và minh chứng thật thay vì tự chấm điểm cảm tính."
        actions={
          <>
            <Link to="/trai-nghiem" className="btn-outline-ink h-[42px] px-4 text-[14.5px] bg-white">
              <Plus className="h-4 w-4" />
              Thêm trải nghiệm
            </Link>
            <Link to="/theo-vi-tri" className="btn-primary h-[42px] px-5 text-[15px]">
              <Sparkles className="h-4 w-4" />
              Đối chiếu với JD tuyển dụng
            </Link>
          </>
        }
      >
        {skillStats.length === 0 ? (
          <div className="career-card p-10 text-center space-y-4">
            <BarChart3 className="mx-auto h-12 w-12 text-ink-forest" />
            <h2 className="text-[22px] font-extrabold text-ink-deep">Bản đồ kỹ năng đang chờ bạn</h2>
            <p className="mx-auto max-w-md text-[15px] text-ink-body">
              Gắn kỹ năng vào các mục trải nghiệm trong dòng thời gian, CareerID sẽ tự động chuẩn hóa
              tên kỹ năng và đếm số minh chứng cho bạn.
            </p>
            <Link to="/trai-nghiem" className="btn-primary h-[46px] px-6 text-[16px]">
              Thêm mục trải nghiệm đầu tiên
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {skillStats.map((item) => {
              const barPct = Math.max(18, Math.round((item.linked.length / maxCount) * 100));
              return (
                <article
                  key={item.skill}
                  className="rounded-[20px] border border-paper-border bg-white p-5 shadow-card-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[19px] font-extrabold text-ink-deep">{item.skill}</h2>
                      <span className="rounded-full bg-mint-active px-2.5 py-0.5 text-[12px] font-bold text-ink-forest">
                        {item.linked.length} mục
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper-deep">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#062E24] to-[#5FD3B8]"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-3 text-[12.5px] font-semibold text-ink-body">
                      <span className="inline-flex items-center gap-1">
                        <Paperclip className="h-3.5 w-3.5 text-ink-forest" />
                        {item.withProof} có minh chứng
                      </span>
                      {item.verified > 0 && (
                        <span className="inline-flex items-center gap-1 text-ink-forest">
                          <ShieldCheck className="h-3.5 w-3.5 text-brand-orange" />
                          {item.verified} đã xác nhận
                        </span>
                      )}
                    </div>

                    {item.linked.length > 0 ? (
                      <div className="mt-3.5 space-y-1.5 border-t border-paper-border/70 pt-3">
                        {item.linked.map((e) => (
                          <Link
                            key={e.id}
                            to={`/chi-tiet/${e.id}`}
                            className="flex items-center justify-between gap-2 rounded-[9px] px-2.5 py-1.5 text-[13.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-[#C2410C]"
                          >
                            <span className="truncate">{e.title}</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-[13px] italic text-ink-muted">
                        Kỹ năng khai ở hồ sơ nền — chưa có trải nghiệm minh chứng cụ thể.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </PortfolioShell>
    </>
  );
};
