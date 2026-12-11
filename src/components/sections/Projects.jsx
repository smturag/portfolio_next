'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import ProjectCover from '@/components/ui/ProjectCover';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './Projects.module.css';

const ALL = 'All';

function tagsOf(project) {
  const value = project.tags ?? project.technologies;
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

// Receives published projects only — the server filters drafts out so they
// never reach the browser.
export default function Projects({ projects = [], siteSettings = {} }) {
  const [filter, setFilter] = useState(ALL);

  // Tags that appear on more than one project make useful filters; a tag used
  // once would just hide everything else to show a single card.
  const filters = useMemo(() => {
    const counts = new Map();
    for (const project of projects) {
      for (const tag of tagsOf(project)) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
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
          <div className={styles.filters} role="group" aria-label="Filter projects by technology">
            {filters.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
                className={styles.filter}
                aria-pressed={filter === tag}
              >
                {tag}
                {tag === ALL ? <span className={styles.count}>{projects.length}</span> : null}
              </button>
            ))}
          </div>
        ) : null}

        <ul className={styles.grid}>
          {visible.map((project, i) => {
            const tags = tagsOf(project);
            const href = project.link ?? project.url;
            const isLink = href && href !== '#';
            const title = project.title ?? project.name;

            return (
              <Reveal
                as="li"
                key={project.id ?? title}
                delay={Math.min(i, 4) * 0.05}
                className={`${styles.card} ${i === 0 && filter === ALL ? styles.featured : ''}`}
              >
                <article className={`${styles.cardInner} card-hover`}>
                  <div className={styles.thumb}>
                    {project.image ? (
                      <>
                        <Image
                          src={project.image}
                          alt={`Screenshot of ${title}`}
                          width={960}
                          height={600}
                          sizes="(max-width: 56rem) 100vw, 580px"
                          className={styles.thumbImg}
                        />
                        <span className={styles.badge}>{String(i + 1).padStart(2, '0')}</span>
                      </>
                    ) : (
                      <ProjectCover title={title} tags={tags} index={i} />
                    )}

                    {isLink ? (
                      <span className={styles.cta} aria-hidden="true">
                        Visit live site
                        <Icon name="arrowUpRight" size="0.85rem" />
                      </span>
                    ) : null}
                  </div>

                  <div className={styles.body}>
                    <h3 className={styles.title}>
                      {isLink ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.titleLink}
                        >
                          {title}
                          <Icon name="arrowUpRight" size="0.9rem" />
                          <span className="visually-hidden"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        title
                      )}
                    </h3>

                    <p className={styles.description}>{project.description}</p>

                    {tags.length > 0 ? (
                      <ul className={styles.tags}>
                        {tags.map((tag) => (
                          <li key={tag} className="chip">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
