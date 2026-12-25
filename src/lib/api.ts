// ============================================================
//  Calls to the PHP backend (same domain, /backend)
// ============================================================
export const API = "/backend";

export class ApiError extends Error {
  constructor(message: string, public status = 0) {
    super(message);
  }
}

const OFFLINE = "Could not reach the server. Check your internet connection and try again.";

async function request<T>(endpoint: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}/${endpoint}`, {
      ...init,
      credentials: "same-origin",
      headers: { "X-Requested-With": "yado", ...init?.headers },
    });
  } catch {
    throw new ApiError(OFFLINE);
  }
  let json: { success?: boolean; error?: string };
  try {
    json = await res.json();
  } catch {
    throw new ApiError("The server sent an unexpected answer. Please try again later.", res.status);
  }
  if (!json.success) throw new ApiError(json.error || "Something went wrong. Please try again.", res.status);
  return json as T;
}

/** All helpers return the answer, or throw an ApiError with a message people can read. */
export const apiGet = <T,>(endpoint: string) => request<T>(endpoint);

export const apiPost = <T = unknown>(endpoint: string, data: Record<string, unknown>) =>
  request<T>(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const apiPostForm = <T = unknown>(endpoint: string, data: FormData) =>
  request<T>(endpoint, { method: "POST", body: data });

export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Please try again.";
