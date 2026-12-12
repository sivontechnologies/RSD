import type {
  AdminLoginRequest,
  AdminLoginResponse,
  AgreementMetrics,
  AgreementRecord,
  CreateAgreementRequest,
} from '@rawat-studio/shared';

const STORAGE_KEY = 'rawat_studio_admin_token';

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setStoredAdminToken(token: string): void {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearStoredAdminToken(): void {
  localStorage.removeItem(STORAGE_KEY);
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredAdminToken();
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  if (res.status === 401 && token) {
    clearStoredAdminToken();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}

export async function loginAdminApi(
  payload: AdminLoginRequest
): Promise<AdminLoginResponse> {
  const res = await requestJson<AdminLoginResponse>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredAdminToken(res.token);
  return res;
}

export async function fetchDashboardAgreements(params?: {
  status?: string;
  type?: string;
  search?: string;
}): Promise<{ metrics: AgreementMetrics; agreements: AgreementRecord[] }> {
  const searchParams = new URLSearchParams();
  if (params?.status && params.status !== 'all') {
    searchParams.set('status', params.status);
  }
  if (params?.type && params.type !== 'all') {
    searchParams.set('type', params.type);
  }
  if (params?.search?.trim()) {
    searchParams.set('search', params.search.trim());
  }
  const qs = searchParams.toString();
  return requestJson(`/api/admin/agreements${qs ? `?${qs}` : ''}`);
}

export async function createAgreementApi(
  payload: CreateAgreementRequest
): Promise<{ agreement: AgreementRecord }> {
  return requestJson('/api/admin/agreements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deletePendingAgreementApi(id: string): Promise<void> {
  await requestJson(`/api/admin/agreements/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function getAdminPdfUrl(agreementId: string, download = false): string {
  const token = getStoredAdminToken() || '';
  const params = new URLSearchParams({
    auth: token,
    ...(download ? { download: '1' } : {}),
  });
  return `/api/admin/agreements/${encodeURIComponent(agreementId)}/pdf?${params.toString()}`;
}

export function buildClientShareLink(token: string, backendUrl?: string): string {
  // Always prefer a configured custom public domain if set; otherwise automatically
  // match the active domain (works seamlessly on localhost, Wi-Fi LAN, and live domains)
  if (
    backendUrl &&
    !backendUrl.includes('localhost') &&
    !backendUrl.includes('127.0.0.1')
  ) {
    return backendUrl;
  }
  return `${window.location.origin}/sign/${token}`;
}
