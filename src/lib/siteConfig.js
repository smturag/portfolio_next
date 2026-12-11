/**
 * The production origin, used when nothing in the environment says otherwise.
 * Set NEXT_PUBLIC_SITE_URL to override it (a custom domain, a preview, etc.).
 */
export const PRODUCTION_URL = 'https://smturag.vercel.app';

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
  // A production build with no deployment URL still has to emit absolute,
  // shareable metadata — localhost would break every link preview.
  if (process.env.NODE_ENV === 'production') return PRODUCTION_URL;
  return 'http://localhost:3000';
}

/**
 * The brand monogram: first letter of the first and last word.
 *
 * The header read it off the brand name and the social card off the full
 * name, so the site showed "ST" while every shared link showed "SM". One
 * rule, applied to both, keeps the mark and the favicon in step.
 */
export function buildMonogram(name) {
  const words = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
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
 * A concise, keyword-bearing meta description.
 *
 * Search results truncate around 160 characters, and the hero subtitle is
 * longer than that, so this builds a specific sentence from the data instead
 * of letting the page copy be cut mid-word.
 */
/** How much a level is worth when choosing which skills to lead with. */
const LEVEL_RANK = {
  expert: 4,
  specialist: 4,
  advanced: 3,
  experienced: 2,
  proficient: 1,
};

/**
 * The skills to lead with in the meta description and the social card.
 *
 * Taking the top N by level alone produced a lopsided list — the strongest
 * entries clustered in two categories, so the card read as a backend-only
 * CV. This takes the strongest skill from each category instead, in the
 * order the data lists them, which keeps the summary representative of the
 * whole stack.
 */
export function pickHeadlineSkills(data, limit) {
  // A skill can be marked `featured` in the data to pin it to the summary,
  // which is how the stack gets described deliberately rather than by level
  // alone — two technologies can both be "Advanced" and still not be equally
  // worth leading with.
  const featured = (data?.skills ?? [])
    .filter((skill) => skill?.featured && skill.name)
    .map((skill) => skill.name);
  if (featured.length >= limit) return featured.slice(0, limit);

  const best = new Map();

  for (const skill of data?.skills ?? []) {
    if (!skill?.name || !skill.category) continue;
    const rank = LEVEL_RANK[String(skill.level ?? '').toLowerCase()] ?? 0;
    if (rank === 0) continue;

    const current = best.get(skill.category);
    if (!current || rank > current.rank) best.set(skill.category, { name: skill.name, rank });
  }

  const rest = [...best.values()]
    .map((entry) => entry.name)
    .filter((name) => !featured.includes(name));

  return [...featured, ...rest].slice(0, limit);
}

export function buildDescription(data) {
  const personal = data?.personal ?? {};
  const name = personal.name ?? 'S M Turag';
  const role = personal.titles?.[0] ?? 'Full Stack Developer';

  const headline = pickHeadlineSkills(data, 5).join(', ');

  const live = (data?.projects ?? []).filter(
    (project) => !project.draft && project.title?.trim() && project.link && project.link !== '#'
  ).length;

  const parts = [
    personal.location ? `${name} — ${role} in ${personal.location}.` : `${name} — ${role}.`,
    headline ? `${headline}.` : '',
    live > 0 ? `${live} platforms in production.` : '',
  ].filter(Boolean);

  const description = parts.join(' ');
  if (description.length <= 160) return description;

  // Trim at a word boundary rather than mid-word.
  return `${description.slice(0, 157).replace(/[\s,.]+\S*$/, '')}…`;
}

/**
 * Builds a JSON-LD `Person` document so search engines can read the
 * portfolio as structured data rather than guessing from the markup.
 */
export function buildPersonJsonLd(data, siteUrl) {
  const personal = data?.personal ?? {};
  const socials = data?.siteSettings?.socials ?? {};
  const skills = (data?.skills ?? []).map((skill) => skill.name).filter(Boolean);
  const currentRole = (data?.experience ?? [])[0];

  const person = {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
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

  // A @graph lets the Person, the site and this page reference each other by
  // id, which is what search engines expect from a profile page.
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: `${personal.name} — Portfolio`,
        inLanguage: 'en',
        publisher: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${siteUrl}/#webpage`,
        url: siteUrl,
        name: `${personal.name} — ${personal.titles?.[0] ?? ''}`.trim(),
        about: { '@id': `${siteUrl}/#person` },
        isPartOf: { '@id': `${siteUrl}/#website` },
      },
    ],
  };
}
