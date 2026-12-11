import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

/** An icon per stack category, falling back to a generic one. */
const CATEGORY_ICONS = {
  frontend: 'layers',
  backend: 'server',
  mobile: 'smartphone',
  'real-time': 'sparkle',
  architecture: 'globe',
  databases: 'server',
  database: 'server',
  'devops & tooling': 'terminal',
  devops: 'terminal',
  tooling: 'terminal',
};

/** Levels worth calling out beside a technology. */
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

        {/* Category on the left, technologies flowing on the right. */}
        <div className="flex flex-col border-t border-line">
          {groups.map(([category, items], i) => (
            <Reveal
              key={category}
              delay={i * 0.04}
              className="group grid gap-x-8 gap-y-4 border-b border-line py-6 transition-colors duration-200 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] md:items-start"
            >
              <h3 className="inline-flex items-center gap-3 self-start">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-sm border border-accent-line bg-accent-surface text-accent-text"
                >
                  <Icon name={CATEGORY_ICONS[category.toLowerCase()] ?? 'code'} size="1rem" />
                </span>
                <span className="text-base font-medium tracking-tight">{category}</span>
                <span className="font-mono text-2xs text-fg-subtle">
                  {String(items.length).padStart(2, '0')}
                </span>
              </h3>

              <ul className="flex flex-wrap gap-2">
                {items.map((skill) => {
                  const strong = STRONG_LEVELS.has(String(skill.level ?? '').toLowerCase());
                  return (
                    <li
                      key={skill.id}
                      className={`chip py-1.5 text-xs ${strong ? 'chip-accent' : ''}`}
                    >
                      {strong ? (
                        <span className="size-1 rounded-full bg-current" aria-hidden="true" />
                      ) : null}
                      {skill.name}
                      {skill.level ? (
                        <span className="text-2xs opacity-60">{skill.level}</span>
                      ) : null}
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
