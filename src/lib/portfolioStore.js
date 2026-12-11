import { cache } from 'react';
import { put, list } from '@vercel/blob';
import fs from 'node:fs/promises';
import path from 'node:path';

// Blob key where the live, editable portfolio data is stored.
const BLOB_KEY = 'data/portfolio.json';

// Bundled fallback shipped with the repo (used on first run / local dev).
const localFilePath = path.join(process.cwd(), 'data', 'portfolio.json');

async function readBundled() {
  try {
    const contents = await fs.readFile(localFilePath, 'utf8');
    return JSON.parse(contents);
  } catch (err) {
    console.error('Error reading bundled portfolio.json:', err);
    return null;
  }
}

/* --------------------------------------------------------------------------
   Normalisation

   The Blob is a live, mutable store: whatever shape was written last is what
   comes back, and that may predate the current schema. Rather than assume,
   every read is brought up to the shape the components expect.
   -------------------------------------------------------------------------- */

/** Keyword → category, for skill entries written before categories existed. */
const CATEGORY_HINTS = [
  [/react native|flutter|android|ios|mobile/i, 'Mobile'],
  [/socket|webrtc|real[- ]?time/i, 'Real-time'],
  [/mysql|postgres|mongo|redis|database|sql/i, 'Databases'],
  [/docker|linux|server|git|github|postman|devops|ci\/cd/i, 'DevOps & tooling'],
  [/laravel|php|node|express|api|backend/i, 'Backend'],
  [/react|next|tailwind|bootstrap|css|html|javascript|frontend|ui/i, 'Frontend'],
];

function categoryFor(name = '') {
  for (const [pattern, category] of CATEGORY_HINTS) {
    if (pattern.test(name)) return category;
  }
  return 'Other';
}

/**
 * True when a recorded asset path can actually be served: an absolute URL is
 * a Blob upload and is taken as given, a site-relative path has to exist under
 * `public/`. A path left behind by an earlier deploy fails here rather than
 * rendering as a broken image.
 */
async function assetExists(value) {
  if (typeof value !== 'string' || value === '') return false;
  if (/^https?:\/\//i.test(value)) return true;
  if (!value.startsWith('/')) return false;

  try {
    await fs.access(path.join(process.cwd(), 'public', value.replace(/^\//, '')));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves an asset path, falling back to the bundled default and then to an
 * empty string. The fallback is checked too — a default that has itself been
 * moved should not be handed to the page either. Every consumer treats an
 * empty value as "no asset" and renders accordingly.
 */
async function resolveAsset(value, fallback = '') {
  if (await assetExists(value)) return value;
  if (await assetExists(fallback)) return fallback;
  return '';
}

async function normalise(data, bundled) {
  if (!data || typeof data !== 'object') return data;

  const fallbackPersonal = bundled?.personal ?? {};

  const personal = { ...(data.personal ?? {}) };
  personal.avatar = await resolveAsset(personal.avatar, fallbackPersonal.avatar ?? '');
  personal.resumeUrl = await resolveAsset(personal.resumeUrl, fallbackPersonal.resumeUrl ?? '');

  const skills = (Array.isArray(data.skills) ? data.skills : []).map((skill, i) => ({
    ...skill,
    id: skill.id ?? `sk-${i + 1}`,
    category: skill.category?.trim() || categoryFor(skill.name),
  }));

  const projects = await Promise.all(
    (Array.isArray(data.projects) ? data.projects : []).map(async (project, i) => ({
      ...project,
      id: project.id ?? `prj-${i + 1}`,
      // Older entries carried `name`/`url`; the components read `title`/`link`.
      title: project.title ?? project.name ?? '',
      link: project.link ?? project.url ?? '',
      tags: Array.isArray(project.tags)
        ? project.tags
        : Array.isArray(project.technologies)
          ? project.technologies
          : [],
      draft: Boolean(project.draft),
      // An unresolvable image falls back to generated cover art.
      image: await resolveAsset(project.image, ''),
    }))
  );

  return { ...data, personal, skills, projects };
}

/**
 * Reads the live portfolio content. Wrapped in React's `cache` so the layout,
 * the metadata generator and the page share one read per request.
 */
export const getPortfolioData = cache(async () => {
  const bundled = await readBundled();

  // If Blob isn't configured (e.g. local dev), use the bundled file.
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return normalise(bundled, bundled);
  }

  try {
    const { blobs } = await list({ prefix: BLOB_KEY });
    const match = blobs.find((b) => b.pathname === BLOB_KEY);
    if (match) {
      const res = await fetch(match.url, { cache: 'no-store' });
      if (res.ok) {
        return normalise(await res.json(), bundled);
      }
    }
  } catch (err) {
    console.error('Error reading portfolio data from Blob:', err);
  }

  // No Blob copy yet — fall back to the bundled data.
  return normalise(bundled, bundled);
});

export async function savePortfolioData(data) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    // Local dev: write back to the bundled file.
    await fs.writeFile(localFilePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    return data;
  }

  await put(BLOB_KEY, JSON.stringify(data, null, 2), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return data;
}
