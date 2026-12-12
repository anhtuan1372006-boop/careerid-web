import { generateId } from '@/lib/vietnamese';
import type { EvidenceFile } from '@/types/portfolio';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'yahoo.com.vn',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'live.com',
  'proton.me',
  'protonmail.com',
]);

export function classifyVerifierEmailDomain(email: string): 'org' | 'free' {
  const domain = email.trim().toLowerCase().split('@')[1] || '';
  if (!domain || FREE_EMAIL_DOMAINS.has(domain)) return 'free';
  return 'org';
}

export async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Compresses images, strips EXIF/GPS metadata by re-encoding on Canvas,
 * validates PDF magic bytes, computes SHA-256 hash, checks duplicates,
 * and computes an automated risk score (0-100) per Spec Section 6.3.
 */
export async function processEvidenceFile(
  file: File,
  existingHashes: Set<string>,
): Promise<EvidenceFile> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Mỗi tệp minh chứng tối đa 10 MB.');
  }

  let buffer = await file.arrayBuffer();
  let name = file.name;
  let type = file.type;
  let exifStripped = false;
  const riskFlags: string[] = [];
  let riskScore = 0;

  if (ALLOWED_IMAGE_TYPES.includes(type)) {
    const bitmap = await createImageBitmap(file);
    if (bitmap.width < 200 || bitmap.height < 200) {
      riskFlags.push('Ảnh độ phân giải thấp (<200px)');
      riskScore += 18;
    }
    const maxEdge = 1800;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Không thể xử lý ảnh trên trình duyệt này.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.86),
    );
    if (!blob) throw new Error('Không thể nén ảnh minh chứng.');
    buffer = await blob.arrayBuffer();
    name = name.replace(/\.[^.]+$/, '') + '.jpg';
    type = 'image/jpeg';
    exifStripped = true; // Canvas re-encode strips all EXIF & GPS coordinates
  } else if (type === 'application/pdf') {
    const header = new TextDecoder().decode(buffer.slice(0, 5));
    if (header !== '%PDF-') {
      throw new Error('Tệp PDF không hợp lệ hoặc bị hỏng.');
    }
  } else {
    throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc tài liệu PDF.');
  }

  const hash = await sha256Hex(buffer);

  if (existingHashes.has(hash)) {
    riskFlags.push('Phát hiện tệp trùng lặp SHA-256 với minh chứng đã tải lên');
    riskScore += 45;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Lỗi đọc tệp'));
    reader.readAsDataURL(new Blob([buffer], { type }));
  });

  return {
    id: generateId('ev'),
    name,
    type,
    data: dataUrl,
    hash,
    size: buffer.byteLength,
    exifStripped,
    riskScore: Math.min(100, riskScore),
    riskFlags,
    createdAt: new Date().toISOString(),
  };
}
