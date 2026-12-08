import ky from 'ky';

let inMemoryAuthToken: string | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return inMemoryAuthToken;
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
      const body = (await resp.clone().json()) as { error?: string };
      if (body?.error) return body.error;
    } catch {
      // ignore json parse failure
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
