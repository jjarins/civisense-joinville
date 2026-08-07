function normalizeUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelUrl = process.env.VERCEL_URL?.trim();
  const candidate = configured || vercelUrl;

  try {
    return new URL(candidate ? normalizeUrl(candidate) : "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}
