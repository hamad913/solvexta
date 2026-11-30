export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // customer uploads; deliverables allow more
export const MAX_DELIVERABLE_BYTES = 500 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES: Record<string, string[]> = {
  "application/pdf": ["pdf"], "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "image/png": ["png"], "image/jpeg": ["jpg", "jpeg"], "image/webp": ["webp"],
  "video/mp4": ["mp4"], "video/quicktime": ["mov"], "application/zip": ["zip"], "text/plain": ["txt"],
};
export function safeFileName(name: string) {
  const base = name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "_").replace(/\.{2,}/g, ".").slice(-120);
  return base || "file";
}
export function checkUpload(fileName: string, mime: string, size: number, max = MAX_UPLOAD_BYTES): string | null {
  const exts = ALLOWED_UPLOAD_TYPES[mime];
  if (!exts) return "This file type is not allowed";
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!exts.includes(ext)) return "File extension does not match its type";
  if (size > max) return `File is too large (max ${Math.round(max / 1048576)} MB)`;
  return null;
}
