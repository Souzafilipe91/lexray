import fs from "fs/promises";
import path from "path";

const STORAGE_DIR = path.resolve("uploads");

async function ensureDir() {
  await fs.mkdir(STORAGE_DIR, { recursive: true });
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  _contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  await ensureDir();
  const key = appendHashSuffix(normalizeKey(relKey));
  const filePath = path.join(STORAGE_DIR, key.replace(/\//g, "_"));
  await fs.writeFile(filePath, data);
  return { key, url: `/storage/${key}` };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  return `/storage/${normalizeKey(relKey)}`;
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: `/storage/${key}` };
}
