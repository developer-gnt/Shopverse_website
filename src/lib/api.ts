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
  if (error && typeof error === 'object' && 'response' in error) {
    try {
      const resp = (error as { response: Response }).response;
      const body = (await resp.clone().json()) as { error?: string; message?: string | string[] };
      if (body?.message) {
        return Array.isArray(body.message) ? body.message[0] : body.message;
      }
      if (body?.error) return body.error;
    } catch {
      // ignore json parse failure
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
