/**
 * Content models for the portfolio.
 *
 * These types are the contract between the content and the UI. Today they are
 * filled from the JSON files in this folder at build time. A future admin
 * dashboard (see docs/ADMIN_DASHBOARD.md) only needs to return the same shapes
 * from an API; no component has to change.
 */

export type Locale = 'en' | 'ar';

/** A piece of text in both languages. */
export interface Localized<T = string> {
  en: T;
  ar: T;
}

export interface SocialLink {
  id: string;
  /** Icon key, see src/components/Icon.astro */
  icon: 'github' | 'linkedin' | 'mail' | 'x' | 'youtube' | 'website' | 'stackoverflow';
  label: Localized;
  url: string;
  /** Hidden links are kept in the data but not rendered. */
  visible: boolean;
}

export interface Profile {
  name: Localized;
  /** Two letters used for the monogram and favicon. */
  initials: string;
  title: Localized;
  tagline: Localized;
  /** Paragraphs for the About section. */
  about: Localized<string[]>;
  location: Localized | null;
  email: string | null;
  /** Short facts shown in the About section. Only facts with a source. */
  highlights: { value: Localized; label: Localized }[];
  /** Path under /public, e.g. "cv/mohamed-saeed-cv-en.pdf". null hides the download. */
  cv: { en: string | null; ar: string | null; updated: string | null };
  /** Path under src/assets, or null to show the monogram. */
  photo: string | null;
  availability: Localized | null;
  socials: SocialLink[];
}

export interface SkillGroup {
  id: string;
  title: Localized;
  description: Localized;
  skills: string[];
}

export interface Experience {
  id: string;
  organization: Localized;
  role: Localized;
  /** ISO year-month ("2022-01") or year ("2022"). null end = present. */
  start: string | null;
  end: string | null;
  /** Free text shown when exact dates are unknown, e.g. "4 years". */
  periodNote: Localized | null;
  summary: Localized;
  highlights: Localized<string[]>;
  tags: string[];
  published: boolean;
  /** Set to true while a field still needs confirmation. Reported by `npm run check:content`. */
  needsReview?: string[];
}

export type ProjectCategory = 'fullstack' | 'frontend' | 'tools' | 'ai';

export interface ProjectImage {
  /** File name inside src/assets/projects/ */
  file: string;
  alt: Localized;
}

export interface Project {
  slug: string;
  title: Localized;
  summary: Localized;
  description: Localized<string[]>;
  features: Localized<string[]>;
  category: ProjectCategory[];
  tags: string[];
  year: number;
  featured: boolean;
  published: boolean;
  /** Lower comes first. */
  order: number;
  repo: string | null;
  demo: string | null;
  /** First image is the cover. Empty array uses a generated cover. */
  images: ProjectImage[];
  /** Accent used by the generated cover. */
  accent?: string;
}

export interface Education {
  id: string;
  institution: Localized;
  degree: Localized;
  start: string | null;
  end: string | null;
  notes: Localized | null;
  published: boolean;
}

export interface Certification {
  id: string;
  name: Localized;
  issuer: Localized;
  date: string | null;
  url: string | null;
  published: boolean;
}
