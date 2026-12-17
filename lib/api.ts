import { endTeamAccess } from '@/lib/team-access';

export class ApiError extends Error {
  constructor(public status: number) {
    super(`Request failed (${status})`);
  }
}

/** Sent on `window` when the server no longer accepts this browser as admin. */
export const ADMIN_REFUSED = 'admin-refused';

/** fetch + JSON that fails loudly. A 401 brings the team code screen back, a 403 the admin code. */
export async function api<T>(path: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      cache: 'no-store',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  }
  if (res.status === 401) endTeamAccess();
  if (res.status === 403) window.dispatchEvent(new Event(ADMIN_REFUSED));
  if (!res.ok) throw new ApiError(res.status);
  return res.json() as Promise<T>;
}
