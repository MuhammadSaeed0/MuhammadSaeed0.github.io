/**
 * Content repository: the only place components get portfolio data from.
 *
 * Today it reads local JSON at build time. To move to a backend (Supabase,
 * ASP.NET Core API, headless CMS), replace the bodies of these functions with
 * `await fetch(...)` calls that return the same types. Pages already await
 * them, so nothing else changes. See docs/ADMIN_DASHBOARD.md.
 */
import type { ImageMetadata } from 'astro';
import type {
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  SkillGroup,
} from '../content/types';

import profileData from '../content/profile.json';
import skillsData from '../content/skills.json';
import experienceData from '../content/experience.json';
import projectsData from '../content/projects.json';
import educationData from '../content/education.json';
import certificationsData from '../content/certifications.json';

export async function getProfile(): Promise<Profile> {
  return profileData as Profile;
}

export async function getSkillGroups(): Promise<SkillGroup[]> {
  return skillsData as SkillGroup[];
}

export async function getExperience(): Promise<Experience[]> {
  return (experienceData as Experience[]).filter((e) => e.published);
}

export async function getProjects(): Promise<Project[]> {
  return (projectsData as Project[])
    .filter((p) => p.published)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}

export async function getEducation(): Promise<Education[]> {
  return (educationData as Education[]).filter((e) => e.published);
}

export async function getCertifications(): Promise<Certification[]> {
  return (certificationsData as Certification[]).filter((c) => c.published);
}

/* Project images live in src/assets/projects so Astro can optimise them. */
const projectImages = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/projects/*.{png,jpg,jpeg,webp,avif}',
  { eager: true },
);

export function projectImage(file: string): ImageMetadata | undefined {
  return projectImages[`../assets/projects/${file}`]?.default;
}
