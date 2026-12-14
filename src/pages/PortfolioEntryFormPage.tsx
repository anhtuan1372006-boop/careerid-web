import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Link2,
  Lock,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { generateId } from '@/lib/vietnamese';
import { useEntitlements } from '@/hooks/useEntitlements';
import { processEvidenceFile } from '@/services/evidence';
import { resolveEntryTrustLevel } from '@/services/portfolioSeed';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { ENTRY_TYPES, type EvidenceFile, type PortfolioEntry } from '@/types/portfolio';

export const PortfolioEntryFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const authMode = useAuthStore((s) => s.authMode);
  const entries = usePortfolioStore((s) => s.entries);
  const upsertEntry = usePortfolioStore((s) => s.upsertEntry);
  const ent = useEntitlements();

  const existing = useMemo(() => (id ? entries.find((e) => e.id === id) : undefined), [id, entries]);

  const [title, setTitle] = useState(existing?.title || '');
  const [type, setType] = useState<string>(existing?.type || 'Dự án');
  const [org, setOrg] = useState(existing?.org || '');
  const [place, setPlace] = useState(existing?.place || '');
  const [start, setStart] = useState(existing?.start || searchParams.get('start') || '');
  const [end, setEnd] = useState(existing?.end || '');
  const [ongoing, setOngoing] = useState(existing?.ongoing || false);
  const [team, setTeam] = useState(existing?.team || false);
  const [role, setRole] = useState(existing?.role || '');
  const [skills, setSkills] = useState(existing?.skills || '');
  const [work, setWork] = useState(existing?.work || '');
  const [result, setResult] = useState(existing?.result || '');
  const [url, setUrl] = useState(existing?.url || '');
  const [files, setFiles] = useState<EvidenceFile[]>(existing?.files || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const isLocked = Boolean(existing?.lockedByPartner);
  const wasVerified = existing ? resolveEntryTrustLevel(existing) === 2 : false;

  const existingHashesAcrossPortfolio = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries) {
      if (e.id === existing?.id) continue;
      for (const f of e.files || []) set.add(f.hash);
    }
    for (const f of files) set.add(f.hash);
    return set;
  }, [entries, existing?.id, files]);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (!picked.length) return;
    if (files.length + picked.length > 10) {
      toast.error('Mỗi trải nghiệm tối đa 10 tệp minh chứng.');
      return;
    }

    setUploading(true);
    try {
      const added: EvidenceFile[] = [];
      const runningHashes = new Set(existingHashesAcrossPortfolio);
      for (const file of picked) {
        const processed = await processEvidenceFile(file, runningHashes);
        runningHashes.add(processed.hash);
        if (processed.riskFlags.length > 0) {
          toast.warning(`${processed.name}: ${processed.riskFlags[0]}`);
        }
        added.push(processed);
      }

      const nextFiles = [...files, ...added];
      const totalBytes = [
        ...entries.filter((item) => item.id !== existing?.id),
        { files: nextFiles },
      ]
        .flatMap((item) => item.files || [])
        .reduce((acc, f) => acc + (f.size || 0), 0);

      if (authMode === 'cloud' && totalBytes > 9 * 1024 * 1024) {
        toast.error('Tổng dung lượng tệp trên bản thử nghiệm trực tuyến tối đa 9 MB. Hãy dùng liên kết HTTPS thay thế.');
        return;
      }
      if (totalBytes > ent.storageLimitBytes) {
        if (ent.isPlus) toast.error('Đã đạt giới hạn 5 GB minh chứng của gói Plus.');
        else ent.requirePlus('storage');
        return;
      }

      setFiles(nextFiles);
      toast.success(
        `Đã thêm ${added.length} minh chứng (nén ảnh, xóa GPS & tạo mã băm SHA-256 tự động).`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xử lý tệp minh chứng.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (asDraft: boolean) => {
    if (isLocked) {
      toast.error('Mục do Đối tác cấp không thể chỉnh sửa nội dung chính.');
      return;
    }
    if (!title.trim()) {
      toast.error('Vui lòng nhập tiêu đề trải nghiệm.');
      return;
    }
    if (!asDraft && !start) {
      toast.error('Vui lòng chọn ngày bắt đầu (hoặc bấm "Lưu nháp nhanh" để bổ sung sau).');
      return;
    }
    if (!asDraft && team && !work.trim()) {
      toast.error('Với hoạt động nhóm, bạn cần mô tả rõ phần việc cá nhân đã trực tiếp thực hiện.');
      return;
    }
    if (end && start && !ongoing && end < start) {
      toast.error('Ngày kết thúc phải sau ngày bắt đầu.');
      return;
    }
    if (url.trim()) {
      try {
        const parsed = new URL(url.trim());
        if (parsed.protocol !== 'https:') {
          toast.error('Liên kết minh chứng cần bắt đầu bằng https://');
          return;
        }
      } catch {
        toast.error('Liên kết minh chứng chưa đúng định dạng URL.');
        return;
      }
    }

    setSaving(true);
    try {
      const mainFieldsChanged =
        existing &&
        (existing.title !== title.trim() ||
          existing.org !== org.trim() ||
          existing.role !== role.trim() ||
          existing.start !== start ||
          existing.work !== work.trim() ||
          existing.result !== result.trim());

      const history = existing
        ? [
            ...(existing.history || []),
            {
              at: existing.at,
              title: existing.title,
              org: existing.org,
              role: existing.role,
              work: existing.work,
              result: existing.result,
              start: existing.start,
              end: existing.end,
            },
          ].slice(-20)
        : [];

      const nextEntry: PortfolioEntry = {
        id: existing?.id || generateId('entry'),
        title: title.trim(),
        type,
        org: org.trim(),
        place: place.trim(),
        start,
        end: ongoing ? '' : end,
        ongoing,
        team,
        role: role.trim(),
        skills: skills.trim(),
        work: work.trim(),
        result: result.trim(),
        url: url.trim(),
        files,
        history,
        at: Date.now(),
        draft: asDraft,
        // Rule 6.2: Editing core content of a verified entry downgrades it back from Level 2
        trustLevel: wasVerified && mainFieldsChanged ? undefined : existing?.trustLevel,
        verifierSummary: wasVerified && mainFieldsChanged ? undefined : existing?.verifierSummary,
        source: existing?.source || 'self',
      };

      await upsertEntry(nextEntry);
      toast.success(
        asDraft
          ? 'Đã lưu mục nháp! Bạn có thể bổ sung chi tiết và minh chứng sau.'
          : wasVerified && mainFieldsChanged
            ? 'Đã lưu thay đổi. Vì nội dung chính thay đổi, mục sẽ cần mời xác nhận lại.'
            : 'Đã lưu trải nghiệm vào dòng thời gian!',
      );
      navigate(`/chi-tiet/${nextEntry.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể lưu trải nghiệm.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title={`${existing ? 'Chỉnh sửa' : 'Thêm'} trải nghiệm – CareerID`} />
      <PortfolioShell
        title={existing ? 'Chỉnh sửa trải nghiệm' : 'Thêm trang trải nghiệm mới'}
        subtitle="Ghi nhanh trong 1 phút bằng Lưu nháp, hoặc điền đầy đủ kết quả và đính kèm minh chứng."
        actions={
          <Link to="/hoc-ky" className="btn-outline-ink h-[42px] px-4 text-[14.5px] bg-white">
            <ArrowLeft className="h-4 w-4" />
            Về dòng thời gian
          </Link>
        }
      >
        {isLocked && (
          <div className="mb-5 flex items-center gap-3 rounded-[16px] border border-brand-orange/40 bg-brand-peachSoft p-4 text-[14.5px] text-ink">
            <Lock className="h-5 w-5 text-brand-orange shrink-0" />
            <span>
              Mục này có nhãn <strong>Đối tác cấp</strong> nên nội dung chính được khóa để bảo toàn
              tính xác thực.
            </span>
          </div>
        )}

        {wasVerified && !isLocked && (
          <div className="mb-5 flex items-center gap-3 rounded-[16px] border border-[#E5C185] bg-[#FFF8EB] p-4 text-[14.5px] text-[#7A4A00]">
            <AlertTriangle className="h-5 w-5 text-[#B26A00] shrink-0" />
            <span>
              <strong>Quy tắc giữ nhãn (Mục 6.2):</strong> Trải nghiệm này đang ở mức{' '}
              <strong>Đã xác nhận</strong>. Nếu bạn sửa tiêu đề, đơn vị, thời gian, vai trò hoặc kết
              quả, nhãn xác nhận sẽ tự động hạ về mức “Có minh chứng” và cần xác nhận lại.
            </span>
          </div>
        )}

        <div className="career-card p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                Tiêu đề trải nghiệm <span className="text-brand-orange">*</span>
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Xây dựng website quản lý thư viện, Giải Nhì Olympic Tin học..."
                className="career-input h-[48px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">Loại trải nghiệm</label>
              <select
                disabled={isLocked}
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="career-input h-[48px]"
              >
                {ENTRY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">
                Đơn vị / Tổ chức / CLB
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="Ví dụ: Khoa CNTT – ĐH Nghệ An, CLB Tin học..."
                className="career-input h-[48px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">Vai trò của bạn</label>
              <input
                type="text"
                disabled={isLocked}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ví dụ: Trưởng nhóm kỹ thuật, Tình nguyện viên..."
                className="career-input h-[48px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">Địa điểm</label>
              <input
                type="text"
                disabled={isLocked}
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="TP. Vinh, Nghệ An / Trực tuyến..."
                className="career-input h-[48px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">
                Ngày bắt đầu <span className="text-brand-orange">*</span>
              </label>
              <input
                type="date"
                disabled={isLocked}
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="career-input h-[48px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[15px] font-bold text-ink">Ngày kết thúc</label>
              <input
                type="date"
                disabled={isLocked || ongoing}
                value={ongoing ? '' : end}
                onChange={(e) => setEnd(e.target.value)}
                className="career-input h-[48px] disabled:opacity-50"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={ongoing}
                  onChange={(e) => setOngoing(e.target.checked)}
                  className="h-4 w-4 accent-brand-orange"
                />
                Đang tham gia / Đang thực hiện
              </label>
              <label className="inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={team}
                  onChange={(e) => setTeam(e.target.checked)}
                  className="h-4 w-4 accent-brand-orange"
                />
                Hoạt động / Đồ án nhóm (bắt buộc nêu rõ phần việc cá nhân)
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[15px] font-bold text-ink">
                Phần việc tôi trực tiếp thực hiện {team && <span className="text-brand-orange">*</span>}
              </label>
              <textarea
                rows={3}
                disabled={isLocked}
                value={work}
                onChange={(e) => setWork(e.target.value)}
                placeholder="Mô tả rõ hành động và phần việc thuộc trách nhiệm của riêng bạn..."
                className="career-input"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[15px] font-bold text-ink">
                Kết quả đo được (số liệu, sản phẩm bàn giao, giải thưởng)
              </label>
              <textarea
                rows={2}
                disabled={isLocked}
                value={result}
                onChange={(e) => setResult(e.target.value)}
                placeholder="Ví dụ: Đạt 9,2/10 điểm đồ án, phục vụ 300 sinh viên đăng ký, giảm 40% thời gian tổng hợp..."
                className="career-input"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[15px] font-bold text-ink">
                Kỹ năng sử dụng (ngăn cách bằng dấu phẩy)
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Ví dụ: React, TypeScript, Excel, Thuyết trình, Làm việc nhóm"
                className="career-input h-[48px]"
              />
            </div>

            {/* Evidence Zone */}
            <div className="md:col-span-2 rounded-[18px] border border-mint-line/60 bg-[#F4FCF9] p-5 space-y-4">
              <div>
                <h2 className="text-[18px] font-extrabold text-ink-forest">
                  Minh chứng đính kèm (Riêng tư mặc định)
                </h2>
                <p className="mt-1 text-[13.5px] text-ink-body">
                  Tải tối đa 10 ảnh (JPG/PNG/WebP) hoặc PDF (≤ 10 MB/tệp). Hệ thống tự động nén ảnh,{' '}
                  <strong>xóa tọa độ GPS/EXIF</strong> để bảo vệ riêng tư, tính mã băm SHA-256 và
                  kiểm tra trùng lặp. Chỉ tải ảnh bạn được phép sử dụng.
                </p>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[14.5px] font-bold text-ink">
                  <Link2 className="h-4 w-4 text-ink-forest" />
                  Liên kết minh chứng HTTPS (GitHub, Behance, Google Drive, bài báo...)
                </label>
                <input
                  type="url"
                  disabled={isLocked}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="career-input h-[46px] bg-white"
                />
              </div>

              {!isLocked && (
                <div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border-2 border-dashed border-mint-line bg-white px-5 py-3 text-[14.5px] font-bold text-ink-forest hover:bg-mint-active/40 transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>{uploading ? 'Đang kiểm tra & xử lý tệp…' : 'Chọn ảnh hoặc tệp PDF minh chứng'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFilePick}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {files.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start gap-3 rounded-[14px] border border-paper-border bg-white p-3"
                    >
                      {f.type.startsWith('image/') ? (
                        <img
                          src={f.data}
                          alt={f.name}
                          className="h-16 w-16 shrink-0 rounded-[10px] object-cover border border-paper-border"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[10px] bg-brand-peachSoft text-brand-orange">
                          <FileText className="h-7 w-7" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-bold text-ink">{f.name}</div>
                        <div className="mt-0.5 text-[11.5px] text-ink-muted">
                          {(f.size / 1024).toFixed(0)} KB · SHA-256: {f.hash.slice(0, 12)}…
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {f.exifStripped && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-mint-active px-2 py-0.5 text-[11px] font-bold text-ink-forest">
                              <CheckCircle2 className="h-3 w-3" /> Đã xóa GPS/EXIF
                            </span>
                          )}
                          {f.riskFlags.map((flag) => (
                            <span
                              key={flag}
                              className="inline-flex items-center gap-1 rounded-full bg-feedback-badBg px-2 py-0.5 text-[11px] font-bold text-feedback-badText"
                            >
                              <ShieldAlert className="h-3 w-3" /> {flag}
                            </span>
                          ))}
                        </div>
                      </div>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((item) => item.id !== f.id))}
                          aria-label={`Gỡ tệp ${f.name}`}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-feedback-badBg hover:text-feedback-badText"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {!isLocked && (
            <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-paper-border pt-6">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="btn-outline-ink h-[48px] px-5 text-[15.5px]"
              >
                Lưu nháp nhanh
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="btn-primary h-[48px] px-7 text-[16.5px]"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Đang lưu…' : 'Lưu vào dòng thời gian'}</span>
              </button>
            </div>
          )}
        </div>
      </PortfolioShell>
    </>
  );
};
