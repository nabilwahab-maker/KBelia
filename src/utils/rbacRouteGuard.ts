export interface LocationLike {
  pathname: string;
  search: string;
  hash: string;
}

export type RbacGuardStatusCode = 401 | 403;
export type RbacGuardRole = 'guest' | 'youth' | 'mentor';

export interface RbacBlockEvent {
  statusCode: RbacGuardStatusCode;
  requestedPath: string;
  role: RbacGuardRole;
  roleLabel: string;
  userEmail?: string | null;
}

/**
 * Checks whether the current browser location directly targets an Admin route.
 * Supports:
 * - Pathname: /admin, /admin/, /admin/*
 * - Query param: ?tab=admin
 * - Hash route: #admin, #/admin, #admin/*
 */
export function isAdminRouteRequest(loc?: LocationLike): boolean {
  const target = loc ?? (typeof window !== 'undefined' ? window.location : null);
  if (!target) return false;

  const pathname = (target.pathname || '').trim();
  if (/^\/admin(\/|$)/i.test(pathname)) {
    return true;
  }

  try {
    const params = new URLSearchParams(target.search || '');
    const tabParam = (params.get('tab') || '').trim().toLowerCase();
    if (tabParam === 'admin') {
      return true;
    }
  } catch {
    // ignore malformed search string
  }

  const normalizedHash = (target.hash || '').replace(/^#\/?/, '').trim();
  if (normalizedHash) {
    const firstSegment = normalizedHash.split(/[/?]/)[0]?.toLowerCase();
    if (firstSegment === 'admin') {
      return true;
    }
  }

  return false;
}

/**
 * Produces a concise, readable route label for UI display and Console RBAC logs.
 */
export function getRequestedAdminRouteLabel(loc?: LocationLike): string {
  const target = loc ?? (typeof window !== 'undefined' ? window.location : null);
  if (!target) return '/admin';

  const pathname = (target.pathname || '').trim();
  if (/^\/admin(\/|$)/i.test(pathname)) {
    const cleanPath = pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;
    return `${cleanPath}${target.search || ''}` || '/admin';
  }

  try {
    const params = new URLSearchParams(target.search || '');
    if ((params.get('tab') || '').trim().toLowerCase() === 'admin') {
      return `/?tab=admin`;
    }
  } catch {
    // ignore malformed query string
  }

  const hash = (target.hash || '').trim();
  if (hash) {
    return `/${hash.startsWith('#') ? hash : `#${hash}`}`;
  }

  return '/admin';
}

/**
 * Emits a structured RBAC guard warning in DevTools Console without logging secrets,
 * passwords, session tokens, or internal UIDs.
 */
export function logRbacGuardBlock(event: RbacBlockEvent): void {
  const isForbidden = event.statusCode === 403;
  const tag = isForbidden
    ? '[RBAC GUARD · 403 FORBIDDEN]'
    : '[RBAC GUARD · 401 UNAUTHORIZED]';

  const payload = {
    statusCode: event.statusCode,
    statusText: isForbidden ? '403 Forbidden' : '401 Unauthorized',
    path: event.requestedPath,
    role: event.role,
    roleLabel: event.roleLabel,
    ...(isForbidden && event.userEmail ? { email: event.userEmail } : {}),
    reason: isForbidden
      ? 'Direct route access to Admin area denied for non-Admin role.'
      : 'Direct route access to Admin area requires an authenticated Admin session.',
    timestamp: new Date().toISOString(),
  };

  console.warn(tag, payload);
}

/**
 * Resets the browser URL cleanly to "/" without reloading the page.
 */
export function resetUrlToRoot(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.pathname !== '/' || window.location.hash || window.location.search.includes('tab=admin')) {
      const nextParams = new URLSearchParams(window.location.search);
      nextParams.delete('tab');
      const nextQuery = nextParams.toString();
      window.history.replaceState(null, '', nextQuery ? `/?${nextQuery}` : '/');
    }
  } catch {
    // ignore history API restriction in sandboxed environments
  }
}

/**
 * Synchronizes the address bar path to "/admin" when an authorized Admin opens the Admin workspace.
 */
export function syncAdminUrl(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const currentlyAdminPath = /^\/admin(\/|$)/i.test(window.location.pathname || '');
    if (active && !currentlyAdminPath) {
      window.history.replaceState(null, '', '/admin');
    } else if (!active && isAdminRouteRequest(window.location)) {
      resetUrlToRoot();
    }
  } catch {
    // ignore history API restriction
  }
}
