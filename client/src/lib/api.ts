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
  site: (signal?: AbortSignal) => request<SiteContent>("GET", "/api/site", undefined, { signal }),
  rsvp: (body: { name: string; attending: "yes" | "no"; guests: number; phone: string; wish: string }) =>
    request<{ id: number; wishPending: boolean }>("POST", "/api/rsvp", body),
  wishes: (signal?: AbortSignal) => request<PublicWish[]>("GET", "/api/wishes", undefined, { signal }),
  guestUploads: (signal?: AbortSignal) => request<Omit<GuestUpload, "status">[]>("GET", "/api/guest-uploads", undefined, { signal }),
  uploadGuest: (files: File[], sender: string, onProgress?: (f: number) => void) =>
    uploadFiles<{ count: number; pending: boolean }>("/api/guest-uploads", files, { sender }, onProgress),
};

// ---- Admin ----
const a = { auth: true };
export const adminApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: number; email: string } }>("POST", "/api/admin/auth/login", { email, password }),
  me: () => request<{ id: number; email: string }>("GET", "/api/admin/auth/me", undefined, a),
  changePassword: (current: string, next: string) => request<{ token: string }>("PUT", "/api/admin/auth/password", { current, next }, a),

  dashboard: () => request<DashboardStats>("GET", "/api/admin/dashboard", undefined, a),

  content: () => request<SiteContent>("GET", "/api/admin/content", undefined, a),
  saveContent: (c: SiteContent) => request<SiteContent>("PUT", "/api/admin/content", c, a),

  media: (kind?: MediaKind) => request<Media[]>("GET", `/api/admin/media${kind ? `?kind=${kind}` : ""}`, undefined, a),
  uploadMedia: (files: File[], onProgress?: (f: number) => void) => uploadFiles<Media[]>("/api/admin/media", files, {}, onProgress, true),
  deleteMedia: (id: number, force = false) => request<void>("DELETE", `/api/admin/media/${id}${force ? "?force=1" : ""}`, undefined, a),

  rsvps: (q: { attending?: string; wish?: string; q?: string } = {}) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return request<RsvpRecord[]>("GET", `/api/admin/rsvps?${params}`, undefined, a);
  },
  setWishStatus: (id: number, wishStatus: ModerationStatus) => request<RsvpRecord>("PATCH", `/api/admin/rsvps/${id}`, { wishStatus }, a),
  deleteRsvp: (id: number) => request<void>("DELETE", `/api/admin/rsvps/${id}`, undefined, a),
  exportRsvps: async () => {
    const res = await fetch("/api/admin/rsvps/export.csv", { headers: { Authorization: `Bearer ${tokenStore.get()}` } });
    if (!res.ok) throw new ApiError(res.status, "Export failed");
    return res.blob();
  },

  guestUploads: (status?: ModerationStatus) =>
    request<GuestUpload[]>("GET", `/api/admin/guest-uploads${status ? `?status=${status}` : ""}`, undefined, a),
  setGuestStatus: (id: number, status: ModerationStatus) => request<GuestUpload>("PATCH", `/api/admin/guest-uploads/${id}`, { status }, a),
  guestToGallery: (id: number) => request<{ ok: true }>("POST", `/api/admin/guest-uploads/${id}/to-gallery`, undefined, a),
  deleteGuestUpload: (id: number) => request<void>("DELETE", `/api/admin/guest-uploads/${id}`, undefined, a),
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
