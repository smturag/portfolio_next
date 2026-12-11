'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import ProjectCover from '@/components/ui/ProjectCover';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

const ALL = 'All';

function tagsOf(project) {
  const value = project.tags ?? project.technologies;
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

// Receives published projects only — the server filters drafts out so they
// never reach the browser.
export default function Projects({ projects = [], siteSettings = {} }) {
  const [filter, setFilter] = useState(ALL);
  const [hovered, setHovered] = useState(null);

  // Tags on more than one project make useful filters; a tag used once would
  // just hide everything else to show a single row.
  const filters = useMemo(() => {
    const counts = new Map();
    for (const project of projects) {
      for (const tag of tagsOf(project)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    const shared = [...counts.entries()]
      .filter(([, count]) => count > 1)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([tag]) => tag);
    return [ALL, ...shared];
  }, [projects]);

  const visible = useMemo(
    () => (filter === ALL ? projects : projects.filter((p) => tagsOf(p).includes(filter))),
    [projects, filter]
  );

  // A one-line summary built from the projects themselves, so it stays
  // accurate as entries are added or edited.
  const summary = useMemo(() => {
    const counts = new Map();
    for (const project of projects) {
      for (const tag of tagsOf(project)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 3)
      .map(([tag]) => tag);

    const lead = `${projects.length} platform${projects.length === 1 ? '' : 's'} in production`;
    if (top.length === 0) return `${lead}.`;
    return `${lead}, built mostly with ${top.slice(0, -1).join(', ')}${
      top.length > 1 ? ' and ' : ''
    }${top.at(-1)}.`;
  }, [projects]);

  if (projects.length === 0) return null;

  const active = visible[hovered];

  return (
    <section id="work" className="section">
      <div className="shell">
        <SectionHeading
          index="05"
          eyebrow={siteSettings.projectsSubtitle}
          title={siteSettings.projectsTitle}
          description={summary}
        />

        {filters.length > 1 ? (
          <div
            className="mb-8 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter projects by technology"
          >
            {filters.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
                aria-pressed={filter === tag}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 font-mono text-2xs text-fg-muted transition-colors duration-150 hover:border-line-bold hover:text-fg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
              >
                {tag}
                {tag === ALL ? <span className="opacity-70">{projects.length}</span> : null}
              </button>
            ))}
          </div>
        ) : null}

        {/* An editorial index of the work. On a pointer device the cover of the
            row under the cursor floats beside the list; on touch and narrow
            screens every row carries its own thumbnail instead. */}
        <div className="relative lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          <ol className="flex flex-col border-t border-line" onMouseLeave={() => setHovered(null)}>
            {visible.map((project, i) => {
              const tags = tagsOf(project);
              const href = project.link;
              const isLink = href && href !== '#';
              const title = project.title;

              const Row = isLink ? 'a' : 'div';

              return (
                <Reveal
                  as="li"
                  key={project.id ?? title}
                  delay={Math.min(i, 5) * 0.04}
                  className="group border-b border-line"
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                >
                  <Row
                    {...(isLink ? { href, target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex items-start gap-4 py-5 transition-[padding,background-color] duration-300 ease-brand lg:gap-6 lg:group-hover:pl-4"
                  >
                    <span className="mt-1.5 font-mono text-2xs text-fg-subtle transition-colors group-hover:text-accent-text">
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    {/* The inline thumbnail stands in for the floating preview. */}
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-md border border-line lg:hidden">
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt=""
                          width={160}
                          height={160}
                          sizes="64px"
                          className="size-full object-cover"
                        />
                      ) : (
                        <ProjectCover title={title} tags={[]} />
                      )}
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      <span className="font-display text-xl font-medium tracking-[-0.025em] transition-colors group-hover:text-accent-text lg:text-2xl">
                        {title}
                      </span>

                      <span className="max-w-[46rem] text-xs leading-relaxed text-fg-muted">
                        {project.description}
                      </span>

                      {tags.length > 0 ? (
                        <span className="mt-1 flex flex-wrap gap-2">
                          {tags.map((tag) => (
                            <span key={tag} className="chip">
                              {tag}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>

                    {isLink ? (
                      <Icon
                        name="arrowUpRight"
                        size="1.1rem"
                        className="mt-1.5 shrink-0 text-fg-subtle transition-[translate,color] duration-200 ease-brand group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
                      />
                    ) : null}
                  </Row>
                </Reveal>
              );
            })}
          </ol>

          {/* Decorative: a live preview of the hovered row, pointer devices only. */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-[calc(var(--header-h)+3rem)] hidden h-max self-start lg:block"
          >
            <div
              className={`group relative aspect-16/10 overflow-hidden rounded-lg border border-line bg-bg-subtle shadow-float transition-[opacity,scale] duration-300 ease-brand ${
                active ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0'
              }`}
            >
              {active ? (
                active.image ? (
                  <Image
                    src={active.image}
                    alt=""
                    width={960}
                    height={600}
                    sizes="352px"
                    className="size-full object-cover"
                  />
                ) : (
                  <ProjectCover
                    title={active.title}
                    tags={tagsOf(active)}
                    index={visible.indexOf(active)}
                  />
                )
              ) : null}
            </div>

            <p className="mt-3 h-5 font-mono text-2xs text-fg-subtle">
              {active?.link && active.link !== '#'
                ? active.link.replace(/^https?:\/\//, '').replace(/\/$/, '')
                : ''}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
