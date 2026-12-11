/** Canonical origin of the deployment, used for metadata, sitemap and robots. */
export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}

/** Sections rendered on the home page, in order. Drives nav and the sitemap. */
export const NAV_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Builds a JSON-LD `Person` document so search engines can read the
 * portfolio as structured data rather than guessing from the markup.
 */
export function buildPersonJsonLd(data, siteUrl) {
  const personal = data?.personal ?? {};
  const socials = data?.siteSettings?.socials ?? {};
  const skills = (data?.skills ?? []).map((skill) => skill.name).filter(Boolean);
  const currentRole = (data?.experience ?? [])[0];

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: personal.name,
    url: siteUrl,
    image: personal.avatar?.startsWith('http')
      ? personal.avatar
      : `${siteUrl}${personal.avatar ?? ''}`,
    email: personal.email ? `mailto:${personal.email}` : undefined,
    telephone: personal.telephone || personal.phone || undefined,
    jobTitle: personal.titles?.[0],
    description: personal.heroSubtitle || personal.bio,
    knowsAbout: skills.length > 0 ? skills : undefined,
    address: personal.location
      ? { '@type': 'PostalAddress', addressLocality: personal.location }
      : undefined,
    worksFor: currentRole?.company
      ? { '@type': 'Organization', name: currentRole.company, url: currentRole.companyUrl }
      : undefined,
    alumniOf: (data?.education ?? [])
      .map((entry) => entry.institute)
      .filter(Boolean)
      .map((name) => ({ '@type': 'EducationalOrganization', name })),
    sameAs: Object.values(socials).filter(
      (url) => typeof url === 'string' && url.startsWith('http')
    ),
  };
}
