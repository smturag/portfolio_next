#!/usr/bin/env node
/**
 * Validates data/portfolio.json so a malformed content edit fails in CI
 * instead of at runtime on the live site.
 *
 * Usage: node scripts/validate-data.mjs [path]
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const file = resolve(process.argv[2] ?? 'data/portfolio.json');
const errors = [];
const warnings = [];

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isArr = (v) => Array.isArray(v);

function requireString(obj, key, where) {
  if (!isStr(obj?.[key])) errors.push(`${where}.${key} must be a non-empty string`);
}

function requireArrayOf(obj, key, where, fields, { itemLabel = 'item' } = {}) {
  const value = obj?.[key];
  if (!isArr(value)) {
    errors.push(`${where}.${key} must be an array`);
    return [];
  }
  const seen = new Set();
  value.forEach((entry, i) => {
    const at = `${where}.${key}[${i}]`;
    if (typeof entry !== 'object' || entry === null) {
      errors.push(`${at} must be an object`);
      return;
    }
    if (!isStr(entry.id)) {
      errors.push(`${at}.id must be a non-empty string (used as a React key)`);
    } else if (seen.has(entry.id)) {
      errors.push(`${at}.id "${entry.id}" is duplicated inside ${where}.${key}`);
    } else {
      seen.add(entry.id);
    }
    for (const field of fields) requireString(entry, field, at);
  });
  if (value.length === 0)
    warnings.push(`${where}.${key} is empty — that ${itemLabel} section will render nothing`);
  return value;
}

function checkUrl(value, at) {
  if (!isStr(value) || value === '#') return;
  const local = value.startsWith('/');
  const absolute = /^https?:\/\//i.test(value);
  const mailOrTel = /^(mailto|tel):/i.test(value);
  if (!local && !absolute && !mailOrTel) {
    warnings.push(`${at} "${value}" is neither a site-relative path nor an absolute URL`);
  }
}

let data;
try {
  data = JSON.parse(await readFile(file, 'utf8'));
} catch (err) {
  console.error(`\n✖ ${file}\n  ${err.message}\n`);
  process.exit(1);
}

// --- siteSettings ------------------------------------------------------------
const s = data.siteSettings;
if (typeof s !== 'object' || s === null) {
  errors.push('siteSettings must be an object');
} else {
  for (const key of [
    'brandName',
    'heroGreeting',
    'aboutSubtitle',
    'aboutTitle',
    'servicesSubtitle',
    'servicesTitle',
    'resumeSubtitle',
    'resumeTitle',
    'projectsSubtitle',
    'projectsTitle',
    'footerText',
  ]) {
    requireString(s, key, 'siteSettings');
  }
  if (typeof s.socials !== 'object' || s.socials === null) {
    errors.push('siteSettings.socials must be an object');
  } else {
    for (const [name, url] of Object.entries(s.socials)) {
      checkUrl(url, `siteSettings.socials.${name}`);
    }
  }
}

// --- personal ----------------------------------------------------------------
const p = data.personal;
if (typeof p !== 'object' || p === null) {
  errors.push('personal must be an object');
} else {
  for (const key of ['name', 'email', 'location', 'avatar', 'resumeUrl', 'heroSubtitle', 'bio']) {
    requireString(p, key, 'personal');
  }
  if (isStr(p.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) {
    errors.push(`personal.email "${p.email}" is not a valid email address`);
  }
  if (!isArr(p.titles) || p.titles.length === 0 || !p.titles.every(isStr)) {
    errors.push('personal.titles must be a non-empty array of strings');
  }
  checkUrl(p.avatar, 'personal.avatar');
  checkUrl(p.resumeUrl, 'personal.resumeUrl');
}

// --- collections -------------------------------------------------------------
requireArrayOf(data, 'services', '', ['title', 'description'], { itemLabel: 'services' });
requireArrayOf(data, 'education', '', ['year', 'background', 'institute'], {
  itemLabel: 'education',
});
const skills = requireArrayOf(data, 'skills', '', ['name', 'category'], { itemLabel: 'skills' });
const categories = new Set(skills.map((skill) => skill.category).filter(Boolean));
if (skills.length > 0 && categories.size === 1) {
  warnings.push('every skill shares one category — the stack section will render a single column');
}

const experience = requireArrayOf(data, 'experience', '', ['title', 'company'], {
  itemLabel: 'experience',
});
experience.forEach((job, i) => {
  const at = `experience[${i}]`;
  checkUrl(job.companyUrl, `${at}.companyUrl`);
  if (job.responsibilities !== undefined && !isArr(job.responsibilities)) {
    errors.push(`${at}.responsibilities must be an array of strings`);
  }
  if (job.liveProjects !== undefined) {
    if (!isArr(job.liveProjects)) {
      errors.push(`${at}.liveProjects must be an array`);
    } else {
      job.liveProjects.forEach((lp, j) => {
        requireString(lp, 'name', `${at}.liveProjects[${j}]`);
        checkUrl(lp?.url, `${at}.liveProjects[${j}].url`);
      });
    }
  }
});

// Draft projects are placeholders the owner has not filled in yet; they are
// hidden from the live site, so they are exempt from the content checks.
const allProjects = Array.isArray(data.projects) ? data.projects : [];
const drafts = allProjects.filter((proj) => proj?.draft);
const projects = requireArrayOf(
  { projects: allProjects.filter((proj) => !proj?.draft) },
  'projects',
  '',
  ['title', 'description'],
  { itemLabel: 'projects' }
);
if (!Array.isArray(data.projects)) errors.push('projects must be an array');
projects.forEach((proj, i) => {
  const at = `projects[${i}]`;
  checkUrl(proj.link, `${at}.link`);
  checkUrl(proj.image, `${at}.image`);
  if (proj.tags !== undefined && (!isArr(proj.tags) || !proj.tags.every(isStr))) {
    errors.push(`${at}.tags must be an array of non-empty strings`);
  }
});

// --- report ------------------------------------------------------------------
const rel = file.replace(`${process.cwd()}/`, '');

for (const w of warnings) console.warn(`  ! ${w}`);

if (errors.length > 0) {
  console.error(`\n✖ ${rel} — ${errors.length} error(s):\n`);
  for (const e of errors) console.error(`  • ${e}`);
  console.error('');
  process.exit(1);
}

const counts = [
  `${data.services?.length ?? 0} services`,
  `${data.experience?.length ?? 0} roles`,
  `${data.education?.length ?? 0} education entries`,
  `${data.skills?.length ?? 0} skills`,
  `${projects.length} projects${drafts.length ? ` (+${drafts.length} draft)` : ''}`,
].join(', ');

console.log(
  `✔ ${rel} is valid — ${counts}.${warnings.length ? ` (${warnings.length} warning(s))` : ''}`
);
