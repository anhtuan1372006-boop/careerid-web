import { strToU8, zipSync } from 'fflate';
import type { CV } from '@/types/cv';
import type { ConsentRecord, PortfolioEntry, PortfolioProfile } from '@/types/portfolio';

export function exportFullPortfolioZip(params: {
  profile: PortfolioProfile;
  entries: PortfolioEntry[];
  cvs: CV[];
  consents?: ConsentRecord;
}): string {
  const clonedEntries = structuredClone(params.entries);
  const files: Record<string, Uint8Array> = {};

  for (const entry of clonedEntries) {
    for (const f of entry.files || []) {
      const ext = f.type === 'application/pdf' ? '.pdf' : '.jpg';
      const relPath = `minh-chung/${f.hash.slice(0, 16)}-${f.name.replace(/[^\w.-]+/g, '_')}`;
      const finalPath = relPath.endsWith(ext) ? relPath : `${relPath}${ext}`;
      const base64 = f.data.includes(',') ? f.data.split(',')[1] : f.data;
      try {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        files[finalPath] = bytes;
      } catch {
        // Skip malformed base64 gracefully
      }
      f.data = `[Đã xuất tại ${finalPath}]`;
    }
  }

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    platform: 'CareerID – Hồ sơ nghề nghiệp số',
    profile: params.profile,
    consents: params.consents || null,
    entries: clonedEntries,
    cvs: params.cvs,
  };

  files['careerid-hoso.json'] = strToU8(JSON.stringify(exportPayload, null, 2));
  files['README.txt'] = strToU8(
    [
      'CareerID – Gói sao lưu toàn bộ dữ liệu hồ sơ nghề nghiệp số',
      `Xuất lúc: ${new Date().toLocaleString('vi-VN')}`,
      `Chủ hồ sơ: ${params.profile.name} (${params.profile.email})`,
      `Tổng số trải nghiệm: ${params.entries.length}`,
      `Tổng số bản CV: ${params.cvs.length}`,
      '',
      'Thư mục gồm:',
      '- careerid-hoso.json: toàn bộ dữ liệu hồ sơ, trải nghiệm, lịch sử chỉnh sửa và CV theo định dạng JSON mở.',
      '- minh-chung/: các tệp ảnh/PDF minh chứng bạn đã tải lên (kèm mã băm SHA-256).',
    ].join('\n'),
  );

  const zipped = zipSync(files, { level: 6 });
  const copy = new Uint8Array(zipped.byteLength);
  copy.set(zipped);
  const blob = new Blob([copy.buffer], { type: 'application/zip' });
  const fileName = `CareerID-HoSo-${new Date().toISOString().slice(0, 10)}.zip`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return fileName;
}
