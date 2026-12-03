/** HTTP client for the backend. Public calls + authenticated admin calls. */
import type {
  DashboardStats,
  GuestUpload,
  Media,
  MediaKind,
  ModerationStatus,
  PublicWish,
  RsvpRecord,
  SiteContent,
} from "../../../shared/content.ts";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const TOKEN_KEY = "admin_token";
export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t: string | null) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

/** Called when an admin request gets 401 (set by the admin app). */
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => (onUnauthorized = fn);

async function request<T>(method: string, url: string, body?: unknown, opts: { auth?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (opts.auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    signal: opts.signal,
    cache: "no-store",
  });
  if (res.status === 401 && opts.auth) onUnauthorized();
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

/** Multipart upload with progress (fetch has no upload progress). */
export function uploadFiles<T>(
  url: string,
  files: File[],
  fields: Record<string, string> = {},
  onProgress?: (fraction: number) => void,
  auth = false,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    for (const f of files) form.append("files", f);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    if (auth) {
      const token = tokenStore.get();
      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      let data: { error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* empty */
      }
      if (xhr.status === 401 && auth) onUnauthorized();
      if (xhr.status >= 200 && xhr.status < 300) resolve(data as T);
      else reject(new ApiError(xhr.status, data.error ?? `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new ApiError(0, "Network error. Check your connection."));
    xhr.send(form);
  });
}

// ---- Public ----
export const publicApi = {
  site: (slug: string, signal?: AbortSignal) => request<SiteContent>("GET", `/api/${slug}/site`, undefined, { signal }),
  rsvp: (slug: string, body: { name: string; attending: "yes" | "no"; guests: number; phone: string; wish: string }) =>
    request<{ id: number; wishPending: boolean }>("POST", `/api/${slug}/rsvp`, body),
  wishes: (slug: string, signal?: AbortSignal) => request<PublicWish[]>("GET", `/api/${slug}/wishes`, undefined, { signal }),
  guestUploads: (slug: string, signal?: AbortSignal) => request<Omit<GuestUpload, "status">[]>("GET", `/api/${slug}/guest-uploads`, undefined, { signal }),
  uploadGuest: (slug: string, files: File[], sender: string, onProgress?: (f: number) => void) =>
    uploadFiles<{ count: number; pending: boolean }>(`/api/${slug}/guest-uploads`, files, { sender }, onProgress),
};

// ---- Admin ----
const a = { auth: true };
export const adminApi = {
  login: (slug: string, email: string, password: string) =>
    request<{ token: string; user: { id: number; email: string } }>("POST", `/api/${slug}/admin/auth/login`, { email, password }),
  me: (slug: string) => request<{ id: number; email: string }>("GET", `/api/${slug}/admin/auth/me`, undefined, a),
  changePassword: (slug: string, current: string, next: string) => request<{ token: string }>("PUT", `/api/${slug}/admin/auth/password`, { current, next }, a),

  dashboard: (slug: string) => request<DashboardStats>("GET", `/api/${slug}/admin/dashboard`, undefined, a),

  content: (slug: string) => request<SiteContent>("GET", `/api/${slug}/admin/content`, undefined, a),
  saveContent: (slug: string, c: SiteContent) => request<SiteContent>("PUT", `/api/${slug}/admin/content`, c, a),

  media: (slug: string, kind?: MediaKind) => request<Media[]>("GET", `/api/${slug}/admin/media${kind ? `?kind=${kind}` : ""}`, undefined, a),
  uploadMedia: (slug: string, files: File[], onProgress?: (f: number) => void) => uploadFiles<Media[]>(`/api/${slug}/admin/media`, files, {}, onProgress, true),
  deleteMedia: (slug: string, id: number, force = false) => request<void>("DELETE", `/api/${slug}/admin/media/${id}${force ? "?force=1" : ""}`, undefined, a),

  rsvps: (slug: string, q: { attending?: string; wish?: string; q?: string } = {}) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return request<RsvpRecord[]>("GET", `/api/${slug}/admin/rsvps?${params}`, undefined, a);
  },
  setWishStatus: (slug: string, id: number, wishStatus: ModerationStatus) => request<RsvpRecord>("PATCH", `/api/${slug}/admin/rsvps/${id}`, { wishStatus }, a),
  deleteRsvp: (slug: string, id: number) => request<void>("DELETE", `/api/${slug}/admin/rsvps/${id}`, undefined, a),
  exportRsvps: async (slug: string) => {
    const res = await fetch(`/api/${slug}/admin/rsvps/export.csv`, { headers: { Authorization: `Bearer ${tokenStore.get()}` } });
    if (!res.ok) throw new ApiError(res.status, "Export failed");
    return res.blob();
  },

  guestUploads: (slug: string, status?: ModerationStatus) =>
    request<GuestUpload[]>("GET", `/api/${slug}/admin/guest-uploads${status ? `?status=${status}` : ""}`, undefined, a),
  setGuestStatus: (slug: string, id: number, status: ModerationStatus) => request<GuestUpload>("PATCH", `/api/${slug}/admin/guest-uploads/${id}`, { status }, a),
  guestToGallery: (slug: string, id: number) => request<{ ok: true }>("POST", `/api/${slug}/admin/guest-uploads/${id}/to-gallery`, undefined, a),
  deleteGuestUpload: (slug: string, id: number) => request<void>("DELETE", `/api/${slug}/admin/guest-uploads/${id}`, undefined, a),
};

export async function downloadFile(url: string, name: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const href = URL.createObjectURL(await res.blob());
    const link = document.createElement("a");
    link.href = href;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

/** Only allow safe link targets from admin-entered content. */
export function safeHref(url: string) {
  return /^(https?:|mailto:|tel:|\/(?!\/))/i.test(url.trim()) ? url.trim() : undefined;
}

export const isVideoUrl = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);
