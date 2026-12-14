import { beforeEach, describe, expect, it } from 'vitest';
import { buildVietQrPayload, crc16Ccitt, sanitizeTransferNote } from '@/lib/vietqr';
import {
  addWorkingDays,
  canRequestRefund,
  createBillingBackend,
  isSubscriptionActive,
  makeOrderCode,
  quoteOrder,
} from './billing';
import type { BillingOrder } from '@/types/billing';

describe('VietQR', () => {
  it('computes CRC16-CCITT (FALSE) like the EMVCo spec', () => {
    expect(crc16Ccitt('123456789')).toBe('29B1');
  });

  it('builds a payload with bank BIN, account, amount and a valid checksum', () => {
    const payload = buildVietQrPayload({
      bankBin: '970422',
      accountNo: '0123456789',
      amount: 99000,
      description: 'CIDABC2345 Plus',
    });
    expect(payload.startsWith('000201010212')).toBe(true);
    expect(payload).toContain('A000000727');
    expect(payload).toContain('970422');
    expect(payload).toContain('0123456789');
    expect(payload).toContain('540599000');
    expect(payload).toContain('5802VN');
    const body = payload.slice(0, -4);
    expect(payload.slice(-4)).toBe(crc16Ccitt(body));
  });

  it('strips Vietnamese diacritics from the transfer note', () => {
    expect(sanitizeTransferNote('Thanh toán gói Plus – Nguyễn Ánh')).toBe('Thanh toan goi Plus Nguyen Anh');
  });
});

describe('Báo giá & mã giảm giá', () => {
  const now = new Date('2026-12-14T10:00:00+07:00');

  it('charges full price without coupon', () => {
    const q = quoteOrder('plus_12m', '', undefined, now);
    expect(q.amount).toBe(99_000);
    expect(q.months).toBe(12);
  });

  it('applies percentage coupons', () => {
    expect(quoteOrder('plus_12m', 'clb20', undefined, now).amount).toBe(79_200);
    expect(quoteOrder('cv_review', 'HOTROCV10', undefined, now).amount).toBe(224_100);
    expect(quoteOrder('cv_review', 'CLB20', undefined, now).couponError).toBeTruthy();
  });

  it('gives first-year students 3 free months only when the profile started recently', () => {
    const ok = quoteOrder('plus_12m', 'NAMNHAT', '2026-09', now);
    expect(ok.amount).toBe(0);
    expect(ok.months).toBe(3);
    expect(quoteOrder('plus_12m', 'NAMNHAT', '2023-09', now).couponError).toMatch(/năm nhất/);
    expect(quoteOrder('plus_12m', 'NAMNHAT', undefined, now).couponError).toMatch(/năm nhất/);
  });

  it('skips weekends when computing the 3 working-day review deadline', () => {
    const friday = new Date('2026-12-18T10:00:00');
    const due = addWorkingDays(friday, 3);
    expect(due.getDay()).toBe(3); // thứ Tư
    expect(due.getDate()).toBe(23);
  });

  it('generates unambiguous order codes', () => {
    const code = makeOrderCode();
    expect(code).toMatch(/^CID[A-HJ-NP-Z2-9]{7}$/);
  });

  it('allows refunds only within 7 days of a paid order', () => {
    const base: BillingOrder = {
      id: 'o1',
      code: 'CIDTEST123',
      product: 'plus_12m',
      amount: 99_000,
      originalAmount: 99_000,
      status: 'paid',
      method: 'vietqr',
      createdAt: '2026-12-01T00:00:00Z',
      paidAt: '2026-12-10T00:00:00Z',
    };
    expect(canRequestRefund(base, new Date('2026-12-14T00:00:00Z'))).toBe(true);
    expect(canRequestRefund(base, new Date('2026-12-20T00:00:00Z'))).toBe(false);
    expect(canRequestRefund({ ...base, amount: 0 }, new Date('2026-12-11T00:00:00Z'))).toBe(false);
  });
});

describe('Gói trên thiết bị (chế độ thử)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('activates Plus after a simulated payment and refuses a reused coupon', async () => {
    const backend = createBillingBackend('user_test_billing', 'local');
    const empty = await backend.load();
    expect(empty.subscription).toBeNull();

    const { order } = await backend.createOrder({ product: 'plus_12m', coupon: 'DAISU30' });
    expect(order.amount).toBe(69_300);
    expect(order.status).toBe('pending');
    await backend.confirmDemoPayment!(order.id);

    const state = await backend.load();
    expect(isSubscriptionActive(state.subscription)).toBe(true);
    expect(state.orders[0].status).toBe('paid');

    await expect(backend.createOrder({ product: 'plus_12m', coupon: 'DAISU30' })).rejects.toThrow(/đã dùng/);
  });

  it('activates free first-year Plus immediately', async () => {
    const backend = createBillingBackend('user_test_first_year', 'local');
    const now = new Date();
    const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const { order } = await backend.createOrder({ product: 'plus_12m', coupon: 'NAMNHAT', profileStart: start });
    expect(order.status).toBe('paid');
    expect(order.method).toBe('coupon');
    const state = await backend.load();
    expect(state.subscription?.source).toBe('coupon');
  });
});
