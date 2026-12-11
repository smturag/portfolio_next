import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './Stack.module.css';

/** An icon per stack category, falling back to a generic one. */
const CATEGORY_ICONS = {
  frontend: 'layers',
  backend: 'server',
  mobile: 'smartphone',
  'real-time': 'sparkle',
  databases: 'server',
  database: 'server',
  'devops & tooling': 'terminal',
  devops: 'terminal',
  tooling: 'terminal',
};

/** Levels worth calling out next to a technology. */
const STRONG_LEVELS = new Set(['expert', 'specialist']);

/** Groups the flat skills array by `category`, preserving the data's order. */
function groupByCategory(skills) {
  const groups = new Map();
  for (const skill of skills) {
    const key = skill.category?.trim() || 'Other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(skill);
  }
  return [...groups.entries()];
}

export default function Stack({ skills = [] }) {
  if (skills.length === 0) return null;

  const groups = groupByCategory(skills);

  return (
    <section id="stack" className="section">
      <div className="shell">
        <SectionHeading
          index="04"
          eyebrow="Tools of the trade"
          title="Technical stack"
          description={`${skills.length} technologies across ${groups.length} areas — the ones I reach for, grouped by where they sit in a system.`}
        />

        <div className={styles.grid}>
          {groups.map(([category, items], i) => (
            <Reveal key={category} delay={i * 0.05} className={styles.group}>
              <header className={styles.groupHead}>
                <span className={styles.groupIcon} aria-hidden="true">
                  <Icon name={CATEGORY_ICONS[category.toLowerCase()] ?? 'code'} size="1rem" />
                </span>
                <h3 className={styles.groupTitle}>{category}</h3>
                <span className={styles.groupCount}>{String(items.length).padStart(2, '0')}</span>
              </header>

              <ul className={styles.items}>
                {items.map((skill) => {
                  const strong = STRONG_LEVELS.has(String(skill.level ?? '').toLowerCase());
                  return (
                    <li key={skill.id} className={styles.item} data-strong={strong || undefined}>
                      <span className={styles.dot} aria-hidden="true" />
                      <span className={styles.name}>{skill.name}</span>
                      {skill.level ? <span className={styles.level}>{skill.level}</span> : null}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
