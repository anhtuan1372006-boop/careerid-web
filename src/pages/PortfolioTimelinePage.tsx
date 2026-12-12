import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Filter, Paperclip, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { normalizeSearch } from '@/lib/vietnamese';
import {
  computeSemesters,
  hasEvidence,
  resolveEntryTrustLevel,
  splitNormalizedSkills,
} from '@/services/portfolioSeed';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { ENTRY_TYPES, type PortfolioEntry } from '@/types/portfolio';

export const PortfolioTimelinePage: React.FC = () => {
  const profile = usePortfolioStore((s) => s.profile);
  const entries = usePortfolioStore((s) => s.entries);
  const addExtraSemester = usePortfolioStore((s) => s.addExtraSemester);

  const [typeFilter, setTypeFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyNonEmpty, setOnlyNonEmpty] = useState(false);

  const allSkills = useMemo(
    () =>
      Array.from(
        new Set([
          ...splitNormalizedSkills(profile?.skills),
          ...entries.flatMap((e) => splitNormalizedSkills(e.skills)),
        ]),
      ),
    [profile?.skills, entries],
  );

  const filteredEntries = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    return entries.filter((e) => {
      if (typeFilter && e.type !== typeFilter) return false;
      if (skillFilter && !splitNormalizedSkills(e.skills).includes(skillFilter)) return false;
      if (q) {
        const hay = normalizeSearch([e.title, e.org, e.role, e.work, e.result, e.skills].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, typeFilter, skillFilter, searchQuery]);

  const groupedSemesters = useMemo(() => {
    const periods = computeSemesters(
      profile || { start: '2024-09', years: 4, terms: 2, extra: 0 },
    ).map((p) => ({
      key: `sem-${p.index}`,
      name: p.name,
      subtitle: p.academicYear,
      start: p.start,
      end: p.end,
      items: [] as PortfolioEntry[],
    }));

    const overflowBuckets = new Map<
      string,
      { key: string; name: string; subtitle: string; start: string; end: string; items: PortfolioEntry[] }
    >();

    for (const entry of filteredEntries) {
      const matched = entry.start
        ? periods.find((p) => entry.start >= p.start && entry.start < p.end)
        : null;
      if (matched) {
        matched.items.push(entry);
      } else {
        const yr = entry.start?.slice(0, 4);
        const key = yr ? `year-${yr}` : 'unassigned';
        const label = yr ? `Giai đoạn năm ${yr}` : 'Chưa gắn ngày (Bản nháp)';
        if (!overflowBuckets.has(key)) {
          overflowBuckets.set(key, {
            key,
            name: label,
            subtitle: yr ? 'Ngoài khung học kỳ chính / Đi làm' : 'Cần bổ sung ngày bắt đầu',
            start: '',
            end: '',
            items: [],
          });
        }
        overflowBuckets.get(key)!.items.push(entry);
      }
    }

    const combined = [...periods, ...Array.from(overflowBuckets.values())];
    return onlyNonEmpty ? combined.filter((g) => g.items.length > 0) : combined;
  }, [profile, filteredEntries, onlyNonEmpty]);

  const handleAddTerm = async () => {
    await addExtraSemester();
    toast.success('Đã thêm 1 trang học kỳ mới vào dòng thời gian!');
  };

  return (
    <>
      <PageMeta title="Dòng thời gian Hồ sơ số – CareerID" />
      <PortfolioShell
        title="Dòng thời gian học kỳ"
        subtitle="Mỗi học kỳ là một trang hồ sơ. Mọi trải nghiệm tự động xếp vào đúng học kỳ theo ngày thực tế."
        actions={
          <>
            <button
              type="button"
              onClick={handleAddTerm}
              className="btn-outline-ink h-[44px] px-4 text-[14.5px] bg-white"
            >
              <CalendarPlus className="h-4 w-4" />
              Thêm học kỳ
            </button>
            <Link to="/trai-nghiem" className="btn-primary h-[44px] px-5 text-[15.5px]">
              <Plus className="h-4 w-4" />
              Thêm trải nghiệm
            </Link>
          </>
        }
      >
        {/* Filters Bar */}
        <div className="rounded-[18px] border border-paper-border bg-white p-4 shadow-card-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên dự án, đơn vị, kỹ năng..."
              className="career-input h-[42px] pl-10 text-[14.5px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-ink-muted hidden sm:block" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Lọc theo loại trải nghiệm"
              className="career-input h-[42px] w-auto text-[14px]"
            >
              <option value="">Tất cả loại ({entries.length})</option>
              {ENTRY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              aria-label="Lọc theo kỹ năng"
              className="career-input h-[42px] w-auto text-[14px]"
            >
              <option value="">Tất cả kỹ năng</option>
              {allSkills.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={onlyNonEmpty}
              onChange={(e) => setOnlyNonEmpty(e.target.checked)}
              className="h-4 w-4 accent-brand-orange"
            />
            Chỉ hiện kỳ có mục
          </label>
        </div>

        {/* Vertical Mint-to-Orange Timeline (Spec Section 15.4) */}
        <div className="relative mt-7 pl-6 sm:pl-9">
          <div
            className="pointer-events-none absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-[4px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, #5FD3B8 0%, #A8F3E3 45%, #EC550F 100%)',
            }}
            aria-hidden="true"
          />

          <div className="space-y-5">
            {groupedSemesters.map((group) => {
              const evCount = group.items.filter(hasEvidence).length;
              const verCount = group.items.filter((e) => resolveEntryTrustLevel(e) >= 2).length;
              return (
                <section
                  key={group.key}
                  className="relative rounded-[20px] border border-paper-border bg-white p-5 sm:p-6 shadow-card-sm overflow-hidden"
                >
                  {/* Folded corner notebook accent */}
                  <div
                    className="pointer-events-none absolute right-0 top-0 h-8 w-8 bg-gradient-to-bl from-[#EFE6DC] via-[#F7EFE5] to-transparent"
                    aria-hidden="true"
                  />
                  {/* Timeline node dot */}
                  <span
                    className={`absolute -left-[25px] sm:-left-[34px] top-7 flex h-5 w-5 items-center justify-center rounded-full border-[3px] border-paper shadow-sm ${
                      group.items.length > 0 ? 'bg-brand-orange' : 'bg-mint-line'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-border/70 pb-3">
                    <div>
                      <h2 className="text-[20px] font-extrabold text-ink-deep">
                        {group.name}{' '}
                        <span className="text-[14.5px] font-semibold text-ink-muted">
                          · {group.subtitle}
                        </span>
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold">
                      <span className="rounded-full bg-paper-deep px-3 py-1 text-ink">
                        {group.items.length} mục
                      </span>
                      {evCount > 0 && (
                        <span className="rounded-full bg-mint-active px-3 py-1 text-ink-forest">
                          {evCount} có minh chứng
                        </span>
                      )}
                      {verCount > 0 && (
                        <span className="rounded-full bg-ink-forest px-3 py-1 text-white">
                          {verCount} đã xác nhận
                        </span>
                      )}
                      <Link
                        to={`/trai-nghiem?start=${group.start || ''}`}
                        className="rounded-full border border-brand-orange/40 bg-brand-peachSoft px-3 py-1 text-[#C2410C] hover:bg-brand-peach"
                      >
                        + Ghi vào kỳ này
                      </Link>
                    </div>
                  </div>

                  {group.items.length === 0 ? (
                    <p className="mt-3 text-[14px] italic text-ink-muted">
                      Trang học kỳ này đang trống — bấm “+ Ghi vào kỳ này” để lưu đồ án, CLB hoặc chứng chỉ.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {group.items.map((entry) => {
                        const trust = resolveEntryTrustLevel(entry);
                        const skList = splitNormalizedSkills(entry.skills);
                        return (
                          <Link
                            key={entry.id}
                            to={`/chi-tiet/${entry.id}`}
                            className="group flex flex-col justify-between rounded-[16px] border border-paper-border bg-paper-input p-4 hover:border-brand-orange hover:shadow-card-sm transition-all"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="rounded-md bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-ink-body border border-paper-border">
                                  {entry.type}
                                </span>
                                {entry.draft ? (
                                  <span className="rounded-full bg-lilac-pill px-2.5 py-0.5 text-[11.5px] font-bold text-lilac-deep">
                                    Bản nháp
                                  </span>
                                ) : (
                                  <TrustBadge level={trust} />
                                )}
                              </div>
                              <h3 className="mt-2.5 text-[16.5px] font-extrabold text-ink-deep group-hover:text-brand-orange transition-colors">
                                {entry.title}
                              </h3>
                              <p className="mt-0.5 text-[13.5px] font-medium text-ink-body">
                                {[entry.role, entry.org].filter(Boolean).join(' · ')}
                              </p>
                              {entry.result && (
                                <p className="mt-2 line-clamp-2 text-[13.5px] text-ink-muted">
                                  {entry.result}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-paper-border/60 pt-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {skList.slice(0, 3).map((sk) => (
                                  <span
                                    key={sk}
                                    className="rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-semibold text-ink border border-paper-border"
                                  >
                                    {sk}
                                  </span>
                                ))}
                                {skList.length > 3 && (
                                  <span className="text-[11.5px] text-ink-muted">
                                    +{skList.length - 3}
                                  </span>
                                )}
                              </div>
                              {hasEvidence(entry) && (
                                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-forest">
                                  <Paperclip className="h-3.5 w-3.5" />
                                  {(entry.files?.length || 0) + (entry.url ? 1 : 0)} minh chứng
                                </span>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </PortfolioShell>
    </>
  );
};
