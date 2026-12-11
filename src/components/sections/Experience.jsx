import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './Experience.module.css';

/** Levels that get the accent treatment in the stack list. */
const STRONG_LEVELS = new Set(['expert', 'specialist']);

function splitTechnologies(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function Experience({ experience = [], skills = [], siteSettings = {} }) {
  if (experience.length === 0 && skills.length === 0) return null;

  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeading
          index="03"
          eyebrow={siteSettings.resumeSubtitle}
          title={siteSettings.resumeTitle}
        />

        {experience.length > 0 ? (
          <ol className={styles.timeline}>
            {experience.map((job, i) => {
              const technologies = splitTechnologies(job.technologies);

              return (
                <Reveal as="li" key={job.id} delay={i * 0.05} className={styles.job}>
                  <div className={styles.rail} aria-hidden="true">
                    <span className={styles.node} />
                  </div>

                  <div className={styles.jobBody}>
                    <header className={styles.jobHeader}>
                      {job.year ? <p className={styles.period}>{job.year}</p> : null}

                      <h3 className={styles.role}>{job.title}</h3>

                      <p className={styles.company}>
                        {job.companyUrl && job.companyUrl !== '#' ? (
                          <a
                            href={job.companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.companyLink}
                          >
                            {job.company}
                            <Icon name="arrowUpRight" size="0.8rem" />
                          </a>
                        ) : (
                          job.company
                        )}
                        {job.location ? (
                          <span className={styles.location}> · {job.location}</span>
                        ) : null}
                      </p>
                    </header>

                    {technologies.length > 0 ? (
                      <ul className={styles.techRow}>
                        {technologies.map((tech) => (
                          <li key={tech} className="chip">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {job.responsibilities?.length > 0 ? (
                      <ul className={styles.duties}>
                        {job.responsibilities.map((duty) => (
                          <li key={duty.slice(0, 32)} className={styles.duty}>
                            <Icon name="arrowRight" size="0.85rem" />
                            <span>{duty}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {job.liveProjects?.length > 0 ? (
                      <div className={styles.live}>
                        <p className={styles.liveLabel}>Shipped</p>
                        <ul className={styles.liveList}>
                          {job.liveProjects.map((project) => {
                            const isLink = project.url && project.url !== '#';
                            return (
                              <li key={project.name}>
                                {isLink ? (
                                  <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.liveLink}
                                  >
                                    <Icon name="globe" size="0.85rem" />
                                    {project.name}
                                    <Icon name="arrowUpRight" size="0.75rem" />
                                  </a>
                                ) : (
                                  <span className={styles.liveLink} data-static="true">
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
        ) : null}

        {skills.length > 0 ? (
          <Reveal className={styles.stack}>
            <h3 className={styles.stackTitle}>
              <Icon name="terminal" size="0.95rem" />
              Technical stack
            </h3>

            <ul className={styles.stackList}>
              {skills.map((skill) => {
                const strong = STRONG_LEVELS.has(String(skill.level ?? '').toLowerCase());
                return (
                  <li key={skill.id} className={styles.skill}>
                    <span className={styles.skillName}>{skill.name}</span>
                    {skill.level ? (
                      <span className={`chip ${strong ? 'chip--accent' : ''}`}>{skill.level}</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
