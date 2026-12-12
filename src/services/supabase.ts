import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIGURED, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/config/env';
import type {
  AuditLogRow,
  CredentialRow,
  ShareLinkRow,
  StaffReportRow,
  VerificationRequestRow,
} from '@/types/portfolio';

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_CONFIGURED) return null;
  if (!clientInstance) {
    clientInstance = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'careerid-online-v1',
      },
    });
  }
  return clientInstance;
}

export function translateSupabaseError(error: { code?: string; message?: string } | null): string {
  if (!error) return 'Đã xảy ra lỗi kết nối.';
  const code = error.code || '';
  const map: Record<string, string> = {
    invalid_credentials: 'Email hoặc mật khẩu trực tuyến chưa đúng.',
    email_not_confirmed: 'Email chưa được xác minh. Vui lòng mở hộp thư và bấm liên kết xác minh.',
    user_already_exists: 'Email này đã được đăng ký tài khoản trực tuyến. Vui lòng đăng nhập.',
    email_address_not_authorized:
      'Dự án Supabase đang giới hạn gửi thư cho email thành viên. Bạn có thể chuyển sang tab "Trên thiết bị" để trải nghiệm ngay.',
    over_email_send_rate_limit:
      'Đã đạt giới hạn gửi email thử nghiệm của Supabase. Vui lòng thử lại sau ít phút hoặc dùng chế độ "Trên thiết bị".',
    weak_password: 'Mật khẩu cần tối thiểu 8 ký tự gồm cả chữ và số.',
    '22P02': 'Mã định danh không đúng định dạng.',
  };
  if (map[code]) return map[code];
  if (error.message?.toLowerCase().includes('invalid login credentials')) {
    return map.invalid_credentials;
  }
  return error.message || 'Không thể kết nối máy chủ CareerID.';
}

export interface CloudPortfolioPayload {
  profile: Record<string, unknown>;
  consent?: Record<string, unknown>;
  entries: Record<string, unknown>[];
  docs: Record<string, unknown>[];
  careeridCvs?: unknown[];
  version?: number;
}

export const supabaseService = {
  isConfigured: SUPABASE_CONFIGURED,
  getClient: getSupabaseClient,

  async fetchPortfolio(userId: string): Promise<{
    portfolio: CloudPortfolioPayload | null;
    updatedAt: string | null;
  }> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình máy chủ Supabase.');
    const { data, error } = await sb
      .from('profiles')
      .select('portfolio, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw new Error(translateSupabaseError(error));
    return {
      portfolio: (data?.portfolio as CloudPortfolioPayload) ?? null,
      updatedAt: (data?.updated_at as string) ?? null,
    };
  },

  async savePortfolio(
    content: CloudPortfolioPayload,
    expectedUpdatedAt: string | null,
  ): Promise<string> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình máy chủ Supabase.');
    const byteSize = new TextEncoder().encode(JSON.stringify(content)).length;
    if (byteSize > 15_000_000) {
      throw new Error('Dung lượng hồ sơ trực tuyến vượt 15 MB. Hãy bỏ bớt tệp ảnh lớn hoặc dùng liên kết HTTPS.');
    }
    const { data, error } = await sb.rpc('save_portfolio', {
      content,
      expected: expectedUpdatedAt,
    });
    if (error) throw new Error(translateSupabaseError(error));
    return String(data);
  },

  async createShareLink(
    items: Array<Record<string, unknown>>,
    days: number,
    pin: string,
  ): Promise<string> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('make_share', {
      items,
      days,
      code: pin.trim(),
    });
    if (error) throw new Error(translateSupabaseError(error));
    return String(data);
  },

  async listShareLinks(): Promise<ShareLinkRow[]> {
    const sb = getSupabaseClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from('share_links')
      .select('slug, expires_at, views, revoked_at')
      .order('expires_at', { ascending: false });
    if (error) throw new Error(translateSupabaseError(error));
    return (data || []) as ShareLinkRow[];
  },

  async revokeShareLink(slug: string): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb
      .from('share_links')
      .update({ revoked_at: new Date().toISOString() })
      .eq('slug', slug);
    if (error) throw new Error(translateSupabaseError(error));
  },

  async readPublicShare(
    token: string,
    pin = '',
  ): Promise<{
    pin?: boolean;
    name?: string;
    items?: Array<{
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
    }>;
  } | null> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('read_share', { token, code: pin });
    if (error) throw new Error(translateSupabaseError(error));
    return data as ReturnType<typeof this.readPublicShare> extends Promise<infer R> ? R : never;
  },

  async reportPublicShare(token: string, reason: string, detail: string): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb.rpc('report_share', { token, reason, detail });
    if (error) throw new Error(translateSupabaseError(error));
  },

  async createVerificationInvite(
    item: Record<string, unknown>,
    recipientEmail: string,
    verifierSummary: string,
  ): Promise<string> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('make_invite', {
      item,
      recipient: recipientEmail.trim().toLowerCase(),
      verifier: verifierSummary.trim(),
    });
    if (error) throw new Error(translateSupabaseError(error));
    return String(data);
  },

  async listVerificationInvites(entryId?: string): Promise<VerificationRequestRow[]> {
    const sb = getSupabaseClient();
    if (!sb) return [];
    let query = sb
      .from('verification_requests')
      .select('token, item, recipient, verifier, decision, note, responded_at, expires_at, revoked_at')
      .order('expires_at', { ascending: false });
    if (entryId) {
      query = query.eq('item->>id', entryId);
    }
    const { data, error } = await query;
    if (error) throw new Error(translateSupabaseError(error));
    return (data || []) as VerificationRequestRow[];
  },

  async cancelVerificationInvite(token: string): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb.rpc('cancel_invite', { id: token });
    if (error) throw new Error(translateSupabaseError(error));
  },

  async viewVerificationInvite(token: string): Promise<{
    name?: string;
    items?: Array<Record<string, string>>;
  } | null> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('view_invite', { token });
    if (error) throw new Error(translateSupabaseError(error));
    return data as { name?: string; items?: Array<Record<string, string>> } | null;
  },

  async answerVerificationInvite(
    token: string,
    decision: 'Xác nhận đúng' | 'Xác nhận một phần' | 'Không xác nhận' | 'Thu hồi',
    note: string,
  ): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb.rpc('answer_invite', { token, decision, note });
    if (error) throw new Error(translateSupabaseError(error));
  },

  async listMyCredentials(email: string): Promise<CredentialRow[]> {
    const sb = getSupabaseClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from('credentials')
      .select('*')
      .eq('recipient', email.trim().toLowerCase())
      .order('issued_at', { ascending: false });
    if (error) throw new Error(translateSupabaseError(error));
    return (data || []) as CredentialRow[];
  },

  async claimCredential(code: string, accept: boolean): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb.rpc('claim_credential', { id: code, accept });
    if (error) throw new Error(translateSupabaseError(error));
  },

  async lookupCredential(code: string): Promise<{
    organization: string;
    title: string;
    award: string;
    issued: string;
    status: string;
  } | null> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('lookup_credential', { id: code.trim() });
    if (error) throw new Error(translateSupabaseError(error));
    return data as {
      organization: string;
      title: string;
      award: string;
      issued: string;
      status: string;
    } | null;
  },

  async getStaffMember(userId: string): Promise<{
    role: 'admin' | 'moderator' | 'partner' | 'expert';
    organization: string;
  } | null> {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data, error } = await sb
      .from('staff')
      .select('role, organization')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return null;
    return data as { role: 'admin' | 'moderator' | 'partner' | 'expert'; organization: string } | null;
  },

  async runStaffAction(
    operation: 'queue' | 'audit' | 'resolve' | 'dismiss' | 'issue' | 'revoke',
    details: Record<string, unknown> = {},
  ): Promise<unknown> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { data, error } = await sb.rpc('staff_action', { operation, details });
    if (error) throw new Error(translateSupabaseError(error));
    return data;
  },

  async listPartnerCredentials(issuerId: string): Promise<CredentialRow[]> {
    const sb = getSupabaseClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from('credentials')
      .select('*')
      .eq('issuer', issuerId)
      .order('issued_at', { ascending: false });
    if (error) throw new Error(translateSupabaseError(error));
    return (data || []) as CredentialRow[];
  },

  async requestAccountDeletion(): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình Supabase.');
    const { error } = await sb.rpc('request_deletion');
    if (error) throw new Error(translateSupabaseError(error));
  },
};

export type StaffQueueResponse = {
  profiles: number;
  shares: number;
  reports: StaffReportRow[];
};

export type { AuditLogRow };
