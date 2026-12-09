export type TextLink = {
  name: string;
  href: string;
  description: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

export type FriendLink = {
  name: string;
  href: string;
};

export type SiteConfig = {
  name: string;
  roles: string;
  scrollPrompt: string;
  siteUrl: string;
  description: string;
  locale: string;
  websitesTitle: string;
  websites: TextLink[];
  projectsTitle: string;
  projects: TextLink[];
  contact: {
    title: string;
    email?: string;
    socials: SocialLink[];
  };
  friendsTitle: string;
  friends: FriendLink[];
  footer: {
    copyright: string;
    sourceLabel: string;
    sourceHref: string;
  };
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
  scrollPrompt: "Scroll down to explore",
  siteUrl: "https://nightmizus.github.io/dotfolio",
  description: "A minimalist monochrome personal homepage with an interactive dot-matrix particle portrait.",
  locale: "en_US",
  websitesTitle: "Websites",
  websites: [
    {
      name: "Blog",
      href: "https://example.com/blog",
      description: "Notes on engineering, design, and things I am learning.",
    },
    {
      name: "Lab",
      href: "https://example.com/lab",
      description: "Small interactive experiments and creative coding sketches.",
    },
  ],
  projectsTitle: "Projects",
  projects: [
    {
      name: "dotfolio",
      href: "https://github.com/Nightmizus/dotfolio",
      description: "Drop-in dot-matrix portrait personal homepage template.",
    },
    {
      name: "Project Two",
      href: "https://github.com/Nightmizus",
      description: "Replace these entries in app/site.config.ts with your own work.",
    },
  ],
  contact: {
    title: "Contact",
    email: "hello@example.com",
    socials: [
      { label: "GitHub", href: "https://github.com/Nightmizus" },
      { label: "X / Twitter", href: "https://x.com" },
    ],
  },
  friendsTitle: "Friends",
  friends: [
    { name: "Mizusumi", href: "https://mizusumi.com" },
  ],
  footer: {
    copyright: "© 2026 dotfolio",
    sourceLabel: "Source code",
    sourceHref: "https://github.com/Nightmizus/dotfolio",
  },
};
