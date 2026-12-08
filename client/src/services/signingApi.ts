import type {
  AgreementPublicView,
  SignAgreementRequest,
} from '@rawat-studio/shared';

export function extractTokenFromPathname(pathname: string): string | null {
  // Supports /sign/:token as well as /:token fallback
  const signMatch = /^\/sign\/([^/?#]+)/.exec(pathname);
  if (signMatch && signMatch[1]) {
    return decodeURIComponent(signMatch[1]);
  }
  const directMatch = /^\/([^/?#]+)/.exec(pathname);
  if (directMatch && directMatch[1] && directMatch[1] !== 'sign') {
    return decodeURIComponent(directMatch[1]);
  }
  return null;
}

export async function fetchPublicAgreement(
  token: string
): Promise<AgreementPublicView> {
  const res = await fetch(
    `/api/public/agreements/${encodeURIComponent(token)}`
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.error || 'Unable to load this Rawat Studio agreement.'
    );
  }
  return data.agreement as AgreementPublicView;
}

export async function submitClientSignature(
  token: string,
  payload: SignAgreementRequest
): Promise<AgreementPublicView> {
  const res = await fetch(
    `/api/public/agreements/${encodeURIComponent(token)}/sign`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to submit signature.');
  }
  return data.agreement as AgreementPublicView;
}

export function getPublicSignedPdfUrl(token: string, inline = false): string {
  const base = `/api/public/agreements/${encodeURIComponent(token)}/pdf`;
  return inline ? `${base}?inline=1` : base;
}
