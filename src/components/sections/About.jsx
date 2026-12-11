import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './About.module.css';

/** Splits the biography into paragraphs so long copy stays readable. */
function toParagraphs(bio = '') {
  return bio
    .split(/\n{2,}|(?<=\.)\s{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function About({ personal = {}, siteSettings = {}, education = [] }) {
  const paragraphs = toParagraphs(personal.bio);

  const facts = [
    { icon: 'user', label: 'Name', value: personal.name },
    { icon: 'briefcase', label: 'Role', value: personal.titles?.[0] },
    { icon: 'pin', label: 'Based in', value: personal.location },
    {
      icon: 'mail',
      label: 'Email',
      value: personal.email,
      href: personal.email ? `mailto:${personal.email}` : null,
    },
    {
      icon: 'phone',
      label: 'Phone',
      value: personal.phone,
      href: personal.phone ? `tel:${personal.phone.replace(/\s+/g, '')}` : null,
    },
  ].filter((fact) => Boolean(fact.value));

  return (
    <section id="about" className="section">
      <div className="shell">
        <SectionHeading
          index="01"
          eyebrow={siteSettings.aboutSubtitle}
          title={siteSettings.aboutTitle}
        />

        <div className={styles.grid}>
          <Reveal className={styles.bio}>
            {paragraphs.map((paragraph, i) => (
              <p
                key={paragraph.slice(0, 24)}
                className={i === 0 ? styles.leadParagraph : undefined}
              >
                {paragraph}
              </p>
            ))}

            {personal.resumeUrl ? (
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn btn--ghost ${styles.bioCta}`}
              >
                <Icon name="file" />
                Read the full résumé
                <Icon name="arrowUpRight" size="0.85rem" />
              </a>
            ) : null}
          </Reveal>

          <Reveal delay={0.1} className={styles.side}>
            <dl className={styles.facts}>
              {facts.map(({ icon, label, value, href }) => (
                <div key={label} className={styles.fact}>
                  <dt className={styles.factLabel}>
                    <Icon name={icon} size="0.9rem" />
                    {label}
                  </dt>
                  <dd className={styles.factValue}>
                    {href ? (
                      <a href={href} className="link">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            {education.length > 0 ? (
              <div className={styles.education}>
                <h3 className={styles.educationTitle}>
                  <Icon name="graduation" size="0.95rem" />
                  Education
                </h3>
                <ul className={styles.educationList}>
                  {education.map((entry) => (
                    <li key={entry.id} className={styles.educationItem}>
                      <span className={styles.educationYear}>{entry.year}</span>
                      <span className={styles.educationDegree}>{entry.background}</span>
                      <span className={styles.educationPlace}>
                        {entry.institute}
                        {entry.location ? ` · ${entry.location}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
