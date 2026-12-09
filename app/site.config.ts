export type SiteConfig = {
  name: string;
  roles: string;
  siteUrl: string;
  description: string;
  locale: string;
};

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/** Prefix root-relative public asset paths with `NEXT_PUBLIC_BASE_PATH` when deployed on a subpath. */
export function withBasePath(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  if (!basePath) return path;
  return path.startsWith("/") ? `${basePath}${path}` : `${basePath}/${path}`;
}

export const siteConfig: SiteConfig = {
  name: "Your Name",
  roles: "Developer, Designer, Builder",
  siteUrl: "https://mizusumi.com/dotfolio",
  description: "A minimalist monochrome opening screen with an animated dot-matrix particle portrait.",
  locale: "en_US",
};
