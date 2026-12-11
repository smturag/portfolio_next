import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Services from '@/components/sections/Services';
import Experience from '@/components/sections/Experience';
import Stack from '@/components/sections/Stack';
import Projects from '@/components/sections/Projects';
import Contact from '@/components/sections/Contact';
import { getPortfolioData } from '@/lib/portfolioStore';
import { buildPersonJsonLd, getSiteUrl } from '@/lib/siteConfig';
import Globe from '@/components/ui/Globe';

// The admin panel edits this content at runtime, so the page is always fresh.
export const dynamic = 'force-dynamic';

/** A project is live once it is not a draft and has a title and a description. */
function isPublished(project) {
  return (
    !project?.draft && Boolean(project?.title?.trim()) && Boolean(project?.description?.trim())
  );
}

/** Headline figures, all counted from the data rather than hard-coded. */
function buildStats(data) {
  const liveUrls = new Set();
  for (const job of data.experience ?? []) {
    for (const project of job.liveProjects ?? []) {
      if (project.url && project.url !== '#') liveUrls.add(project.url);
    }
  }
  for (const project of (data.projects ?? []).filter(isPublished)) {
    const href = project.link;
    if (href && href !== '#') liveUrls.add(href);
  }

  const pad = (n) => String(n).padStart(2, '0');

  return [
    { label: 'Live platforms', value: pad(liveUrls.size) },
    { label: 'Roles held', value: pad(data.experience?.length ?? 0) },
    { label: 'Technologies', value: pad(data.skills?.length ?? 0) },
  ];
}

export default async function HomePage() {
  const data = await getPortfolioData();

  if (!data) {
    return (
      <section className="section">
        <div className="shell">
          <span className="eyebrow">Content unavailable</span>
          <h1 className="mt-4 text-2xl font-semibold">Portfolio content could not be loaded.</h1>
          <p className="mt-3 text-lg leading-relaxed text-fg-muted">
            The data source did not respond. Please refresh, or check the server logs.
          </p>
        </div>
      </section>
    );
  }

  const {
    personal = {},
    siteSettings = {},
    services,
    education,
    experience,
    skills,
    projects,
  } = data;

  // Drafts never leave the server, so they stay out of the HTML payload too.
  const publishedProjects = (projects ?? []).filter(isPublished);

  const jsonLd = buildPersonJsonLd(data, getSiteUrl());

  return (
    <>
      {/* Fixed behind the whole page: a turning world, with a lens that
          magnifies whatever the pointer rests over. */}
      <Globe />

      <script
        type="application/ld+json"
        // Structured data for search engines; the content is our own.
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Hero
        personal={personal}
        siteSettings={siteSettings}
        stats={buildStats(data)}
        skills={(skills ?? []).map((skill) => skill.name)}
      />
      <About personal={personal} siteSettings={siteSettings} education={education} />
      <Services services={services} siteSettings={siteSettings} />
      <Experience experience={experience} siteSettings={siteSettings} />
      <Stack skills={skills} />
      <Projects projects={publishedProjects} siteSettings={siteSettings} />
      <Contact personal={personal} siteSettings={siteSettings} />
    </>
  );
}
