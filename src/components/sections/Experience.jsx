import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

function splitTechnologies(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function Experience({ experience = [], siteSettings = {} }) {
  if (experience.length === 0) return null;

  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeading
          index="03"
          eyebrow={siteSettings.resumeSubtitle}
          title={siteSettings.resumeTitle}
        />

        <ol className="flex flex-col">
          {experience.map((job, i) => {
            const technologies = splitTechnologies(job.technologies);

            return (
              <Reveal
                as="li"
                key={job.id}
                delay={i * 0.05}
                className="group grid gap-x-8 gap-y-4 border-t border-line py-[clamp(1.75rem,4vw,2.75rem)] lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]"
              >
                {/* The period sticks beside the detail on wide screens. */}
                <header className="flex flex-col gap-2 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
                  {job.year ? (
                    <p className="font-mono text-2xs tracking-[0.1em] text-accent-text uppercase">
                      {job.year}
                    </p>
                  ) : null}

                  <h3 className="text-xl font-semibold">{job.title}</h3>

                  <p className="text-base text-fg-muted">
                    {job.companyUrl && job.companyUrl !== '#' ? (
                      <a
                        href={job.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-fg underline decoration-line-bold underline-offset-4 transition-colors hover:text-accent-text hover:decoration-current"
                      >
                        {job.company}
                        <Icon name="arrowUpRight" size="0.8rem" />
                      </a>
                    ) : (
                      job.company
                    )}
                    {job.location ? (
                      <span className="text-fg-subtle"> · {job.location}</span>
                    ) : null}
                  </p>
                </header>

                <div className="flex min-w-0 flex-col gap-4">
                  {technologies.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                      {technologies.map((tech) => (
                        <li key={tech} className="chip">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {job.responsibilities?.length > 0 ? (
                    <ul className="flex max-w-[56rem] flex-col gap-3">
                      {job.responsibilities.map((duty) => (
                        <li
                          key={duty.slice(0, 32)}
                          className="grid grid-cols-[auto_1fr] gap-3 text-xs leading-relaxed text-fg-muted"
                        >
                          <Icon
                            name="arrowRight"
                            size="0.85rem"
                            className="mt-[0.42em] text-accent-text opacity-75"
                          />
                          <span>{duty}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {job.liveProjects?.length > 0 ? (
                    <div className="flex flex-col gap-3 rounded-md border border-line bg-bg-subtle p-4">
                      <p className="field-label tracking-[0.14em]">Shipped</p>
                      <ul className="flex flex-wrap gap-x-6 gap-y-2">
                        {job.liveProjects.map((project) => {
                          const isLink = project.url && project.url !== '#';
                          return (
                            <li key={project.name}>
                              {isLink ? (
                                <a
                                  href={project.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 font-mono text-xs transition-colors hover:text-accent-text"
                                >
                                  <Icon name="globe" size="0.85rem" />
                                  {project.name}
                                  <Icon name="arrowUpRight" size="0.75rem" />
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-fg-muted">
                                  <Icon name="layers" size="0.85rem" />
                                  {project.name}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
