const CF_TRANSFORM_HOSTS = new Set(["images.swatiajaykulkarni.com"]);
const CF_TRANSFORM_ENABLED =
  process.env.NEXT_PUBLIC_CF_IMAGE_TRANSFORM === "true";

export interface CloudflareImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: "scale-down" | "contain" | "cover" | "crop" | "pad";
  format?: "auto" | "webp" | "avif" | "jpeg";
}

/**
 * Rewrites a Cloudflare R2 custom-domain URL into a `/cdn-cgi/image/...`
 * Cloudflare Image Transformations URL when `NEXT_PUBLIC_CF_IMAGE_TRANSFORM=true`,
 * while leaving local, data/blob, third-party, or already-transformed URLs untouched.
 */
export function cfImageUrl(
  url?: string,
  options: CloudflareImageOptions = {},
): string {
  if (!url) return "";
  if (!CF_TRANSFORM_ENABLED) return url;
  if (
    url.startsWith("/") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }

  if (
    !CF_TRANSFORM_HOSTS.has(parsed.hostname) ||
    parsed.pathname.startsWith("/cdn-cgi/image/")
  ) {
    return url;
  }

  const params: string[] = [
    `format=${options.format ?? "auto"}`,
    `fit=${options.fit ?? "scale-down"}`,
    `quality=${options.quality ?? 82}`,
  ];

  if (options.width) {
    params.push(`width=${Math.round(options.width)}`);
  }
  if (options.height) {
    params.push(`height=${Math.round(options.height)}`);
  }

  const cleanPath = parsed.pathname.replace(/^\/+/, "");
  return `${parsed.origin}/cdn-cgi/image/${params.join(",")}/${cleanPath}${parsed.search}`;
}
