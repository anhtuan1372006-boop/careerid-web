/**
 * Tạo chuỗi mã VietQR (chuẩn EMVCo / NAPAS 247) để chuyển khoản nhanh.
 * Mã được tạo hoàn toàn trên trình duyệt, không gửi dữ liệu ra dịch vụ bên ngoài.
 */

export interface VietQrInput {
  bankBin: string;
  accountNo: string;
  amount?: number;
  description?: string;
}

export const VN_BANKS: Array<{ bin: string; name: string }> = [
  { bin: '970436', name: 'Vietcombank' },
  { bin: '970415', name: 'VietinBank' },
  { bin: '970418', name: 'BIDV' },
  { bin: '970405', name: 'Agribank' },
  { bin: '970422', name: 'MB Bank' },
  { bin: '970407', name: 'Techcombank' },
  { bin: '970416', name: 'ACB' },
  { bin: '970432', name: 'VPBank' },
  { bin: '970423', name: 'TPBank' },
  { bin: '970403', name: 'Sacombank' },
  { bin: '970441', name: 'VIB' },
  { bin: '970426', name: 'MSB' },
  { bin: '970443', name: 'SHB' },
  { bin: '970437', name: 'HDBank' },
  { bin: '970448', name: 'OCB' },
];

function tlv(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

/** CRC16-CCITT (khởi tạo 0xFFFF, đa thức 0x1021) theo yêu cầu của EMVCo. */
export function crc16Ccitt(input: string): string {
  let crc = 0xffff;
  const bytes = new TextEncoder().encode(input);
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Bỏ dấu tiếng Việt và ký tự lạ để nội dung chuyển khoản đọc được ở mọi ngân hàng. */
export function sanitizeTransferNote(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

export function buildVietQrPayload({ bankBin, accountNo, amount, description }: VietQrInput): string {
  const bin = bankBin.replace(/\D/g, '');
  const account = accountNo.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(bin)) throw new Error('Mã ngân hàng (BIN) gồm 6 chữ số.');
  if (!/^[0-9A-Za-z]{4,19}$/.test(account)) throw new Error('Số tài khoản nhận chưa hợp lệ.');

  const beneficiary = tlv('00', bin) + tlv('01', account);
  const merchantInfo = tlv('00', 'A000000727') + tlv('01', beneficiary) + tlv('02', 'QRIBFTTA');
  const hasAmount = typeof amount === 'number' && amount > 0;

  let payload =
    tlv('00', '01') +
    tlv('01', hasAmount ? '12' : '11') +
    tlv('38', merchantInfo) +
    tlv('53', '704') +
    (hasAmount ? tlv('54', String(Math.round(amount))) : '') +
    tlv('58', 'VN');

  const note = description ? sanitizeTransferNote(description) : '';
  if (note) payload += tlv('62', tlv('08', note));

  payload += '6304';
  return payload + crc16Ccitt(payload);
}
