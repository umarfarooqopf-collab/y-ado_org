import { apiPost, apiPostForm, ApiError } from "@/lib/api";

/** Fired when the server says the login has expired; AdminApp then shows the login form. */
export const LOGGED_OUT = "yado-admin-logged-out";

async function guard<T>(p: Promise<T>): Promise<T> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) window.dispatchEvent(new Event(LOGGED_OUT));
    throw e;
  }
}

export const admin = <T = unknown>(action: string, data: Record<string, unknown> = {}) =>
  guard(apiPost<T>("admin.php", { ...data, action }));

/** Makes big phone photos small before uploading, so the website stays fast. */
async function shrink(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.82));
    // Some browsers cannot write WebP and return PNG instead: then keep the original.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], "photo.webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

export async function upload(file: File, kind: "image" | "pdf"): Promise<string> {
  const fd = new FormData();
  fd.append("action", "upload");
  fd.append("kind", kind);
  fd.append("file", kind === "image" ? await shrink(file) : file);
  return (await guard(apiPostForm<{ url: string }>("admin.php", fd))).url;
}

export const when = (sql: string | null | undefined) => {
  if (!sql) return "";
  const d = new Date(sql.replace(" ", "T"));
  return isNaN(+d) ? sql : d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};
