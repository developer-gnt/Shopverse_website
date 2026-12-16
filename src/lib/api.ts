import ky from 'ky';

let inMemoryAuthToken: string | null = null;
let authenticatedSession = false;

export function setInMemoryAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
  if (token) authenticatedSession = true;
}

export function setAuthenticatedSession(active: boolean): void {
  authenticatedSession = active;
}

export function isAuthenticatedSession(): boolean {
  return authenticatedSession;
}

export function getInMemoryAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function resolveMediaUrl(src?: string): string | undefined {
  if (!src) return src;
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const apiBase = (import.meta.env.VITE_API_URL ?? '').trim();
  if (src.startsWith('/uploads/') && /^https?:\/\//i.test(apiBase)) {
    try {
      return `${new URL(apiBase).origin}${src}`;
    } catch {
      return src;
    }
  }
  return src;
}

export const api = ky.create({
  prefix: import.meta.env.VITE_API_URL || '/api',
  credentials: 'include',
  headers: {
    'X-Requested-With': 'ShopVerse',
  },
  hooks: {
    beforeRequest: [
      ({ request }) => {
        if (inMemoryAuthToken) {
          request.headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
        }
      },
    ],
  },
});

export async function extractApiError(error: unknown, fallback = 'Request failed'): Promise<string> {
  const pickMessage = (body: unknown): string | null => {
    if (!body || typeof body !== 'object') return null;
    const b = body as { error?: string; message?: string | string[] };
    if (b.message) {
      return Array.isArray(b.message) ? b.message[0] : b.message;
    }
    if (b.error) return b.error;
    return null;
  };

  if (error && typeof error === 'object' && 'data' in error) {
    const msg = pickMessage((error as { data?: unknown }).data);
    if (msg) return msg;
  }

  if (error && typeof error === 'object' && 'response' in error) {
    try {
      const resp = (error as { response: Response }).response;
      if (!resp.bodyUsed) {
        const msg = pickMessage(await resp.clone().json());
        if (msg) return msg;
      }
    } catch {
      // ignore json parse failure
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
